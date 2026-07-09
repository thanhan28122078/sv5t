export const APPROVED_STATUSES = ['AUTO_VERIFIED', 'MANUALLY_APPROVED'] as const;
export type ApprovedStatus = (typeof APPROVED_STATUSES)[number];

export type PlainCriterion = {
  id: string;
  groupId: string;
  name: string;
  type: 'MAIN' | 'SUB';
  isRequired: boolean;
};

export type PlainCriteriaGroup = {
  id: string;
  name: string;
  subCriteriaRuleType: 'NONE' | 'PER_GROUP' | 'GLOBAL';
  requiredSubCriteriaCount: number;
};

export type PlainCycleRule = {
  globalSubCriteriaRuleEnabled: boolean;
  globalSubCriteriaRequiredCount: number;
};

export type ComputedGroupStatus = {
  groupId: string;
  name: string;
  status: 'passed' | 'missing' | 'pending';
  requiredMainTotal: number;
  requiredMainPassed: number;
  subCriteriaTotal: number;
  subCriteriaPassed: number;
  requiredSubCriteriaCount: number;
  missingRequiredMainNames: string[];
};

export type ComputedProfileEvaluation = {
  status: 'not_started' | 'in_progress' | 'pending_review' | 'qualified' | 'not_qualified';
  reason: string;
  progressPercent: number;
  requiredMainTotal: number;
  requiredMainPassed: number;
  requiredSubCriteriaTotal: number;
  subCriteriaPassedForRequiredRules: number;
  groups: ComputedGroupStatus[];
  missingReasons: string[];
};

export function computeProfileEvaluation(args: {
  criteria: PlainCriterion[];
  groups: PlainCriteriaGroup[];
  approvedCriterionIds: string[];
  pendingCriterionIds?: string[];
  submissionCount: number;
  cycleRule?: PlainCycleRule;
}): ComputedProfileEvaluation {
  const approved = new Set(args.approvedCriterionIds);
  const pending = new Set(args.pendingCriterionIds ?? []);

  const requiredMainCriteria = args.criteria.filter(c => c.type === 'MAIN' && c.isRequired);
  const requiredMainPassed = requiredMainCriteria.filter(c => approved.has(c.id)).length;
  const missingRequiredMain = requiredMainCriteria.filter(c => !approved.has(c.id));

  const groupStatuses: ComputedGroupStatus[] = args.groups.map(group => {
    const inGroup = args.criteria.filter(c => c.groupId === group.id);
    const requiredMain = inGroup.filter(c => c.type === 'MAIN' && c.isRequired);
    const subCriteria = inGroup.filter(c => c.type === 'SUB');
    const requiredMainPassedInGroup = requiredMain.filter(c => approved.has(c.id)).length;
    const subPassed = subCriteria.filter(c => approved.has(c.id)).length;
    const groupHasPending = inGroup.some(c => pending.has(c.id));
    const groupSubRequirement = group.subCriteriaRuleType === 'PER_GROUP' ? group.requiredSubCriteriaCount : 0;
    const missingMainNames = requiredMain.filter(c => !approved.has(c.id)).map(c => c.name);
    const enoughSub = subPassed >= groupSubRequirement;
    const passed = missingMainNames.length === 0 && enoughSub;

    return {
      groupId: group.id,
      name: group.name,
      status: passed ? 'passed' : groupHasPending ? 'pending' : 'missing',
      requiredMainTotal: requiredMain.length,
      requiredMainPassed: requiredMainPassedInGroup,
      subCriteriaTotal: subCriteria.length,
      subCriteriaPassed: subPassed,
      requiredSubCriteriaCount: groupSubRequirement,
      missingRequiredMainNames: missingMainNames
    };
  });

  const perGroupRequiredSubTotal = args.groups
    .filter(g => g.subCriteriaRuleType === 'PER_GROUP')
    .reduce((sum, group) => sum + group.requiredSubCriteriaCount, 0);

  const perGroupPassedForRequiredRules = groupStatuses.reduce((sum, group) => {
    return sum + Math.min(group.subCriteriaPassed, group.requiredSubCriteriaCount);
  }, 0);

  const allSubCriteria = args.criteria.filter(c => c.type === 'SUB');
  const globalCountFromGroups = Math.max(
    0,
    ...args.groups.filter(g => g.subCriteriaRuleType === 'GLOBAL').map(g => g.requiredSubCriteriaCount)
  );
  const globalRequiredCount = args.cycleRule?.globalSubCriteriaRuleEnabled
    ? args.cycleRule.globalSubCriteriaRequiredCount
    : globalCountFromGroups;
  const globalSubPassed = allSubCriteria.filter(c => approved.has(c.id)).length;

  const missingReasons: string[] = [];
  if (missingRequiredMain.length > 0) {
    missingReasons.push(`Thiếu tiêu chí chính bắt buộc: ${missingRequiredMain.map(c => c.name).join(', ')}`);
  }

  groupStatuses.forEach(group => {
    if (group.requiredSubCriteriaCount > 0 && group.subCriteriaPassed < group.requiredSubCriteriaCount) {
      missingReasons.push(
        `Nhóm ${group.name} cần ${group.requiredSubCriteriaCount} tiêu chí phụ, hiện đạt ${group.subCriteriaPassed}.`
      );
    }
  });

  if (globalRequiredCount > 0 && globalSubPassed < globalRequiredCount) {
    missingReasons.push(`Cần đạt ${globalRequiredCount} tiêu chí phụ trên toàn bộ hồ sơ, hiện đạt ${globalSubPassed}.`);
  }

  const isQualified = missingReasons.length === 0;
  const hasPending = (args.pendingCriterionIds ?? []).length > 0;
  let status: ComputedProfileEvaluation['status'];
  if (args.submissionCount === 0) status = 'not_started';
  else if (isQualified) status = 'qualified';
  else if (hasPending) status = 'pending_review';
  else if (args.submissionCount > 0) status = 'in_progress';
  else status = 'not_qualified';

  const totalRequiredUnits = requiredMainCriteria.length + perGroupRequiredSubTotal + globalRequiredCount;
  const passedUnits =
    requiredMainPassed +
    Math.min(perGroupPassedForRequiredRules, perGroupRequiredSubTotal) +
    Math.min(globalSubPassed, globalRequiredCount);
  const progressPercent = totalRequiredUnits === 0 ? 100 : Math.round((passedUnits / totalRequiredUnits) * 100);

  return {
    status,
    reason: isQualified ? 'Đủ điều kiện Sinh viên 5 tốt' : missingReasons[0] ?? 'Hồ sơ đang được hoàn thiện',
    progressPercent: Math.max(0, Math.min(100, progressPercent)),
    requiredMainTotal: requiredMainCriteria.length,
    requiredMainPassed,
    requiredSubCriteriaTotal: perGroupRequiredSubTotal + globalRequiredCount,
    subCriteriaPassedForRequiredRules: Math.min(perGroupPassedForRequiredRules, perGroupRequiredSubTotal) + Math.min(globalSubPassed, globalRequiredCount),
    groups: groupStatuses,
    missingReasons
  };
}

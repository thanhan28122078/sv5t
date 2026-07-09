import type { SubmissionStatus } from '@prisma/client';
import { prisma } from '@/lib/db';
import { APPROVED_STATUSES, computeProfileEvaluation } from '@/lib/evaluation-core';

const PENDING_STATUSES: SubmissionStatus[] = ['PENDING_REVIEW'];

export async function getActiveCycle() {
  return prisma.evaluationCycle.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' }
  });
}

export async function getApprovedCriterionIdsForStudent(studentId: string, cycleId: string) {
  const submissions = await prisma.studentActivitySubmission.findMany({
    where: {
      studentId,
      status: { in: [...APPROVED_STATUSES] as SubmissionStatus[] },
      activity: { cycleId }
    },
    include: {
      activity: { include: { mappings: true } }
    }
  });

  return Array.from(
    new Set(submissions.flatMap(submission => submission.activity.mappings.map(mapping => mapping.criterionId)))
  );
}

export async function getPendingCriterionIdsForStudent(studentId: string, cycleId: string) {
  const submissions = await prisma.studentActivitySubmission.findMany({
    where: {
      studentId,
      status: { in: PENDING_STATUSES },
      activity: { cycleId }
    },
    include: {
      activity: { include: { mappings: true } }
    }
  });

  return Array.from(
    new Set(submissions.flatMap(submission => submission.activity.mappings.map(mapping => mapping.criterionId)))
  );
}

export async function evaluateStudentProfile(studentId: string, cycleId?: string) {
  const cycle = cycleId
    ? await prisma.evaluationCycle.findUnique({ where: { id: cycleId } })
    : await getActiveCycle();
  if (!cycle) throw new Error('Chưa có năm xét danh hiệu active.');

  const groups = await prisma.criteriaGroup.findMany({
    where: { cycleId: cycle.id },
    orderBy: { displayOrder: 'asc' },
    include: { criteria: { orderBy: { displayOrder: 'asc' } } }
  });

  const criteria = groups.flatMap(group => group.criteria);
  const approvedCriterionIds = await getApprovedCriterionIdsForStudent(studentId, cycle.id);
  const pendingCriterionIds = await getPendingCriterionIdsForStudent(studentId, cycle.id);
  const submissionCount = await prisma.studentActivitySubmission.count({
    where: { studentId, activity: { cycleId: cycle.id } }
  });

  return {
    cycle,
    ...computeProfileEvaluation({
      criteria: criteria.map(c => ({
        id: c.id,
        groupId: c.groupId,
        name: c.name,
        type: c.type,
        isRequired: c.isRequired
      })),
      groups: groups.map(g => ({
        id: g.id,
        name: g.name,
        subCriteriaRuleType: g.subCriteriaRuleType,
        requiredSubCriteriaCount: g.requiredSubCriteriaCount
      })),
      approvedCriterionIds,
      pendingCriterionIds,
      submissionCount,
      cycleRule: {
        globalSubCriteriaRuleEnabled: cycle.globalSubCriteriaRuleEnabled,
        globalSubCriteriaRequiredCount: cycle.globalSubCriteriaRequiredCount
      }
    })
  };
}

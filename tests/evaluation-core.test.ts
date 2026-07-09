import { describe, expect, it } from 'vitest';
import { computeProfileEvaluation } from '../lib/evaluation-core';

const groups = [
  { id: 'g1', name: 'Học tập tốt', subCriteriaRuleType: 'PER_GROUP' as const, requiredSubCriteriaCount: 1 },
  { id: 'g2', name: 'Tình nguyện tốt', subCriteriaRuleType: 'PER_GROUP' as const, requiredSubCriteriaCount: 1 }
];

const criteria = [
  { id: 'm1', groupId: 'g1', name: 'GPA đạt chuẩn', type: 'MAIN' as const, isRequired: true },
  { id: 's1', groupId: 'g1', name: 'Nghiên cứu khoa học', type: 'SUB' as const, isRequired: false },
  { id: 'm2', groupId: 'g2', name: 'Tham gia tình nguyện', type: 'MAIN' as const, isRequired: true },
  { id: 's2', groupId: 'g2', name: 'Hiến máu', type: 'SUB' as const, isRequired: false }
];

describe('computeProfileEvaluation', () => {
  it('requires all mandatory main criteria', () => {
    const result = computeProfileEvaluation({ groups, criteria, approvedCriterionIds: ['m1', 's1', 's2'], submissionCount: 3 });
    expect(result.status).toBe('in_progress');
    expect(result.reason).toContain('Tham gia tình nguyện');
  });

  it('requires per-group sub criteria', () => {
    const result = computeProfileEvaluation({ groups, criteria, approvedCriterionIds: ['m1', 'm2', 's1'], submissionCount: 3 });
    expect(result.status).toBe('in_progress');
    expect(result.reason).toContain('Tình nguyện tốt');
  });

  it('qualifies when all rules are satisfied', () => {
    const result = computeProfileEvaluation({ groups, criteria, approvedCriterionIds: ['m1', 'm2', 's1', 's2'], submissionCount: 4 });
    expect(result.status).toBe('qualified');
    expect(result.progressPercent).toBe(100);
  });

  it('marks pending review when missing but pending evidence exists', () => {
    const result = computeProfileEvaluation({ groups, criteria, approvedCriterionIds: ['m1', 'm2', 's1'], pendingCriterionIds: ['s2'], submissionCount: 4 });
    expect(result.status).toBe('pending_review');
  });
});

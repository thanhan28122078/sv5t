import type { ActivityStatus, CriterionType, SubmissionStatus, UserRole } from '@prisma/client';

export const roleLabels: Record<UserRole, string> = {
  ADMIN: 'Admin',
  STUDENT: 'Sinh viên'
};

export const criterionTypeLabels: Record<CriterionType, string> = {
  MAIN: 'Tiêu chí chính',
  SUB: 'Tiêu chí phụ'
};

export const activityStatusLabels: Record<ActivityStatus, string> = {
  DRAFT: 'Nháp',
  PUBLISHED: 'Đã công bố',
  ENDED: 'Đã kết thúc'
};

export const submissionStatusLabels: Record<SubmissionStatus, string> = {
  SELECTED: 'Đã chọn, chờ minh chứng',
  AUTO_VERIFIED: 'Đã xác nhận tự động',
  NOT_FOUND_IN_UPLOADED_RESULT: 'Không tìm thấy trong danh sách',
  PENDING_REVIEW: 'Đã nộp minh chứng, chờ duyệt',
  MANUALLY_APPROVED: 'Đã được admin duyệt',
  REJECTED: 'Bị từ chối, cần bổ sung'
};

export const submissionStatusTone: Record<SubmissionStatus, 'neutral' | 'success' | 'warning' | 'danger'> = {
  SELECTED: 'warning',
  AUTO_VERIFIED: 'success',
  NOT_FOUND_IN_UPLOADED_RESULT: 'warning',
  PENDING_REVIEW: 'warning',
  MANUALLY_APPROVED: 'success',
  REJECTED: 'danger'
};

import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../lib/password';

const prisma = new PrismaClient();

async function main() {
  await prisma.evidence.deleteMany();
  await prisma.studentActivitySubmission.deleteMany();
  await prisma.activityResultEntry.deleteMany();
  await prisma.activityCriterionMapping.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.criterion.deleteMany();
  await prisma.criteriaGroup.deleteMany();
  await prisma.evaluationCycle.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      passwordHash: hashPassword('admin123456'),
      role: 'ADMIN',
      name: 'Quản trị viên'
    }
  });

  const student = await prisma.user.create({
    data: {
      email: 'student@example.com',
      passwordHash: hashPassword('student123456'),
      role: 'STUDENT',
      name: 'Nguyễn Văn A',
      studentCode: '20211234'
    }
  });

  const cycle = await prisma.evaluationCycle.create({
    data: {
      name: 'Sinh viên 5 tốt 2025-2026',
      academicYear: '2025-2026',
      isActive: true,
      globalSubCriteriaRuleEnabled: false,
      globalSubCriteriaRequiredCount: 0
    }
  });

  const groupNames = [
    'Đạo đức tốt',
    'Học tập tốt',
    'Thể lực tốt',
    'Tình nguyện tốt',
    'Hội nhập tốt'
  ];

  const groups = [];
  for (const [index, name] of groupNames.entries()) {
    const group = await prisma.criteriaGroup.create({
      data: {
        cycleId: cycle.id,
        name,
        description: `Nhóm tiêu chí ${name.toLowerCase()} trong hồ sơ Sinh viên 5 tốt.`,
        displayOrder: index + 1,
        subCriteriaRuleType: 'PER_GROUP',
        requiredSubCriteriaCount: 1
      }
    });
    groups.push(group);
  }

  const criteriaByGroup: Record<string, { main: string; subs: string[] }> = {
    'Đạo đức tốt': {
      main: 'Không vi phạm kỷ luật trong năm học',
      subs: ['Tham gia sinh hoạt công dân đầy đủ', 'Tham gia hoạt động tuyên truyền văn hóa học đường']
    },
    'Học tập tốt': {
      main: 'GPA đạt mức tối thiểu theo quy định',
      subs: ['Tham gia nghiên cứu khoa học', 'Đạt giải học thuật hoặc Olympic']
    },
    'Thể lực tốt': {
      main: 'Đạt chuẩn rèn luyện thể lực',
      subs: ['Tham gia giải thể thao cấp trường', 'Hoàn thành giải chạy sinh viên khỏe']
    },
    'Tình nguyện tốt': {
      main: 'Tham gia hoạt động tình nguyện được ghi nhận',
      subs: ['Hiến máu nhân đạo', 'Tham gia chiến dịch Mùa hè xanh']
    },
    'Hội nhập tốt': {
      main: 'Có năng lực ngoại ngữ hoặc hội nhập quốc tế',
      subs: ['Tham gia hội thảo quốc tế', 'Có chứng chỉ ngoại ngữ hoặc kỹ năng hội nhập']
    }
  };

  const criteria: Record<string, any> = {};
  for (const group of groups) {
    const spec = criteriaByGroup[group.name];
    const mainCriterion = await prisma.criterion.create({
      data: {
        groupId: group.id,
        name: spec.main,
        type: 'MAIN',
        isRequired: true,
        displayOrder: 1
      }
    });
    criteria[`${group.name}:main`] = mainCriterion;

    for (const [idx, subName] of spec.subs.entries()) {
      const subCriterion = await prisma.criterion.create({
        data: {
          groupId: group.id,
          name: subName,
          type: 'SUB',
          isRequired: false,
          displayOrder: idx + 2
        }
      });
      criteria[`${group.name}:sub:${idx + 1}`] = subCriterion;
    }
  }

  async function createActivity(params: {
    name: string;
    description: string;
    organizer: string;
    hasResultList: boolean;
    allowAdditionalEvidence: boolean;
    criterionKeys: string[];
    resultEntries?: Array<{ studentCode: string; studentName: string }>;
  }) {
    const activity = await prisma.activity.create({
      data: {
        cycleId: cycle.id,
        name: params.name,
        description: params.description,
        organizer: params.organizer,
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-06-30'),
        status: 'PUBLISHED',
        hasResultList: params.hasResultList,
        allowAdditionalEvidence: params.allowAdditionalEvidence,
        createdByAdminId: admin.id,
        mappings: {
          create: params.criterionKeys.map(key => ({ criterionId: criteria[key].id }))
        }
      }
    });

    if (params.resultEntries?.length) {
      await prisma.activityResultEntry.createMany({
        data: params.resultEntries.map(entry => ({
          activityId: activity.id,
          studentCode: entry.studentCode,
          studentName: entry.studentName,
          uploadedByAdminId: admin.id
        }))
      });
    }
    return activity;
  }

  await createActivity({
    name: 'Xác nhận không vi phạm kỷ luật 2026',
    description: 'Danh sách sinh viên không vi phạm kỷ luật trong năm học.',
    organizer: 'Phòng Công tác sinh viên',
    hasResultList: true,
    allowAdditionalEvidence: false,
    criterionKeys: ['Đạo đức tốt:main'],
    resultEntries: [{ studentCode: student.studentCode!, studentName: student.name }]
  });

  await createActivity({
    name: 'Xác nhận GPA đạt chuẩn 2026',
    description: 'Danh sách sinh viên đạt điều kiện học tập tối thiểu.',
    organizer: 'Phòng Đào tạo',
    hasResultList: true,
    allowAdditionalEvidence: false,
    criterionKeys: ['Học tập tốt:main'],
    resultEntries: [{ studentCode: student.studentCode!, studentName: student.name }]
  });

  await createActivity({
    name: 'Hiến máu nhân đạo 2026',
    description: 'Hoạt động tình nguyện có danh sách kết quả. Sinh viên demo nằm trong danh sách nên được auto verify.',
    organizer: 'Đoàn Thanh niên',
    hasResultList: true,
    allowAdditionalEvidence: true,
    criterionKeys: ['Tình nguyện tốt:main', 'Tình nguyện tốt:sub:1'],
    resultEntries: [{ studentCode: student.studentCode!, studentName: student.name }]
  });

  await createActivity({
    name: 'Hội thảo quốc tế về AI',
    description: 'Hoạt động không có danh sách kết quả. Sinh viên cần upload minh chứng để admin duyệt.',
    organizer: 'BKAI Center',
    hasResultList: false,
    allowAdditionalEvidence: true,
    criterionKeys: ['Hội nhập tốt:sub:1']
  });

  await createActivity({
    name: 'Giải chạy sinh viên khỏe',
    description: 'Hoạt động có danh sách kết quả nhưng sinh viên demo không có trong danh sách; có thể nộp minh chứng bổ sung.',
    organizer: 'Hội Sinh viên',
    hasResultList: true,
    allowAdditionalEvidence: true,
    criterionKeys: ['Thể lực tốt:main', 'Thể lực tốt:sub:2'],
    resultEntries: [{ studentCode: '20219999', studentName: 'Trần Thị B' }]
  });

  await createActivity({
    name: 'Chứng chỉ ngoại ngữ B2',
    description: 'Hoạt động có danh sách xác nhận năng lực hội nhập.',
    organizer: 'Trung tâm Ngoại ngữ',
    hasResultList: true,
    allowAdditionalEvidence: true,
    criterionKeys: ['Hội nhập tốt:main', 'Hội nhập tốt:sub:2'],
    resultEntries: [{ studentCode: student.studentCode!, studentName: student.name }]
  });

  console.log('Seed completed.');
  console.log('Admin: admin@example.com / admin123456');
  console.log('Student: student@example.com / student123456');
}

main()
  .catch(error => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

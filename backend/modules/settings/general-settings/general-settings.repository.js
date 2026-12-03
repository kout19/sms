const prisma = require("../../../config/prisma");

exports.findSchoolById = (schoolId) =>
  prisma.school.findUnique({ where: { id: schoolId } });

exports.findActiveAcademicYears = (schoolId) =>
  prisma.academicYear.findMany({
    where: { schoolId, isActive: true },
    orderBy: { name: "asc" },
  });

exports.findAcademicYearByName = (schoolId, name) =>
  prisma.academicYear.findFirst({
    where: { schoolId, name, isActive: true },
  });

exports.updateSchoolAndAcademicYear = (schoolId, schoolData, preferences, academic) =>
  prisma.$transaction(async (tx) => {
    await tx.school.update({
      where: { id: schoolId },
      data: { ...schoolData, preferences },
    });
    if (academic?.academicYear) {
      await tx.academicYear.updateMany({
        where: { schoolId, isCurrent: true },
        data: { isCurrent: false },
      });
      const selected = await tx.academicYear.findFirst({
        where: { schoolId, name: academic.academicYear, isActive: true },
      });
      if (selected) {
        await tx.academicYear.update({
          where: { id: selected.id },
          data: { isCurrent: true },
        });
      }
    }
  });

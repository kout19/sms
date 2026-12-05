const prisma = require("../../../config/prisma");

const publicSelect = {
  id: true,
  schoolId: true,
  firstName: true,
  lastName: true,
  email: true,
  role: true,
  phone: true,
  isActive: true,
  isEmailVerified: true,
  lastLogin: true,
  createdAt: true,
  updatedAt: true,
  teacherProfile: {
    select: { department: { select: { name: true } } },
  },
  studentProfile: { select: { id: true, admissionNo: true } },
};

const scopeFor = (schoolId) => schoolId ? { schoolId } : {};

exports.findById = (id, schoolId) =>
  prisma.user.findFirst({
    where: { id, ...scopeFor(schoolId) },
    select: publicSelect,
  });

exports.findByEmail = (email, excludeId) =>
  prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" }, ...(excludeId ? { id: { not: excludeId } } : {}) },
    select: { id: true },
  });

exports.list = async ({ schoolId, search, role, status, page, pageSize, sortBy, sortOrder }) => {
  const and = [{ ...scopeFor(schoolId) }];
  if (search) {
    and.push({
      OR: [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ],
    });
  }
  if (role && role !== "all") and.push({ role });
  if (status === "active") and.push({ isActive: true });
  if (status === "inactive" || status === "suspended") and.push({ isActive: false });
  if (status === "pending") and.push({ isActive: true, isEmailVerified: false });

  const where = { AND: and };
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: publicSelect,
      orderBy: { [sortBy === "lastLogin" ? "lastLogin" : sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);
  return { items, total };
};

exports.create = (data) => prisma.user.create({ data, select: publicSelect });
exports.update = async (id, schoolId, data) => {
  const result = await prisma.user.updateMany({
    where: { id, ...scopeFor(schoolId) },
    data,
  });
  if (result.count !== 1) return null;
  return exports.findById(id, schoolId);
};
exports.softDelete = async (id, schoolId) => {
  const result = await prisma.user.updateMany({
    where: { id, ...scopeFor(schoolId) },
    data: { isActive: false, refreshTokenVersion: { increment: 1 } },
  });
  if (result.count !== 1) return null;
  return exports.findById(id, schoolId);
};

exports.findRoleById = (schoolId, roleId) =>
  prisma.role.findFirst({
    where: {
      id: roleId,
      isActive: true,
      ...(schoolId ? { schoolId } : {}),
      ...(schoolId ? {} : { key: "super_admin", schoolId: null }),
    },
  });

exports.findRoleByKey = (schoolId, key) =>
  prisma.role.findFirst({
    where: {
      key,
      isActive: true,
      ...(schoolId ? { schoolId } : {}),
      ...(schoolId ? {} : { key: "super_admin", schoolId: null }),
    },
  });

exports.listRoles = (schoolId) =>
  prisma.role.findMany({
    where: {
      isActive: true,
      ...(schoolId ? { schoolId } : {}),
      ...(schoolId ? { key: { not: "super_admin" } } : {}),
      ...(!schoolId ? { key: "super_admin", schoolId: null } : {}),
    },
    select: { id: true, key: true, name: true, description: true, isSystem: true },
    orderBy: [{ isSystem: "desc" }, { name: "asc" }],
  });

exports.countActiveAdmins = (schoolId) =>
  prisma.user.count({ where: { schoolId, role: "admin", isActive: true } });

const prisma = require("../../../config/prisma");

exports.getPermissionCatalogState = (permissionKeys) =>
  prisma.permission.findMany({
    where: { key: { in: permissionKeys } },
    select: { key: true, module: true, action: true, name: true, description: true },
  });

exports.syncPermissionCatalog = async (permissions) => {
  const existing = await exports.getPermissionCatalogState(
    permissions.map((permission) => permission.key),
  );
  const existingByKey = new Map(existing.map((permission) => [permission.key, permission]));
  const missing = permissions.filter((permission) => !existingByKey.has(permission.key));

  if (missing.length) {
    await prisma.permission.createMany({
      data: missing,
      skipDuplicates: true,
    });
  }
  const changed = permissions.filter((permission) => {
    const current = existingByKey.get(permission.key);
    return current &&
      (current.module !== permission.module ||
        current.action !== permission.action ||
        current.name !== permission.name ||
        current.description !== permission.description);
  });
  if (changed.length) {
    await Promise.all(
      changed.map((permission) =>
        prisma.permission.updateMany({
          where: { key: permission.key },
          data: {
            module: permission.module,
            action: permission.action,
            name: permission.name,
            description: permission.description,
          },
        }),
      ),
    );
  }
};

exports.findSchoolById = (schoolId) =>
  prisma.school.findUnique({ where: { id: schoolId }, select: { id: true } });

exports.syncSystemRoles = async (schoolId, roles) => {
  await prisma.role.createMany({
    data: roles.map((role) => ({ ...role, schoolId, isSystem: true, isActive: true })),
    skipDuplicates: true,
  });
  for (const role of roles) {
    await prisma.role.updateMany({
      where: { schoolId, key: role.key },
      data: {
        name: role.name,
        description: role.description,
        isSystem: true,
        isActive: true,
      },
    });
  }
};

exports.getInitializationState = async (schoolId, systemRoleKeys, permissionKeys) => {
  const [catalogRows, systemRoleCount] = await Promise.all([
    prisma.permission.findMany({
      where: { key: { in: permissionKeys } },
      select: { key: true },
    }),
    prisma.role.count({
      where: { schoolId, key: { in: systemRoleKeys }, isActive: true },
    }),
  ]);
  const foundKeys = new Set(catalogRows.map((permission) => permission.key));
  const catalogComplete =
    permissionKeys.every((key) => foundKeys.has(key)) &&
    foundKeys.size === permissionKeys.length;
  return {
    catalogComplete,
    systemRolesComplete: systemRoleCount === systemRoleKeys.length,
  };
};

exports.catalogNeedsMetadataSync = async (permissions) =>
  prisma.permission.findMany({
    where: { key: { in: permissions.map((permission) => permission.key) } },
    select: { key: true, module: true, action: true, name: true, description: true },
  }).then((existing) => {
    const byKey = new Map(existing.map((permission) => [permission.key, permission]));
    return permissions.some((permission) => {
      const current = byKey.get(permission.key);
      return !current ||
        current.module !== permission.module ||
        current.action !== permission.action ||
        current.name !== permission.name ||
        current.description !== permission.description;
    });
  });

exports.syncRolePermissionsByKeys = (schoolId, roleKey, permissionKeys) =>
  (async () => {
    const role = await prisma.role.findFirst({ where: { schoolId, key: roleKey } });
    if (!role) return;
    const permissions = await prisma.permission.findMany({
      where: { key: { in: permissionKeys } },
      select: { id: true },
    });
    if (permissions.length) {
      await prisma.rolePermission.createMany({
        data: permissions.map((permission) => ({
          roleId: role.id,
          permissionId: permission.id,
        })),
        skipDuplicates: true,
      });
    }
  })();

exports.listRoles = async (schoolId) => {
  const roles = await prisma.role.findMany({
    where: {
      schoolId,
      isActive: true,
      ...(schoolId ? { key: { not: "super_admin" } } : {}),
    },
    include: {
      permissions: {
        include: { permission: true },
      },
    },
    orderBy: [{ isSystem: "desc" }, { name: "asc" }],
  });
  const counts = await prisma.user.groupBy({
    where: { schoolId },
    by: ["role"],
    _count: { _all: true },
  });
  const countMap = new Map(counts.map((row) => [row.role, row._count._all]));
  return { roles, countMap };
};

exports.findRole = (schoolId, roleId) =>
  prisma.role.findFirst({
    where: {
      id: roleId,
      isActive: true,
      ...(schoolId ? { schoolId } : {}),
      ...(schoolId ? {} : { key: "super_admin" }),
    },
    include: { permissions: { include: { permission: true } } },
  });

exports.findRoleByKey = (schoolId, key) =>
  prisma.role.findFirst({ where: { schoolId, key } });

exports.createRole = (schoolId, data) =>
  prisma.role.create({ data: { ...data, schoolId, isSystem: false } });

exports.updateRole = (roleId, schoolId, data) =>
  prisma.role.updateMany({ where: { id: roleId, schoolId, isSystem: false }, data });

exports.deleteRole = (roleId, schoolId) =>
  prisma.$transaction(async (tx) => {
    const role = await tx.role.findFirst({
      where: { id: roleId, schoolId, isSystem: false },
      select: { id: true, key: true },
    });
    if (!role) return null;
    const assigned = await tx.user.count({ where: { schoolId, role: role.key } });
    if (assigned > 0) return false;
    await tx.role.delete({ where: { id: role.id } });
    return true;
  });

exports.listPermissions = () =>
  prisma.permission.findMany({ orderBy: [{ module: "asc" }, { action: "asc" }, { name: "asc" }] });

exports.replaceRolePermissions = (roleId, permissionIds) =>
  prisma.$transaction(async (tx) => {
    const existing = await tx.rolePermission.findMany({
      where: { roleId },
      select: { permissionId: true },
    });
    const selected = new Set(permissionIds);
    const removals = existing
      .map((row) => row.permissionId)
      .filter((permissionId) => !selected.has(permissionId));
    const additions = permissionIds.filter(
      (permissionId) => !existing.some((row) => row.permissionId === permissionId),
    );

    if (removals.length) {
      await tx.rolePermission.deleteMany({
        where: {
          roleId,
          permissionId: { in: removals },
        },
      });
    }
    if (additions.length) {
      await tx.rolePermission.createMany({
        data: additions.map((permissionId) => ({ roleId, permissionId })),
        skipDuplicates: true,
      });
    }
  });

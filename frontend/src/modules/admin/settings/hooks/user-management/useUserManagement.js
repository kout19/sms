import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as usersApi from "../../api/user-management/userManagementApi";
import { makeResourceKeys } from "@shared/api/queryKeys";

const userMgmtKeys = makeResourceKeys("adminUsers");

export function useUsers(filters) {
  return useQuery({
    queryKey: userMgmtKeys.list(filters),
    queryFn: () => usersApi.getUsers(filters),
  });
}

export function useUser(id) {
  return useQuery({
    queryKey: userMgmtKeys.detail(id),
    queryFn: () => usersApi.getUserById(id),
    enabled: Boolean(id),
  });
}

export function useUsersSummary() {
  return useQuery({
    queryKey: [...userMgmtKeys.all, "summary"],
    queryFn: usersApi.getUserSummary,
  });
}

export function useAssignableRoles() {
  return useQuery({
    queryKey: [...userMgmtKeys.all, "roles"],
    queryFn: usersApi.getAssignableRoles,
  });
}

function invalidateAll(queryClient) {
  queryClient.invalidateQueries({ queryKey: userMgmtKeys.lists() });
  queryClient.invalidateQueries({ queryKey: userMgmtKeys.details() });
  queryClient.invalidateQueries({ queryKey: [...userMgmtKeys.all, "summary"] });
  queryClient.invalidateQueries({ queryKey: [...userMgmtKeys.all, "roles"] });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => usersApi.updateUser(id, payload),
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersApi.createUser,
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useChangeUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }) => usersApi.changeUserRole(id, role),
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useToggleSuspendUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersApi.toggleSuspendUser,
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useResetUserPassword() {
  return useMutation({ mutationFn: usersApi.resetUserPassword });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersApi.deleteUser,
    onSuccess: () => invalidateAll(queryClient),
  });
}

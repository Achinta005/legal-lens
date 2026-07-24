import apiClient from "@/lib/api-client";
import type { Organization, OrganizationMember, Role } from "@/types";

export async function createOrganization(name: string) {
  const { data } = await apiClient.post<Organization>("/legallens/organizations", { name });
  return data;
}

export async function getMyOrganizations() {
  const { data } = await apiClient.get<any[]>("/legallens/organizations/my-orgs");
  if (Array.isArray(data)) {
    return data.map((item: any) => ({
      ...item.organization,
      role: item.role,
      joinedAt: item.joinedAt,
      memberCount: item.organization?.memberCount || 1,
    })) as Organization[];
  }
  return [];
}

export async function renameOrganization(orgId: string, name: string) {
  const { data } = await apiClient.patch<Organization>(
    `/legallens/organizations/${orgId}`,
    { name }
  );
  return data;
}

export async function deleteOrganization(orgId: string) {
  const { data } = await apiClient.post<{ success: boolean; message: string }>(
    `/legallens/organizations/${orgId}/delete`
  );
  return data;
}

export async function getOrgMembers(orgId: string) {
  const { data } = await apiClient.get<OrganizationMember[]>(
    `/legallens/organizations/${orgId}/members`
  );
  return data;
}

export async function changeMemberRole(orgId: string, memberId: string, role: Role) {
  const { data } = await apiClient.patch<OrganizationMember>(
    `/legallens/organizations/${orgId}/members/${memberId}/role`,
    { role: toFullRole(role) }
  );
  return data;
}

export async function removeMember(orgId: string, memberId: string) {
  const { data } = await apiClient.delete<{ success: boolean; message: string }>(
    `/legallens/organizations/${orgId}/members/${memberId}`
  );
  return data;
}

const toFullRole = (r: string) => (r.startsWith('legallens_') ? r : `legallens_${r}`);

export async function generateInviteLink(orgId: string, role: Role, expiresInHours = 72) {
  const { data } = await apiClient.post<{
    token: string;
    role: string;
    expiresAt: string;
    organizationName: string;
  }>(`/legallens/organizations/${orgId}/invite-link`, { role: toFullRole(role), expiresInHours });
  return data;
}

export async function getActiveInvites(orgId: string) {
  const { data } = await apiClient.get<any[]>(
    `/legallens/organizations/${orgId}/invites`
  );
  return data;
}

export async function peekInvite(token: string) {
  const { data } = await apiClient.get<{
    organizationName: string;
    role: string;
    expiresAt: string;
  }>(`/legallens/organizations/join/${token}/peek`);
  return data;
}

export async function joinViaInvite(token: string) {
  const { data } = await apiClient.post<{
    success: boolean;
    organizationId: string;
    organizationName: string;
    role: string;
  }>(`/legallens/organizations/join/${token}`);
  return data;
}

export async function inviteMember(orgId: string, email: string, role: Role) {
  const { data } = await apiClient.post<OrganizationMember>(
    `/legallens/organizations/${orgId}/members`,
    { email, role: toFullRole(role) }
  );
  return data;
}

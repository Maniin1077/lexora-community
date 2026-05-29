import type { UserRole } from '@/types'

// Role hierarchy — higher index = more privileges
const ROLE_HIERARCHY: UserRole[] = ['user', 'admin', 'owner', 'permanent_owner']

/** Returns true if `role` has at least the level of `minRole` */
export function hasRole(role: UserRole | null | undefined, minRole: UserRole): boolean {
  if (!role) return false
  return ROLE_HIERARCHY.indexOf(role) >= ROLE_HIERARCHY.indexOf(minRole)
}

/** Returns true if the role can access admin panel */
export function isAdmin(role: UserRole | null | undefined): boolean {
  return hasRole(role, 'admin')
}

/** Returns true if the role is owner or above */
export function isOwner(role: UserRole | null | undefined): boolean {
  return hasRole(role, 'owner')
}

/** Returns true if the role is permanent owner */
export function isPermanentOwner(role: UserRole | null | undefined): boolean {
  return role === 'permanent_owner'
}

/** Returns true if the role can manage other roles */
export function canManageRoles(role: UserRole | null | undefined): boolean {
  return hasRole(role, 'owner')
}

/** Returns true if the role can view activity logs */
export function canViewLogs(role: UserRole | null | undefined): boolean {
  return hasRole(role, 'owner')
}

/** Returns true if user A can change user B's role */
export function canChangeRole(
  actorRole: UserRole | null | undefined,
  targetRole: UserRole | null | undefined
): boolean {
  if (!actorRole || !targetRole) return false
  // Nobody can touch permanent_owner
  if (targetRole === 'permanent_owner') return false
  // Must be owner or above to manage roles
  if (!isOwner(actorRole)) return false
  // Owner cannot promote to permanent_owner
  return true
}

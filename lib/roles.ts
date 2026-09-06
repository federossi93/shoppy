export function hasDashboardAccess(role: string | undefined) {
  return role === "admin" || role === "recruiter";
}

export function canAssignRole(actorRole: string, nextRole: string) {
  return actorRole === "admin" || (actorRole === "recruiter" && nextRole !== "admin");
}

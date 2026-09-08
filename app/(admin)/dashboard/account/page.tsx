import { requireAdmin } from "@/lib/auth-guard";
import prisma from "@/lib/prisma";
import { getSearchParam, type SearchParams } from "@/lib/search-params";
import AdminFilters from "../AdminFilters";
import RoleSelect from "./RoleSelect";

const roleBadge: Record<string, string> = {
  admin: "bg-accent text-paper",
  recruiter: "bg-graphite text-paper",
  vendor: "bg-indigo-500 text-white",
  user: "border border-ink/20 text-muted",
};

const roleLabel: Record<string, string> = {
  admin: "Admin",
  recruiter: "Recruiter",
  vendor: "Vendor",
  user: "Utente",
};

const ROLES = ["admin", "recruiter", "vendor", "user"] as const;

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await requireAdmin();
  const currentUserId = parseInt(session.user.id, 10);
  const params = await searchParams;
  const query = getSearchParam(params, "q");
  const role = getSearchParam(params, "role", ROLES);

  const users = await prisma.user.findMany({
    where: {
      role,
      OR: query
        ? [
            { firstName: { contains: query } },
            { lastName: { contains: query } },
            { email: { contains: query } },
          ]
        : undefined,
    },
    orderBy: { id: "asc" },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted">Admin</p>
        <h1 className="mt-1 font-display text-3xl font-light text-ink">Utenti</h1>
      </header>

      <AdminFilters
        action="/dashboard/account"
        query={query}
        placeholder="Cerca nome o email…"
        results={`${users.length} ${users.length === 1 ? "utente" : "utenti"}`}
        filters={[
          {
            name: "role",
            label: "Ruolo",
            value: role,
            options: [
              ["", "Tutti i ruoli"],
              ["admin", "Admin"],
              ["recruiter", "Recruiter"],
              ["vendor", "Vendor"],
              ["user", "Utenti"],
            ],
          },
        ]}
      />

      <p className="mb-3 text-xs text-muted sm:hidden">
        Scorri la tabella per vedere ruoli e azioni →
      </p>
      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-card">
        <table className="min-w-[58rem] w-full text-left text-sm">
          <thead className="border-b border-ink/10 text-[11px] uppercase tracking-[0.15em] text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Nome</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Ruolo</th>
              <th className="px-5 py-3 font-medium">Registrato il</th>
              <th className="px-5 py-3 text-right font-medium">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const isSelf = user.id === currentUserId;
              const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || "—";
              const date = new Date(user.createdAt).toLocaleDateString("it-IT", {
                day: "numeric",
                month: "short",
                year: "numeric",
              });

              return (
                <tr key={user.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-4 text-ink">
                    <span>{name}</span>
                    {isSelf && (
                      <span className="ml-2 rounded-full border border-ink/20 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-muted">
                        Tu
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-muted">{user.email}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${roleBadge[user.role] ?? roleBadge.user}`}>
                      {roleLabel[user.role] ?? user.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-muted">{date}</td>
                  <td className="px-5 py-4 text-right">
                    <RoleSelect
                      userId={user.id}
                      currentRole={user.role}
                      disabled={isSelf || user.role === "admin"}
                      userName={name}
                      canAssignAdmin={session.user.role === "admin"}
                    />
                  </td>
                </tr>
              );
            })}

            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">
                  {query || role
                    ? "Nessun utente corrisponde ai filtri."
                    : "Nessun utente registrato."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}

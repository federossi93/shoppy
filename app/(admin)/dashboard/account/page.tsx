import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import prisma from "@/lib/prisma";
import RoleSelect from "./RoleSelect";

const roleBadge: Record<string, string> = {
  admin: "bg-accent text-paper",
  vendor: "bg-indigo-500 text-white",
  user: "border border-ink/20 text-muted",
};

const roleLabel: Record<string, string> = {
  admin: "Admin",
  vendor: "Vendor",
  user: "Utente",
};

export default async function AccountPage() {
  const session = await requireAdmin();
  const currentUserId = parseInt(session.user.id, 10);

  const users = await prisma.user.findMany({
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
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white px-4 py-1.5 text-sm text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
      >
        ← Dashboard
      </Link>

      <header className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted">Admin</p>
        <h1 className="mt-1 font-display text-3xl font-light text-ink">Account</h1>
      </header>

      <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
        <table className="w-full text-left text-sm">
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
                      disabled={isSelf}
                      userName={name}
                    />
                  </td>
                </tr>
              );
            })}

            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">
                  Nessun utente registrato.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}

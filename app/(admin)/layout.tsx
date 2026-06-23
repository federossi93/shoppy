export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <nav className="border-b border-ink/10 bg-graphite px-6 py-4 text-paper">
        {/* nav admin diversa da quella dello shop */}
        Pannello Admin
      </nav>
      {children}
    </div>
  );
}

import Link from 'next/link';
import { LogOut, Sparkles } from 'lucide-react';
import { logoutAction } from '@/app/actions/auth';
import type { Role } from '@prisma/client';
import { roleLabels } from '@/lib/roles';
import { BottomNav } from '@/components/BottomNav';

export function AppShell({
  children,
  user
}: {
  children: React.ReactNode;
  user: { name: string; email: string; role: Role };
}) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link href="/dashboard" className="brand app-brand">
          <span className="brand-mark" aria-hidden="true">
            <Sparkles size={22} strokeWidth={2.4} />
          </span>
          <span>
            <strong>Bani App</strong>
            <small>Arsip keluarga</small>
          </span>
        </Link>

        <div className="topbar-user">
          <div className="topbar-user-text">
            <strong>{user.name}</strong>
            <small>{roleLabels[user.role]}</small>
          </div>
          <form action={logoutAction}>
            <button className="button topbar-logout" type="submit" aria-label="Keluar">
              <LogOut size={17} strokeWidth={2.2} aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </form>
        </div>
      </header>

      <main className="main-content">{children}</main>
      <BottomNav role={user.role} />
    </div>
  );
}

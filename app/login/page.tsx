import { redirect } from 'next/navigation';
import { LogIn, Network } from 'lucide-react';
import { loginAction } from '@/app/actions/auth';
import { getCurrentUser } from '@/lib/session';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect('/dashboard');
  const params = await searchParams;

  return (
    <main className="login-page">
      <form action={loginAction} className="card login-card">
        <div className="brand login-brand" style={{ color: 'var(--text)' }}>
          <span className="brand-mark" aria-hidden="true">
            <Network size={24} strokeWidth={2.4} />
          </span>
          <span>
            <strong>Bani App</strong>
            <small style={{ color: 'var(--muted)' }}>Sistem silsilah keluarga</small>
          </span>
        </div>
        <div>
          <h1>Masuk</h1>
          <p style={{ color: 'var(--muted)' }}>Gunakan akun admin atau anggota keluarga.</p>
        </div>
        {params.error ? <div className="alert">Email atau password tidak sesuai.</div> : null}
        <label>
          Email
          <input type="email" name="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input type="password" name="password" required autoComplete="current-password" />
        </label>
        <button className="button primary" type="submit">
          <LogIn size={17} strokeWidth={2.2} aria-hidden="true" />
          Masuk
        </button>
      </form>
    </main>
  );
}

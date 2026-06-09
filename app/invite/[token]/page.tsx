import { notFound } from 'next/navigation';
import { KeyRound, Sparkles } from 'lucide-react';
import { prisma } from '@/lib/db';
import { hashInviteToken } from '@/lib/invites';
import { acceptInviteAction } from '@/app/actions/users';
import { roleLabels } from '@/lib/roles';

export default async function InvitePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ error?: string }> }) {
  const { token } = await params;
  const sp = await searchParams;
  const invite = await prisma.userInvite.findUnique({ where: { tokenHash: hashInviteToken(token) }, include: { branch: true } });

  if (!invite) notFound();
  const invalid = invite.status !== 'PENDING' || invite.expiresAt < new Date();

  return (
    <main className="login-page">
      <section className="card login-card">
        <div className="brand login-brand">
          <span className="brand-mark" aria-hidden="true"><Sparkles size={24} /></span>
          <span><strong>Bani App</strong><small>Aktivasi undangan anggota</small></span>
        </div>
        <div>
          <h1>Aktifkan akun</h1>
          <p className="help-text">Undangan untuk <strong>{invite.email}</strong> sebagai {roleLabels[invite.role]}{invite.branch ? ` pada ${invite.branch.name}` : ''}.</p>
        </div>
        {invalid ? (
          <div className="alert">Undangan ini sudah tidak aktif. Minta admin membuat undangan baru.</div>
        ) : (
          <form className="form-section" action={acceptInviteAction}>
            <input type="hidden" name="token" value={token} />
            {sp.error ? <div className="alert">Password minimal 8 karakter.</div> : null}
            <label>Nama lengkap<input name="name" defaultValue={invite.name || ''} required /></label>
            <label>Password baru<input name="password" type="password" minLength={8} required /></label>
            <button className="button primary" type="submit"><KeyRound size={17} />Aktifkan akun</button>
          </form>
        )}
      </section>
    </main>
  );
}

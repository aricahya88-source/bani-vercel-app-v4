import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { Camera, UserRound } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { formatDate } from '@/lib/format';
import { canManagePeople, canVerify } from '@/lib/roles';
import { canViewDocument } from '@/lib/document-access';
import { updatePersonPhotoAction, verifyPersonAction } from '@/app/actions/people';

const relationLabels: Record<string, string> = {
  FATHER: 'Ayah dari',
  MOTHER: 'Ibu dari',
  SPOUSE: 'Pasangan dari',
  CHILD: 'Anak dari',
  ADOPTIVE_CHILD: 'Anak angkat dari',
  GUARDIAN: 'Wali dari'
};

const reverseRelationLabels: Record<string, string> = {
  FATHER: 'Ayah',
  MOTHER: 'Ibu',
  SPOUSE: 'Pasangan',
  CHILD: 'Anak',
  ADOPTIVE_CHILD: 'Anak angkat',
  GUARDIAN: 'Wali'
};

export default async function PersonDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const person = await prisma.person.findUnique({
    where: { id },
    include: {
      branch: true,
      documents: true,
      relationshipsFrom: { include: { toPerson: true } },
      relationshipsTo: { include: { fromPerson: true } }
    }
  });

  if (!person) notFound();

  const visibleDocuments = person.documents.filter((doc) => canViewDocument(user.role, doc.visibility));

  return (
    <AppShell user={user}>
      <PageHeader title={person.fullName} description={person.arabicName || person.nickname || 'Profil anggota keluarga'} />
      <div className="profile-grid">
        <section className="card profile-photo-card">
          <h2>Foto Profil</h2>
          <div className="profile-photo-wrap">
            {person.profilePhotoUrl ? (
              <img src={person.profilePhotoUrl} alt={`Foto profil ${person.fullName}`} />
            ) : (
              <div className="profile-photo-placeholder">
                <UserRound size={54} aria-hidden="true" />
                <strong>Belum ada foto</strong>
              </div>
            )}
          </div>
          {canManagePeople(user.role) ? (
            <form className="form-section" action={updatePersonPhotoAction}>
              <input type="hidden" name="personId" value={person.id} />
              <label>
                Upload / ganti foto
                <input type="file" name="profilePhoto" accept="image/jpeg,image/png,image/webp" required />
              </label>
              <button className="button primary" type="submit">
                <Camera size={17} aria-hidden="true" />
                Simpan foto
              </button>
            </form>
          ) : null}
        </section>

        <section className="card kv">
          <h2>Profil</h2>
          <div><span>Status data</span><strong><StatusBadge status={person.verificationStatus} /></strong></div>
          <div><span>Cabang</span><strong>{person.branch?.name || '-'}</strong></div>
          <div><span>Generasi</span><strong>{person.generation ? `Generasi ${person.generation}` : '-'}</strong></div>
          <div><span>Jenis kelamin</span><strong>{person.gender === 'MALE' ? 'Laki-laki' : person.gender === 'FEMALE' ? 'Perempuan' : '-'}</strong></div>
          <div><span>Status hidup</span><strong>{person.lifeStatus === 'LIVING' ? 'Hidup' : person.lifeStatus === 'DECEASED' ? 'Wafat' : '-'}</strong></div>
          <div><span>Lahir</span><strong>{person.birthPlace || '-'} {person.birthDate ? `, ${formatDate(person.birthDate)}` : ''}</strong></div>
          <div><span>Wafat</span><strong>{person.deathPlace || '-'} {person.deathDate ? `, ${formatDate(person.deathDate)}` : ''}</strong></div>
          <div><span>Domisili</span><strong>{person.domicile || '-'}</strong></div>
          <div><span>Pekerjaan</span><strong>{person.occupation || '-'}</strong></div>
          <div><span>Pendidikan</span><strong>{person.education || '-'}</strong></div>
          <div><span>Catatan sumber</span><strong>{person.sourceNote || '-'}</strong></div>
          {canVerify(user.role) && person.verificationStatus !== 'VERIFIED' ? (
            <form action={verifyPersonAction}>
              <input type="hidden" name="personId" value={person.id} />
              <button className="button primary" type="submit">Tandai terverifikasi</button>
            </form>
          ) : null}
        </section>

        <section className="card">
          <h2>Biografi</h2>
          <p style={{ lineHeight: 1.7 }}>{person.biography || person.notes || 'Belum ada biografi.'}</p>
        </section>
      </div>

      <div className="grid" style={{ marginTop: 18 }}>
        <section className="card">
          <h2>Relasi keluarga</h2>
          <div className="table-card" style={{ boxShadow: 'none' }}>
            <table>
              <thead><tr><th>Relasi</th><th>Nama</th><th>Status</th></tr></thead>
              <tbody>
                {person.relationshipsTo.map((rel) => (
                  <tr key={rel.id}>
                    <td>{reverseRelationLabels[rel.type]}</td>
                    <td>{rel.fromPerson.fullName}</td>
                    <td><StatusBadge status={rel.verificationStatus} /></td>
                  </tr>
                ))}
                {person.relationshipsFrom.map((rel) => (
                  <tr key={rel.id}>
                    <td>{relationLabels[rel.type]}</td>
                    <td>{rel.toPerson.fullName}</td>
                    <td><StatusBadge status={rel.verificationStatus} /></td>
                  </tr>
                ))}
                {person.relationshipsTo.length + person.relationshipsFrom.length === 0 ? (
                  <tr><td colSpan={3} className="empty">Belum ada relasi keluarga.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h2>Arsip terkait</h2>
          <div className="table-card" style={{ boxShadow: 'none' }}>
            <table>
              <thead><tr><th>Judul</th><th>Jenis</th><th>Tanggal</th></tr></thead>
              <tbody>
                {visibleDocuments.map((doc) => (
                  <tr key={doc.id}>
                    <td><a href={`/api/documents/${doc.id}/open`} target="_blank" rel="noreferrer"><strong>{doc.title}</strong></a><br /><small>{doc.description || ''}</small></td>
                    <td>{doc.kind}{doc.isSensitive ? <><br /><span className="status status-pending">Sensitif</span></> : null}</td>
                    <td>{formatDate(doc.createdAt)}</td>
                  </tr>
                ))}
                {visibleDocuments.length === 0 ? <tr><td colSpan={3} className="empty">Belum ada arsip yang dapat Anda akses.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

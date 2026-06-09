import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { PersonForm } from '@/components/PersonForm';
import { prisma } from '@/lib/db';
import { requireAnyRole } from '@/lib/session';

export default async function NewPersonPage() {
  const user = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR']);
  const [branches, people] = await Promise.all([
    prisma.branch.findMany({ orderBy: { name: 'asc' } }),
    prisma.person.findMany({ where: { isArchived: false }, select: { id: true, fullName: true }, orderBy: { fullName: 'asc' } })
  ]);

  return (
    <AppShell user={user}>
      <PageHeader
        title="Tambah Anggota"
        description="Masukkan data utama dan relasi awal. Data baru masuk status menunggu verifikasi."
      />
      <PersonForm branches={branches} people={people} />
    </AppShell>
  );
}

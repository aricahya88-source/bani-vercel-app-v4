'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { put } from '@vercel/blob';
import type { Gender, LifeStatus } from '@prisma/client';
import { prisma } from '@/lib/db';
import { dateOrNull, emptyToNull } from '@/lib/format';
import { requireAnyRole } from '@/lib/session';


function intOrNull(value: FormDataEntryValue | null) {
  const str = typeof value === 'string' ? value.trim() : '';
  if (!str) return null;
  const num = Number.parseInt(str, 10);
  return Number.isFinite(num) ? num : null;
}

async function uploadProfilePhoto(file: FormDataEntryValue | null, fullName: string) {
  if (!(file instanceof File) || file.size === 0) return null;

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) return null;

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeBase = fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 64) || 'anggota';
  const safeName = `profile-photos/${Date.now()}-${safeBase}.${extension}`;
  const blob = await put(safeName, file, { access: 'public' });

  return blob.url;
}

export async function createPersonAction(formData: FormData) {
  const user = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR']);

  const fullName = String(formData.get('fullName') || '').trim();
  if (!fullName) redirect('/people/new?error=nama');

  const profilePhotoUrl = await uploadProfilePhoto(formData.get('profilePhoto'), fullName);
  const fatherId = emptyToNull(formData.get('fatherId'));
  const motherId = emptyToNull(formData.get('motherId'));
  const sourceNote = emptyToNull(formData.get('sourceNote'));

  let generation = intOrNull(formData.get('generation'));
  if (!generation && (fatherId || motherId)) {
    const parents = await prisma.person.findMany({
      where: { id: { in: [fatherId, motherId].filter(Boolean) as string[] } },
      select: { generation: true }
    });
    const parentGenerations = parents.map((parent) => parent.generation).filter((value): value is number => typeof value === 'number');
    if (parentGenerations.length) generation = Math.max(...parentGenerations) + 1;
  }

  const person = await prisma.person.create({
    data: {
      fullName,
      nickname: emptyToNull(formData.get('nickname')),
      arabicName: emptyToNull(formData.get('arabicName')),
      gender: String(formData.get('gender') || 'UNKNOWN') as Gender,
      lifeStatus: String(formData.get('lifeStatus') || 'UNKNOWN') as LifeStatus,
      birthPlace: emptyToNull(formData.get('birthPlace')),
      birthDate: dateOrNull(formData.get('birthDate')),
      deathPlace: emptyToNull(formData.get('deathPlace')),
      deathDate: dateOrNull(formData.get('deathDate')),
      domicile: emptyToNull(formData.get('domicile')),
      phone: emptyToNull(formData.get('phone')),
      occupation: emptyToNull(formData.get('occupation')),
      education: emptyToNull(formData.get('education')),
      biography: emptyToNull(formData.get('biography')),
      sourceNote,
      profilePhotoUrl,
      generation,
      branchId: emptyToNull(formData.get('branchId')),
      verificationStatus: 'PENDING_REVIEW'
    }
  });

  if (profilePhotoUrl) {
    await prisma.document.create({
      data: {
        title: `Foto profil - ${person.fullName}`,
        kind: 'PHOTO',
        url: profilePhotoUrl,
        description: 'Foto profil anggota keluarga',
        personId: person.id
      }
    });
  }

  if (fatherId) {
    await prisma.relationship.create({
      data: {
        fromPersonId: fatherId,
        toPersonId: person.id,
        type: 'FATHER',
        sourceNote,
        verificationStatus: 'PENDING_REVIEW'
      }
    });
  }
  if (motherId) {
    await prisma.relationship.create({
      data: {
        fromPersonId: motherId,
        toPersonId: person.id,
        type: 'MOTHER',
        sourceNote,
        verificationStatus: 'PENDING_REVIEW'
      }
    });
  }

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: 'CREATE',
      entity: 'Person',
      entityId: person.id,
      after: { fullName: person.fullName }
    }
  });

  revalidatePath('/people');
  revalidatePath('/tree');
  redirect(`/people/${person.id}`);
}

export async function verifyPersonAction(formData: FormData) {
  const user = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'VERIFIER']);
  const personId = String(formData.get('personId') || '');
  if (!personId) redirect('/people');

  await prisma.person.update({
    where: { id: personId },
    data: { verificationStatus: 'VERIFIED' }
  });
  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'VERIFY', entity: 'Person', entityId: personId }
  });

  revalidatePath(`/people/${personId}`);
  revalidatePath('/people');
}


export async function updatePersonPhotoAction(formData: FormData) {
  const user = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR']);
  const personId = String(formData.get('personId') || '');
  if (!personId) redirect('/people');

  const person = await prisma.person.findUnique({ where: { id: personId }, select: { id: true, fullName: true } });
  if (!person) redirect('/people');

  const profilePhotoUrl = await uploadProfilePhoto(formData.get('profilePhoto'), person.fullName);
  if (!profilePhotoUrl) redirect(`/people/${person.id}`);

  await prisma.person.update({
    where: { id: person.id },
    data: { profilePhotoUrl }
  });

  const doc = await prisma.document.create({
    data: {
      title: `Foto profil - ${person.fullName}`,
      kind: 'PHOTO',
      url: profilePhotoUrl,
      description: 'Foto profil anggota keluarga',
      personId: person.id
    }
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: 'UPDATE_PHOTO',
      entity: 'Person',
      entityId: person.id,
      after: { profilePhotoUrl, documentId: doc.id }
    }
  });

  revalidatePath(`/people/${person.id}`);
  revalidatePath('/people');
  revalidatePath('/documents');
}

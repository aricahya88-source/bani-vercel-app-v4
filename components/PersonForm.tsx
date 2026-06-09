'use client';

import { Camera, Save, UserRound } from 'lucide-react';
import type { Branch, Person } from '@prisma/client';
import { createPersonAction } from '@/app/actions/people';

export function PersonForm({ branches, people }: { branches: Branch[]; people: Pick<Person, 'id' | 'fullName'>[] }) {
  return (
    <form className="form-grid" action={createPersonAction}>
      <section className="card form-section">
        <h2><UserRound size={21} aria-hidden="true" />Data utama</h2>
        <label>
          Nama lengkap
          <input name="fullName" required placeholder="Nama lengkap" />
        </label>
        <label>
          Nama panggilan
          <input name="nickname" placeholder="Nama panggilan" />
        </label>
        <label>
          Nama Arab / ejaan lain
          <input name="arabicName" placeholder="Nama Arab atau varian ejaan" />
        </label>
        <div className="two-col">
          <label>
            Jenis kelamin
            <select name="gender" defaultValue="UNKNOWN">
              <option value="UNKNOWN">Belum diketahui</option>
              <option value="MALE">Laki-laki</option>
              <option value="FEMALE">Perempuan</option>
            </select>
          </label>
          <label>
            Status hidup
            <select name="lifeStatus" defaultValue="UNKNOWN">
              <option value="UNKNOWN">Belum diketahui</option>
              <option value="LIVING">Hidup</option>
              <option value="DECEASED">Wafat</option>
            </select>
          </label>
        </div>
        <label>
          Generasi
          <input name="generation" type="number" min="1" placeholder="Kosongkan jika ingin mengikuti generasi orang tua" />
        </label>
        <label>
          Cabang keluarga
          <select name="branchId" defaultValue="">
            <option value="">Belum ditentukan</option>
            {branches.map((branch) => (
              <option value={branch.id} key={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Foto profil
          <input type="file" name="profilePhoto" accept="image/jpeg,image/png,image/webp" />
          <small className="photo-upload-note"><Camera size={14} aria-hidden="true" /> Foto akan disimpan sebagai URL di database dan file aslinya disimpan di Vercel Blob.</small>
        </label>
      </section>

      <section className="card form-section">
        <h2>Kelahiran dan wafat</h2>
        <div className="two-col">
          <label>
            Tempat lahir
            <input name="birthPlace" />
          </label>
          <label>
            Tanggal lahir
            <input type="date" name="birthDate" />
          </label>
        </div>
        <div className="two-col">
          <label>
            Tempat wafat
            <input name="deathPlace" />
          </label>
          <label>
            Tanggal wafat
            <input type="date" name="deathDate" />
          </label>
        </div>
      </section>

      <section className="card form-section">
        <h2>Kontak dan keterangan</h2>
        <label>
          Domisili
          <input name="domicile" placeholder="Kota/kabupaten/provinsi" />
        </label>
        <label>
          Nomor kontak
          <input name="phone" placeholder="Opsional, batasi akses bila sensitif" />
        </label>
        <div className="two-col">
          <label>
            Pekerjaan
            <input name="occupation" />
          </label>
          <label>
            Pendidikan
            <input name="education" />
          </label>
        </div>
        <label>
          Biografi singkat
          <textarea name="biography" rows={4} />
        </label>
        <label>
          Catatan sumber data
          <textarea name="sourceNote" rows={3} placeholder="Dokumen, kesaksian sesepuh, catatan nasab, dll." />
        </label>
      </section>

      <section className="card form-section">
        <h2>Relasi nasab awal</h2>
        <label>
          Ayah
          <select name="fatherId" defaultValue="">
            <option value="">Belum ditentukan</option>
            {people.map((person) => (
              <option value={person.id} key={person.id}>
                {person.fullName}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ibu
          <select name="motherId" defaultValue="">
            <option value="">Belum ditentukan</option>
            {people.map((person) => (
              <option value={person.id} key={person.id}>
                {person.fullName}
              </option>
            ))}
          </select>
        </label>
        <button className="button primary" type="submit">
          <Save size={17} aria-hidden="true" />
          Simpan anggota
        </button>
      </section>
    </form>
  );
}

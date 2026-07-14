'use client';

import React, { useEffect, useState } from 'react';
import {
  getStudents,
  getGroups,
  addStudent,
  saveGroups,
  isAdminLoggedIn,
  init
} from '@/lib/scholarlyApp';

export default function Students() {
  const [students, setStudents] = useState<any[]>([]);
  const [groups, setGroups] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [isAddingGroup, setIsAddingGroup] = useState(false);

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedKurs, setSelectedKurs] = useState('');

  // Form States (New Student)
  const [ism, setIsm] = useState('');
  const [familya, setFamilya] = useState('');
  const [ota, setOta] = useState('');
  const [yosh, setYosh] = useState('');
  const [guruh, setGuruh] = useState('');
  const [telefon, setTelefon] = useState('');

  // Form States (New Group)
  const [newGroupName, setNewGroupName] = useState('');

  useEffect(() => {
    init();
    setIsAdmin(isAdminLoggedIn());
    setStudents(getStudents());
    const g = getGroups();
    setGroups(g);
    if (g.length > 0) setGuruh(g[0]);
  }, []);

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ism || !familya || !ota || !yosh || !guruh) {
      alert('Iltimos, barcha zaruriy maydonlarni to‘ldiring!');
      return;
    }

    const newStudent = {
      id: 'STU' + String(Date.now()).substring(7),
      ism,
      familya,
      otasining_ismi: ota,
      yosh: parseInt(yosh),
      guruh,
      kurs: 1, // default course
      semestr: 1,
      sinif: 'A',
      fakultet: 'Dasturiy muhandislik',
      mutaxassislik: 'Kompyuter fanlari',
      gpa: 0.0,
      davomat: 100,
      telefon,
      email: `${ism.toLowerCase()}.${familya.toLowerCase()}@kiut.uz`,
      manzil: 'Kiritilmagan'
    };

    addStudent(newStudent);
    setStudents(getStudents());

    // Reset Form
    setIsm('');
    setFamilya('');
    setOta('');
    setYosh('');
    setTelefon('');
    setIsAddingStudent(false);
  };

  const handleAddGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newGroupName.trim().toUpperCase();
    if (!cleanName) return;

    if (groups.includes(cleanName)) {
      alert('Bu guruh allaqachon mavjud!');
      return;
    }

    const updated = [...groups, cleanName];
    saveGroups(updated);
    setGroups(updated);
    setGuruh(cleanName);
    setNewGroupName('');
    setIsAddingGroup(false);
  };

  // Filter Logic
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.ism.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.familya.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesGroup = selectedGroup === '' || s.guruh === selectedGroup;
    const matchesKurs = selectedKurs === '' || String(s.kurs) === selectedKurs;

    return matchesSearch && matchesGroup && matchesKurs;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-primary">Talabalar ro'yxati</h2>
          <p className="text-xs text-slate-500">Jami ro'yxatdan o'tgan talabalar: {students.length} ta</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setIsAddingStudent(!isAddingStudent)}
            className="btn-primary text-sm py-2 px-4 flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">person_add</span>
            Yangi talaba qo'shish
          </button>
        )}
      </div>

      {/* Admin Panel: Add Student Form */}
      {isAdmin && isAddingStudent && (
        <section className="premium-card p-6 border-l-4 border-l-secondary space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-primary flex items-center gap-2">
              <span className="material-symbols-outlined text-xl">person_add</span>
              Yangi talaba ma'lumotlari
            </h3>
            <button
              onClick={() => setIsAddingStudent(false)}
              className="text-xs text-secondary hover:underline"
            >
              Yopish
            </button>
          </div>

          <form onSubmit={handleAddStudent} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Ism</label>
              <input
                type="text"
                className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-sm"
                placeholder="Asadbek"
                value={ism}
                onChange={(e) => setIsm(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Familya</label>
              <input
                type="text"
                className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-sm"
                placeholder="Karimov"
                value={familya}
                onChange={(e) => setFamilya(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Otasining ismi</label>
              <input
                type="text"
                className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-sm"
                placeholder="Karim"
                value={ota}
                onChange={(e) => setOta(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Yosh</label>
              <input
                type="number"
                className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-sm"
                placeholder="20"
                value={yosh}
                onChange={(e) => setYosh(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Guruh</label>
              <div className="flex gap-2 items-center">
                <select
                  className="flex-1 mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-sm"
                  value={guruh}
                  onChange={(e) => setGuruh(e.target.value)}
                  required
                >
                  {groups.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setIsAddingGroup(true)}
                  className="mt-1.5 p-2 bg-secondary/10 text-secondary hover:bg-secondary/25 rounded-xl"
                  title="Yangi guruh"
                >
                  <span className="material-symbols-outlined" style={{ display: 'block' }}>add</span>
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Telefon raqami</label>
              <input
                type="text"
                className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-sm"
                placeholder="+998901234567"
                value={telefon}
                onChange={(e) => setTelefon(e.target.value)}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex gap-4 pt-2">
              <button type="submit" className="btn-primary text-sm py-2 px-5">
                Saqlash
              </button>
              <button
                type="button"
                onClick={() => setIsAddingStudent(false)}
                className="px-5 py-2 border border-outline-variant rounded-xl text-slate-500 hover:bg-slate-50 text-sm font-semibold"
              >
                Bekor qilish
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Add Group Modal */}
      {isAddingGroup && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setIsAddingGroup(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-primary">Yangi guruh qo'shish</h3>
              <button
                onClick={() => setIsAddingGroup(false)}
                className="p-1.5 hover:bg-slate-100 rounded-full"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleAddGroup} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase">Guruh nomi</label>
                <input
                  type="text"
                  className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-sm uppercase"
                  placeholder="CS-22-01"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="w-full btn-primary text-sm py-2.5 justify-center">
                Qo'shish
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Filter and Search Section */}
      <section className="premium-card p-6 space-y-4">
        <h3 className="font-bold text-primary text-lg">Qidiruv va Filtrlar</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Search bar */}
          <div className="relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">
              search
            </span>
            <input
              type="text"
              className="w-full pl-11 pr-4 py-2.5 border border-outline-variant rounded-xl text-sm"
              placeholder="Ism, familya yoki ID qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Group select */}
          <select
            className="w-full px-4 py-2.5 border border-outline-variant rounded-xl text-sm"
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
          >
            <option value="">Barcha guruhlar</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          {/* Course select */}
          <select
            className="w-full px-4 py-2.5 border border-outline-variant rounded-xl text-sm"
            value={selectedKurs}
            onChange={(e) => setSelectedKurs(e.target.value)}
          >
            <option value="">Barcha kurslar</option>
            <option value="1">1-kurs</option>
            <option value="2">2-kurs</option>
            <option value="3">3-kurs</option>
            <option value="4">4-kurs</option>
          </select>
        </div>
      </section>

      {/* Students List Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStudents.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400">
            Foydalanuvchilar topilmadi.
          </div>
        ) : (
          filteredStudents.map((s) => (
            <div key={s.id} className="premium-card p-5 space-y-4 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/5 text-primary flex items-center justify-center font-bold text-lg">
                  {s.ism[0].toUpperCase()}{s.familya[0].toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-primary text-base">
                    {s.ism} {s.familya}
                  </h4>
                  <p className="text-xs text-slate-400">{s.id}</p>
                </div>
              </div>

              <div className="space-y-2 text-xs border-t border-slate-100 pt-3 text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Guruh:</span>
                  <span className="font-semibold text-primary">{s.guruh}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Kurs / Semestr:</span>
                  <span className="font-semibold text-primary">{s.kurs}-kurs / {s.semestr}-semestr</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Telefon:</span>
                  <span className="font-semibold text-primary">{s.telefon || 'Yo‘q'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Email:</span>
                  <span className="font-semibold text-primary max-w-[150px] truncate" title={s.email}>{s.email}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

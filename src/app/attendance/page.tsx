'use client';

import React, { useEffect, useState } from 'react';
import {
  getGroups,
  getStudentsByGroup,
  getAttendance,
  saveAttendance,
  isAdminLoggedIn,
  todayDate,
  init
} from '@/lib/scholarlyApp';

export default function Attendance() {
  const [groups, setGroups] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [attendanceDate, setAttendanceDate] = useState('');
  
  const [students, setStudents] = useState<any[]>([]);
  const [records, setRecords] = useState<Record<string, any>>({});
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    init();
    setIsAdmin(isAdminLoggedIn());
    const gList = getGroups();
    setGroups(gList);
    if (gList.length > 0) {
      setSelectedGroup(gList[0]);
    }
    setAttendanceDate(todayDate());
  }, []);

  const handleLoadGroup = () => {
    if (!selectedGroup) {
      alert('Iltimos, guruhni tanlang!');
      return;
    }

    const groupStudents = getStudentsByGroup(selectedGroup);
    setStudents(groupStudents);

    // Load existing records for this date
    const allAttendance = getAttendance();
    const existingDateRecords = allAttendance[attendanceDate] || {};
    
    // Initialize records for all students in group
    const initialRecords: Record<string, any> = {};
    groupStudents.forEach((s: any) => {
      initialRecords[s.id] = existingDateRecords[s.id] !== undefined ? existingDateRecords[s.id] : true;
    });

    setRecords(initialRecords);
    setHasLoaded(true);
  };

  const handleStatusChange = (studentId: string, status: any) => {
    if (!isAdmin) return; // View only if not admin
    setRecords((prev) => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleMarkAllPresent = () => {
    if (!isAdmin) return;
    const updated = { ...records };
    students.forEach((s) => {
      updated[s.id] = true;
    });
    setRecords(updated);
  };

  const handleSaveAttendance = () => {
    if (!isAdmin) return;
    saveAttendance(attendanceDate, records);
    alert('Davomat muvaffaqiyatli saqlandi!');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-primary">Davomat jurnali</h2>
        <p className="text-xs text-slate-500">Talabalar dars qatnashuvini boshqarish va nazorat qilish</p>
      </div>

      {/* Select Group & Date Section */}
      <section className="premium-card p-6 space-y-4">
        <h3 className="font-bold text-primary text-base">Guruh va sanani tanlang</h3>
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="text-xs font-semibold text-slate-500 uppercase">Guruh</label>
            <select
              className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-sm"
              value={selectedGroup}
              onChange={(e) => {
                setSelectedGroup(e.target.value);
                setHasLoaded(false);
              }}
            >
              <option value="">Guruhni tanlang...</option>
              {groups.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-48">
            <label className="text-xs font-semibold text-slate-500 uppercase">Sana</label>
            <input
              type="date"
              className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-sm"
              value={attendanceDate}
              onChange={(e) => {
                setAttendanceDate(e.target.value);
                setHasLoaded(false);
              }}
            />
          </div>

          <button
            onClick={handleLoadGroup}
            className="w-full sm:w-auto btn-primary py-2.5 px-6 justify-center"
          >
            <span className="material-symbols-outlined">search</span>
            Yuklash
          </button>
        </div>

        {/* Legend */}
        <div className="flex gap-4 flex-wrap pt-2 text-xs border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500"></span>
            Kelgan
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-red-500"></span>
            Kelmagan (sababsiz)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-amber-400"></span>
            Sababli
          </div>
        </div>

        {/* View only notice */}
        {!isAdmin && (
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">visibility</span>
            Siz faqat ko'rish rejimidasiz. Davomat belgilash uchun Admin huquqi zarur.
          </div>
        )}
      </section>

      {/* Attendance Grid list */}
      {hasLoaded && (
        <section className="premium-card p-6 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <h3 className="font-bold text-primary text-lg">
              {selectedGroup} guruhi talabalari ({attendanceDate})
            </h3>
            {isAdmin && (
              <button
                onClick={handleMarkAllPresent}
                className="text-xs text-secondary hover:underline font-semibold flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">done_all</span>
                Hammasini keldi deb belgilash
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {students.length === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center">Bu guruhda talabalar topilmadi.</p>
            ) : (
              students.map((s) => {
                const status = records[s.id];
                return (
                  <div
                    key={s.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/5 text-primary flex items-center justify-center font-bold text-sm">
                        {s.ism[0].toUpperCase()}{s.familya[0].toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-primary text-sm">{s.ism} {s.familya}</h4>
                        <p className="text-[10px] text-slate-400">{s.id}</p>
                      </div>
                    </div>

                    {/* Toggle Buttons */}
                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        onClick={() => handleStatusChange(s.id, true)}
                        disabled={!isAdmin}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                          status === true
                            ? 'bg-emerald-500 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <span className="material-symbols-outlined text-xs">done</span>
                        Kelgan
                      </button>
                      <button
                        onClick={() => handleStatusChange(s.id, false)}
                        disabled={!isAdmin}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                          status === false
                            ? 'bg-red-500 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <span className="material-symbols-outlined text-xs">close</span>
                        Kelmagan
                      </button>
                      <button
                        onClick={() => handleStatusChange(s.id, 'excused')}
                        disabled={!isAdmin}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                          status === 'excused'
                            ? 'bg-amber-400 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <span className="material-symbols-outlined text-xs">event_busy</span>
                        Sababli
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {isAdmin && students.length > 0 && (
            <div className="pt-4 flex justify-end">
              <button
                onClick={handleSaveAttendance}
                className="btn-primary py-2.5 px-6 flex items-center gap-2"
              >
                <span className="material-symbols-outlined">save</span>
                Davomatni saqlash
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

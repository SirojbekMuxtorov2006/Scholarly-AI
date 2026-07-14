'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getStudents, getNews, getAttendanceHistory, init } from '@/lib/scholarlyApp';

export default function Home() {
  const { user } = useAuth();
  const [student, setStudent] = useState<any>(null);
  const [news, setNews] = useState<any[]>([]);
  const [attendanceStats, setAttendanceStats] = useState({ percentage: 100, total: 0, present: 0 });

  useEffect(() => {
    init();
    // Load student data linked to the logged-in email
    const allStudents = getStudents();
    const currentStudent = allStudents.find((s: any) => s.email === user?.email) || allStudents[0];
    setStudent(currentStudent);

    // Load news
    setNews(getNews());

    // Load attendance stats
    if (currentStudent) {
      setAttendanceStats(getAttendanceHistory(currentStudent.id));
    }
  }, [user]);

  if (!student) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
      </div>
    );
  }

  // Attendance dynamic heights for bars
  const attendanceBars = [
    { label: 'H-1', val: 85 },
    { label: 'H-2', val: 92 },
    { label: 'H-3', val: 78 },
    { label: 'H-4', val: 96 },
    { label: 'H-5', val: 90 },
    { label: 'H-6', val: attendanceStats.percentage },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Welcome Hero */}
      <div className="space-y-2">
        <h2 className="text-3xl md:text-4xl font-bold text-primary tracking-tight">
          Salom, {student.ism}!
        </h2>
        <p className="text-slate-500 text-base max-w-xl">
          Sizning o'quv ko'rsatkichlaringiz sun'iy intellekt tomonidan tahlil qilindi. Joriy semestr hisoboti tayyor.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="premium-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">grade</span>
          </div>
          <div>
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">GPA Ko'rsatkich</p>
            <h4 className="text-2xl font-bold text-primary mt-1">{student.gpa || '0.0'}</h4>
          </div>
        </div>

        <div className="premium-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">check_circle</span>
          </div>
          <div>
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Umumiy davomat</p>
            <h4 className="text-2xl font-bold text-primary mt-1">{attendanceStats.percentage}%</h4>
          </div>
        </div>

        <div className="premium-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">group</span>
          </div>
          <div>
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Guruh / Kurs</p>
            <h4 className="text-xl font-bold text-primary mt-1">{student.guruh} / {student.kurs}-kurs</h4>
          </div>
        </div>
      </div>

      {/* Bento Grid section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Attendance dynamic chart */}
        <div className="md:col-span-2 premium-card p-6 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-primary text-lg">Davomat dinamikasi</h3>
              <p className="text-xs text-slate-500">Oxirgi 6 hafta mobaynida</p>
            </div>
            <span className="material-symbols-outlined text-secondary">monitoring</span>
          </div>

          <div className="h-48 flex items-end justify-between gap-4 px-2">
            {attendanceBars.map((bar, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 w-full h-full justify-end">
                <div className="bg-primary/5 w-full rounded-t-lg relative group h-[120px] flex items-end">
                  <div
                    style={{ height: `${bar.val}%` }}
                    className="bg-secondary w-full rounded-t-lg transition-all duration-500 group-hover:bg-primary"
                  ></div>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-white text-[10px] py-1 px-2 rounded whitespace-nowrap shadow-md z-20">
                    {bar.val}%
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-400">{bar.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Profile details */}
        <div className="premium-card p-6 space-y-4">
          <h3 className="font-bold text-primary text-lg">Shaxsiy ma'lumotlar</h3>
          <div className="space-y-3 divide-y divide-slate-100 text-sm">
            <div className="pt-2 flex justify-between">
              <span className="text-slate-400">Ism-familya:</span>
              <span className="font-semibold text-primary">{student.ism} {student.familya}</span>
            </div>
            <div className="pt-2 flex justify-between">
              <span className="text-slate-400">Talaba ID:</span>
              <span className="font-semibold text-primary">{student.id}</span>
            </div>
            <div className="pt-2 flex justify-between">
              <span className="text-slate-400">Fakultet:</span>
              <span className="font-semibold text-primary text-right max-w-[150px] truncate" title={student.fakultet}>{student.fakultet}</span>
            </div>
            <div className="pt-2 flex justify-between">
              <span className="text-slate-400">Yo'nalish:</span>
              <span className="font-semibold text-primary text-right max-w-[150px] truncate" title={student.mutaxassislik}>{student.mutaxassislik}</span>
            </div>
            <div className="pt-2 flex justify-between">
              <span className="text-slate-400">Telefon:</span>
              <span className="font-semibold text-primary">{student.telefon || 'Kiritilmagan'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* News / Notifications feed */}
      <div className="premium-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-primary text-lg">Platforma xabarlari</h3>
          <span className="material-symbols-outlined text-slate-400">notifications</span>
        </div>

        {news.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">Tizimda hozircha xabarlar yo'q.</p>
        ) : (
          <div className="space-y-3">
            {news.map((n: any) => (
              <div key={n.id} className="p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="font-semibold text-primary text-sm">{n.title}</h4>
                  <p className="text-slate-600 text-xs">{n.content}</p>
                  <p className="text-[10px] text-slate-400 pt-1">
                    Muallif: {n.author} • {new Date(n.date).toLocaleDateString('uz-UZ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

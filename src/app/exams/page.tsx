'use client';

import React, { useEffect, useState } from 'react';
import {
  getExamGroups,
  saveExamGroup,
  deleteExamGroup,
  getStudents,
  isAdminLoggedIn,
  init
} from '@/lib/scholarlyApp';

export default function Exams() {
  const [examGroups, setExamGroups] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals / Detail Views
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isEnterScoreOpen, setIsEnterScoreOpen] = useState(false);

  // Form States (New Group)
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupSubjects, setNewGroupSubjects] = useState('');
  const [newGroupDate, setNewGroupDate] = useState('');

  // Form States (Add Student to Group)
  const [studentToAddId, setStudentToAddId] = useState('');

  // Form States (Student Scores)
  const [activeScoreStudentId, setActiveScoreStudentId] = useState('');
  const [scoreSubject, setScoreSubject] = useState('');
  const [studentScoreVal, setStudentScoreVal] = useState('');

  useEffect(() => {
    init();
    setIsAdmin(isAdminLoggedIn());
    setExamGroups(getExamGroups());
    setStudents(getStudents());
  }, []);

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    const subjectsArr = newGroupSubjects
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s !== '');

    const newGroup = {
      id: 'EXG' + String(Date.now()).substring(7),
      name: newGroupName,
      subjects: subjectsArr,
      date: newGroupDate || new Date().toISOString().split('T')[0],
      students: [],
      scores: {}
    };

    saveExamGroup(newGroup);
    const updated = getExamGroups();
    setExamGroups(updated);
    
    // Reset Form
    setNewGroupName('');
    setNewGroupSubjects('');
    setNewGroupDate('');
    setIsCreateModalOpen(false);
  };

  const handleDeleteGroup = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Ushbu imtihon guruhini o‘chirishni xohlaysizmi?')) {
      deleteExamGroup(id);
      setExamGroups(getExamGroups());
      if (selectedGroup && selectedGroup.id === id) {
        setSelectedGroup(null);
      }
    }
  };

  const handleAddStudentToGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroup || !studentToAddId) return;

    const updatedGroup = { ...selectedGroup };
    if (!updatedGroup.students) updatedGroup.students = [];
    if (!updatedGroup.students.includes(studentToAddId)) {
      updatedGroup.students.push(studentToAddId);
      saveExamGroup(updatedGroup);
      
      // Update states
      setExamGroups(getExamGroups());
      setSelectedGroup(updatedGroup);
      setStudentToAddId('');
      setIsAddStudentOpen(false);
    } else {
      alert('Ushbu talaba guruhda allaqachon mavjud!');
    }
  };

  const handleRemoveStudentFromGroup = (studentId: string) => {
    if (!selectedGroup) return;
    if (confirm('Ushbu talabani imtihon guruhidan chiqarib tashlamoqchimisiz?')) {
      const updatedGroup = { ...selectedGroup };
      updatedGroup.students = updatedGroup.students.filter((id: string) => id !== studentId);
      saveExamGroup(updatedGroup);

      // Update states
      setExamGroups(getExamGroups());
      setSelectedGroup(updatedGroup);
    }
  };

  const handleSaveScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroup || !activeScoreStudentId || !scoreSubject || !studentScoreVal) return;

    const updatedGroup = { ...selectedGroup };
    if (!updatedGroup.scores) updatedGroup.scores = {};
    if (!updatedGroup.scores[activeScoreStudentId]) updatedGroup.scores[activeScoreStudentId] = {};
    
    updatedGroup.scores[activeScoreStudentId][scoreSubject] = parseFloat(studentScoreVal);
    saveExamGroup(updatedGroup);

    // Update states
    setExamGroups(getExamGroups());
    setSelectedGroup(updatedGroup);
    setActiveScoreStudentId('');
    setScoreSubject('');
    setStudentScoreVal('');
    setIsEnterScoreOpen(false);
  };

  const filteredGroups = examGroups.filter((g) =>
    g.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-primary">Imtihon guruhlari</h2>
          <p className="text-xs text-slate-500">Mavjud imtihon guruhlari soni: {examGroups.length} ta</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn-primary text-sm py-2 px-4 flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            Yangi guruh yaratish
          </button>
        )}
      </div>

      {/* Access alert */}
      {!isAdmin && (
        <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">visibility</span>
          Siz faqat ko'rish rejimidasiz. Imtihon guruhlarini tahrirlash uchun Admin huquqi talab qilinadi.
        </div>
      )}

      {/* Main Grid: list and details side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Groups List Column */}
        <div className="lg:col-span-1 space-y-4">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">
              search
            </span>
            <input
              type="text"
              className="w-full pl-11 pr-4 py-2.5 border border-outline-variant rounded-xl text-sm"
              placeholder="Guruhlarni qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            {filteredGroups.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">Guruhlar topilmadi.</p>
            ) : (
              filteredGroups.map((group) => {
                const isSelected = selectedGroup && selectedGroup.id === group.id;
                return (
                  <div
                    key={group.id}
                    onClick={() => {
                      setSelectedGroup(group);
                      setIsAddStudentOpen(false);
                      setIsEnterScoreOpen(false);
                    }}
                    className={`p-4 border rounded-2xl cursor-pointer transition-all flex justify-between items-center ${
                      isSelected
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-slate-100 bg-white hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-primary text-sm">{group.name}</h4>
                      <p className="text-[10px] text-slate-400 pt-1">
                        Sana: {group.date} • Fanlar: {group.subjects?.length || 0} ta
                      </p>
                    </div>
                    {isAdmin && (
                      <button
                        onClick={(e) => handleDeleteGroup(group.id, e)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded-full hover:bg-red-50"
                        title="O'chirish"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Group Details Column */}
        <div className="lg:col-span-2">
          {selectedGroup ? (
            <div className="premium-card p-6 space-y-6">
              {/* Group Title and Info */}
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-xl font-bold text-primary">{selectedGroup.name}</h3>
                  <p className="text-xs text-slate-400 pt-1">Imtihon sanasi: {selectedGroup.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Fanlar: {selectedGroup.subjects?.join(', ') || 'Yo‘q'}</p>
                </div>
              </div>

              {/* Subject list */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-primary text-sm">Imtihon topshiruvchi talabalar</h4>
                  {isAdmin && (
                    <button
                      onClick={() => {
                        setIsAddStudentOpen(!isAddStudentOpen);
                        setIsEnterScoreOpen(false);
                      }}
                      className="text-xs text-secondary hover:underline font-semibold flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-sm">person_add</span>
                      Talaba qo'shish
                    </button>
                  )}
                </div>

                {/* Add student box */}
                {isAddStudentOpen && (
                  <form
                    onSubmit={handleAddStudentToGroup}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex gap-2 items-center"
                  >
                    <select
                      className="flex-1 px-3 py-2 border border-outline-variant rounded-lg text-xs"
                      value={studentToAddId}
                      onChange={(e) => setStudentToAddId(e.target.value)}
                      required
                    >
                      <option value="">Talabani tanlang...</option>
                      {students
                        .filter((st) => !selectedGroup.students?.includes(st.id))
                        .map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.ism} {st.familya} ({st.id})
                          </option>
                        ))}
                    </select>
                    <button type="submit" className="btn-primary text-xs py-2 px-4">
                      Qo'shish
                    </button>
                  </form>
                )}

                {/* Enter score modal form */}
                {isEnterScoreOpen && (
                  <form
                    onSubmit={handleSaveScore}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
                  >
                    <h5 className="text-xs font-bold text-primary">Baholash oynasi</h5>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-slate-500 uppercase font-semibold">Fan</label>
                        <select
                          className="w-full mt-1 px-3 py-2 border border-outline-variant rounded-lg text-xs"
                          value={scoreSubject}
                          onChange={(e) => setScoreSubject(e.target.value)}
                          required
                        >
                          <option value="">Fanni tanlang...</option>
                          {selectedGroup.subjects?.map((sub: string) => (
                            <option key={sub} value={sub}>
                              {sub}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 uppercase font-semibold">Ball (0 - 100)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          className="w-full mt-1 px-3 py-2 border border-outline-variant rounded-lg text-xs"
                          placeholder="85"
                          value={studentScoreVal}
                          onChange={(e) => setStudentScoreVal(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsEnterScoreOpen(false)}
                        className="px-3 py-1.5 border border-slate-200 text-slate-500 rounded-lg text-[10px] font-semibold"
                      >
                        Bekor qilish
                      </button>
                      <button type="submit" className="btn-primary text-[10px] py-1.5 px-3">
                        Saqlash
                      </button>
                    </div>
                  </form>
                )}

                {/* Table of students & scores */}
                <div className="overflow-x-auto pt-2">
                  <table className="w-full text-xs text-left text-slate-600 border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50">
                        <th className="py-3 px-3 font-semibold text-primary">Talaba</th>
                        {selectedGroup.subjects?.map((sub: string) => (
                          <th key={sub} className="py-3 px-3 font-semibold text-primary text-center">
                            {sub}
                          </th>
                        ))}
                        {isAdmin && <th className="py-3 px-3 font-semibold text-primary text-right">Amallar</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(!selectedGroup.students || selectedGroup.students.length === 0) ? (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-slate-400">
                            Talabalar qo‘shilmagan.
                          </td>
                        </tr>
                      ) : (
                        selectedGroup.students.map((studentId: string) => {
                          const st = students.find((x) => x.id === studentId);
                          if (!st) return null;
                          return (
                            <tr key={studentId} className="hover:bg-slate-50/50">
                              <td className="py-3 px-3 font-semibold text-primary">
                                {st.ism} {st.familya}
                                <span className="block text-[9px] text-slate-400">{st.id}</span>
                              </td>
                              {selectedGroup.subjects?.map((sub: string) => {
                                const score = selectedGroup.scores?.[studentId]?.[sub];
                                return (
                                  <td key={sub} className="py-3 px-3 text-center">
                                    {score !== undefined ? (
                                      <span className={`px-2 py-0.5 rounded font-semibold ${
                                        score >= 90
                                          ? 'bg-green-100 text-green-800'
                                          : score >= 60
                                          ? 'bg-blue-100 text-blue-800'
                                          : 'bg-red-100 text-red-800'
                                      }`}>
                                        {score}
                                      </span>
                                    ) : (
                                      <span className="text-slate-300">-</span>
                                    )}
                                  </td>
                                );
                              })}
                              {isAdmin && (
                                <td className="py-3 px-3 text-right space-x-1 whitespace-nowrap">
                                  <button
                                    onClick={() => {
                                      setActiveScoreStudentId(studentId);
                                      setIsEnterScoreOpen(true);
                                      setIsAddStudentOpen(false);
                                    }}
                                    className="p-1 bg-secondary/10 text-secondary hover:bg-secondary/20 rounded"
                                    title="Baholash"
                                  >
                                    <span className="material-symbols-outlined text-xs">edit_note</span>
                                  </button>
                                  <button
                                    onClick={() => handleRemoveStudentFromGroup(studentId)}
                                    className="p-1 bg-red-50 text-red-600 hover:bg-red-100 rounded"
                                    title="Guruhdan o'chirish"
                                  >
                                    <span className="material-symbols-outlined text-xs">close</span>
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="premium-card p-12 text-center text-slate-400">
              Batafsil ma'lumotni ko'rish uchun imtihon guruhini tanlang.
            </div>
          )}
        </div>
      </div>

      {/* Create Group Modal */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-primary">Yangi imtihon guruhi yaratish</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-full"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateGroup} className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Guruh nomi</label>
                <input
                  type="text"
                  className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs"
                  placeholder="1-imtihon guruhi"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Fanlar (vergul bilan ajrating)</label>
                <input
                  type="text"
                  className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs"
                  placeholder="Matematika, Fizika, Dasturlash"
                  value={newGroupSubjects}
                  onChange={(e) => setNewGroupSubjects(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Sana</label>
                <input
                  type="date"
                  className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs"
                  value={newGroupDate}
                  onChange={(e) => setNewGroupDate(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="w-full btn-primary text-xs py-2.5 justify-center">
                Yaratish
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

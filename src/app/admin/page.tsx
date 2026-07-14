'use client';

import React, { useEffect, useState } from 'react';
import {
  init,
  isAdminLoggedIn,
  validateAdminCredentials,
  getAdminProfile,
  loginAdmin,
  logoutAdmin,
  getCurrentAdmin,
  getAllAdminProfiles,
  getNews,
  addNews,
  deleteNews,
  getTests,
  saveTest,
  deleteTest
} from '@/lib/scholarlyApp';

interface QuestionInput {
  text: string;
  options: string[];
  correctAnswer: number;
}

export default function AdminPanel() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentAdminProfile, setCurrentAdminProfile] = useState<any>(null);
  
  // Login Form States
  const [loginId, setLoginId] = useState('');
  const [loginIsm, setLoginIsm] = useState('');
  const [loginFamilya, setLoginFamilya] = useState('');
  const [loginError, setLoginError] = useState('');

  // Dashboard Data States
  const [news, setNews] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [allAdmins, setAllAdmins] = useState<any[]>([]);

  // News Creator States
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');

  // Test Creator States
  const [testName, setTestName] = useState('');
  const [questions, setQuestions] = useState<QuestionInput[]>([
    { text: '', options: ['', '', '', ''], correctAnswer: 0 }
  ]);

  useEffect(() => {
    init();
    const logged = isAdminLoggedIn();
    setIsLoggedIn(logged);
    if (logged) {
      loadDashboardData();
    }
  }, []);

  const loadDashboardData = () => {
    const admin = getCurrentAdmin();
    setCurrentAdminProfile(admin);
    setNews(getNews());
    setTests(getTests());
    setAllAdmins(Object.values(getAllAdminProfiles()));
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const id = loginId.trim().toUpperCase();
    const ism = loginIsm.trim();
    const familya = loginFamilya.trim();

    if (!ism || !familya || !id) {
      setLoginError("Ism, familya va ID kiriting");
      return;
    }

    const credCheck = validateAdminCredentials(id);
    if (!credCheck.ok) {
      setLoginError(credCheck.msg || 'Xatolik yuz berdi');
      return;
    }

    const profile = { ism, familya, photo: '' };
    const existing = getAdminProfile(id);
    loginAdmin(id, profile);
    
    if (!existing) {
      addNews({
        type: 'admin_join',
        title: "Yangi admin qo'shildi",
        content: `${ism} ${familya} (${id}) admin panelga qo'shildi.`,
        author: `${ism} ${familya}`,
        authorId: id
      });
    }

    setIsLoggedIn(true);
    loadDashboardData();
  };

  const handleLogout = () => {
    logoutAdmin();
    setIsLoggedIn(false);
    setCurrentAdminProfile(null);
    setLoginId('');
    setLoginIsm('');
    setLoginFamilya('');
  };

  const handleAddNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsContent.trim()) return;

    addNews({
      title: newsTitle,
      content: newsContent,
      author: currentAdminProfile ? `${currentAdminProfile.ism} ${currentAdminProfile.familya}` : 'Admin',
    });

    setNews(getNews());
    setNewsTitle('');
    setNewsContent('');
    alert('Yangilik qo‘shildi!');
  };

  const handleDeleteNews = (id: string) => {
    if (confirm('Ushbu xabarni o‘chirishni xohlaysizmi?')) {
      deleteNews(id);
      setNews(getNews());
    }
  };

  // Test creator helper functions
  const handleAddQuestionField = () => {
    setQuestions([...questions, { text: '', options: ['', '', '', ''], correctAnswer: 0 }]);
  };

  const handleRemoveQuestionField = (idx: number) => {
    if (questions.length === 1) return;
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const handleQuestionTextChange = (idx: number, text: string) => {
    const updated = [...questions];
    updated[idx].text = text;
    setQuestions(updated);
  };

  const handleOptionChange = (qIdx: number, optIdx: number, val: string) => {
    const updated = [...questions];
    updated[qIdx].options[optIdx] = val;
    setQuestions(updated);
  };

  const handleCorrectAnswerChange = (qIdx: number, optIdx: number) => {
    const updated = [...questions];
    updated[qIdx].correctAnswer = optIdx;
    setQuestions(updated);
  };

  const handleSaveTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName.trim()) {
      alert('Test nomini kiriting!');
      return;
    }

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text.trim()) {
        alert(`${i + 1}-savol matnini kiriting!`);
        return;
      }
      for (let j = 0; j < q.options.length; j++) {
        if (!q.options[j].trim()) {
          alert(`${i + 1}-savolning ${String.fromCharCode(65 + j)} variantini to‘ldiring!`);
          return;
        }
      }
    }

    const testObject = {
      id: 'T' + String(Date.now()).substring(7),
      name: testName,
      questions: questions.map((q) => ({
        text: q.text,
        options: q.options,
        correctAnswer: q.correctAnswer
      }))
    };

    saveTest(testObject);
    setTests(getTests());

    // Reset Form
    setTestName('');
    setQuestions([{ text: '', options: ['', '', '', ''], correctAnswer: 0 }]);
    alert('Test muvaffaqiyatli saqlandi!');
  };

  const handleDeleteTest = (id: string) => {
    if (confirm('Ushbu testni butunlay o‘chirishni xohlaysizmi?')) {
      deleteTest(id);
      setTests(getTests());
    }
  };



  // 1. Login view
  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto py-12">
        <div className="premium-card p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center mx-auto shadow-md">
              <span className="material-symbols-outlined text-2xl font-fill">shield</span>
            </div>
            <h3 className="text-xl font-bold text-primary">Admin panelga kirish</h3>
            <p className="text-xs text-slate-500">Ism, familya va Admin IDingizni yozing</p>
          </div>

          {loginError && (
            <div className="p-3 bg-red-50 text-red-600 text-xs rounded-xl flex items-center gap-2 border border-red-200">
              <span className="material-symbols-outlined text-sm">error</span>
              {loginError}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
            <div>
              <label className="text-[10px] font-semibold text-slate-500 uppercase">Ism</label>
              <input
                type="text"
                className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs"
                placeholder="Ali"
                value={loginIsm}
                onChange={(e) => setLoginIsm(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-500 uppercase">Familya</label>
              <input
                type="text"
                className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs"
                placeholder="Valiyev"
                value={loginFamilya}
                onChange={(e) => setLoginFamilya(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-500 uppercase">Admin ID</label>
              <input
                type="text"
                className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs uppercase"
                placeholder="ADM001"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="w-full btn-primary py-2.5 justify-center text-xs">
              Kirish
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 3. Admin Dashboard view
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Welcome Header */}
      <div className="p-5 premium-card flex items-center gap-4">
        {currentAdminProfile?.photo ? (
          <img
            className="w-14 h-14 rounded-full object-cover border border-outline-variant"
            src={currentAdminProfile.photo}
            alt="Admin Avatar"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">
            A
          </div>
        )}
        <div>
          <h2 className="text-xl font-bold text-primary">
            {currentAdminProfile ? `${currentAdminProfile.ism} ${currentAdminProfile.familya}` : 'Admin'}
          </h2>
          <p className="text-xs text-slate-500">Tizim administratori ID: {loginId}</p>
        </div>
        <button
          onClick={handleLogout}
          className="ml-auto flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-500 border border-red-200 hover:bg-red-50 rounded-xl transition-all"
        >
          <span className="material-symbols-outlined text-sm">logout</span>
          Panelni yopish
        </button>
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Create News & Admins list */}
        <div className="lg:col-span-1 space-y-6">
          {/* Create News */}
          <div className="premium-card p-5 space-y-4">
            <h3 className="font-bold text-primary text-base">E'lon qo'shish</h3>
            <form onSubmit={handleAddNews} className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Mavzu</label>
                <input
                  type="text"
                  className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs"
                  placeholder="Yangi o'quv yili boshlanishi"
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Xabar matni</label>
                <textarea
                  rows={3}
                  className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs"
                  placeholder="E'lon tafsilotlarini yozing..."
                  value={newsContent}
                  onChange={(e) => setNewsContent(e.target.value)}
                  required
                ></textarea>
              </div>
              <button type="submit" className="w-full btn-primary py-2 justify-center text-xs">
                E'lon qilish
              </button>
            </form>
          </div>

          {/* Admins List */}
          <div className="premium-card p-5 space-y-3">
            <h3 className="font-bold text-primary text-base">Faol Adminlar</h3>
            <div className="space-y-2">
              {allAdmins.map((adm) => (
                <div key={adm.adminId} className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-xl text-xs">
                  {adm.photo ? (
                    <img className="w-8 h-8 rounded-full object-cover bg-slate-200" src={adm.photo} alt="" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                      {adm.ism[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-primary">{adm.ism} {adm.familya}</p>
                    <p className="text-[10px] text-slate-400">{adm.adminId}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Create Tests & Manage Tests */}
        <div className="lg:col-span-2 space-y-6">
          {/* Create Test form */}
          <div className="premium-card p-6 space-y-4">
            <h3 className="font-bold text-primary text-lg">Yangi test yaratish</h3>
            <form onSubmit={handleSaveTest} className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Test mavzusi (Nomi)</label>
                <input
                  type="text"
                  className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs"
                  placeholder="Dasturlash asoslari - 1-oraliq nazorat"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  required
                />
              </div>

              {/* Questions mapping */}
              <div className="space-y-4 border-t border-slate-100 pt-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-primary text-sm">Savollar ro'yxati</h4>
                  <button
                    type="button"
                    onClick={handleAddQuestionField}
                    className="text-xs text-secondary hover:underline font-semibold flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">add</span>
                    Savol qo'shish
                  </button>
                </div>

                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                  {questions.map((q, qIdx) => (
                    <div key={qIdx} className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-3 relative">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-primary">{qIdx + 1}-savol</span>
                        {questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveQuestionField(qIdx)}
                            className="text-red-500 hover:bg-red-50 p-1 rounded-full"
                          >
                            <span className="material-symbols-outlined text-sm">delete</span>
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-outline-variant rounded-lg text-xs"
                        placeholder="Savol matni..."
                        value={q.text}
                        onChange={(e) => handleQuestionTextChange(qIdx, e.target.value)}
                        required
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`q_${qIdx}`}
                              checked={q.correctAnswer === optIdx}
                              onChange={() => handleCorrectAnswerChange(qIdx, optIdx)}
                              className="text-secondary focus:ring-secondary border-slate-300 w-3.5 h-3.5"
                            />
                            <span className="text-[10px] text-slate-400 font-bold w-4">
                              {String.fromCharCode(65 + optIdx)})
                            </span>
                            <input
                              type="text"
                              className="flex-1 px-2.5 py-1.5 border border-outline-variant rounded-lg text-[11px]"
                              placeholder={`${String.fromCharCode(65 + optIdx)} variant`}
                              value={opt}
                              onChange={(e) => handleOptionChange(qIdx, optIdx, e.target.value)}
                              required
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" className="btn-primary py-2.5 px-6">
                  Testni saqlash
                </button>
              </div>
            </form>
          </div>

          {/* Active Tests List */}
          <div className="premium-card p-6 space-y-4">
            <h3 className="font-bold text-primary text-base">Faol testlar boshqaruvi</h3>
            <div className="divide-y divide-slate-100">
              {tests.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">Platformada faol testlar yo'q.</p>
              ) : (
                tests.map((test) => (
                  <div key={test.id} className="py-3 flex justify-between items-center gap-4 text-xs">
                    <div>
                      <h4 className="font-bold text-primary">{test.name}</h4>
                      <p className="text-[10px] text-slate-400 pt-0.5">
                        Test ID: {test.id} • Savollar soni: {test.questions?.length || 0} ta
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteTest(test.id)}
                      className="p-1.5 text-slate-400 hover:text-red-500 rounded-full hover:bg-red-50"
                      title="O'chirish"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  getTests,
  findStudentByNameFamilyaId,
  getStudents,
  saveTestResult,
  getStudentTestResults,
  init
} from '@/lib/scholarlyApp';

export default function TestSystem() {
  const { user } = useAuth();
  const [student, setStudent] = useState<any>(null);
  const [studentIdInput, setStudentIdInput] = useState('');
  const [studentIsm, setStudentIsm] = useState('');
  const [studentFamilya, setStudentFamilya] = useState('');
  
  const [tests, setTests] = useState<any[]>([]);
  const [activeTest, setActiveTest] = useState<any>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]); // User's choices (correct is tracked by index)
  
  const [timeLeft, setTimeLeft] = useState(15);
  const [isTestRunning, setIsTestRunning] = useState(false);
  const [testFinished, setTestFinished] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [pastResults, setPastResults] = useState<any[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    init();
    setTests(getTests());

    // Attempt auto-login if Firebase email matches a student email
    const allStudents = getStudents();
    const matched = allStudents.find((s: any) => s.email === user?.email);
    if (matched) {
      setStudent(matched);
      setPastResults(getStudentTestResults(matched.id));
    }
  }, [user]);

  // Timer hook
  useEffect(() => {
    if (isTestRunning && !testFinished) {
      // Clear previous interval if any
      if (timerRef.current) clearInterval(timerRef.current);

      setTimeLeft(15);

      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleNextQuestion(null); // time out, count as unanswered
            return 15;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTestRunning, currentQuestionIdx]);

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = studentIdInput.trim().toUpperCase();
    const ism = studentIsm.trim();
    const familya = studentFamilya.trim();

    if (!cleanId || !ism || !familya) return;

    const record = findStudentByNameFamilyaId(ism, familya, cleanId);
    if (record) {
      setStudent(record);
      setPastResults(getStudentTestResults(record.id));
    } else {
      alert('Talaba topilmadi! Iltimos ism, familya va maxsus ID to‘g‘riligini tekshiring. (Mavjudlari: STU002, STU003 va h.k.)');
    }
  };

  const handleStartTest = (test: any) => {
    if (test.questions?.length === 0) {
      alert('Ushbu testda hali savollar yo‘q!');
      return;
    }
    setActiveTest(test);
    setCurrentQuestionIdx(0);
    setAnswers([]);
    setSelectedOption(null);
    setTestFinished(false);
    setIsTestRunning(true);
  };

  const handleNextQuestion = (chosenOptIdx: number | null) => {
    // Record choice (or -1 if time expired)
    const finalChoice = chosenOptIdx !== null ? chosenOptIdx : -1;
    const newAnswers = [...answers, finalChoice];
    setAnswers(newAnswers);
    setSelectedOption(null);

    if (currentQuestionIdx + 1 < activeTest.questions.length) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      // Test ended!
      setIsTestRunning(false);
      if (timerRef.current) clearInterval(timerRef.current);
      calculateResults(newAnswers);
    }
  };

  const calculateResults = (finalAnswers: number[]) => {
    const questions = activeTest.questions;
    let correctCount = 0;

    questions.forEach((q: any, idx: number) => {
      if (finalAnswers[idx] === q.correctAnswer) {
        correctCount++;
      }
    });

    const percent = Math.round((correctCount / questions.length) * 100);
    const resultRecord = {
      testId: activeTest.id,
      testName: activeTest.name,
      studentId: student.id,
      studentName: `${student.ism} ${student.familya}`,
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      percentage: percent,
      passed: percent >= 60 // 60% is passing threshold
    };

    saveTestResult(resultRecord);
    setTestResult(resultRecord);
    setTestFinished(true);
    setPastResults(getStudentTestResults(student.id));
  };

  const handleExitTest = () => {
    setActiveTest(null);
    setTestFinished(false);
    setTestResult(null);
    setIsTestRunning(false);
  };

  if (!student) {
    return (
      <div className="max-w-md mx-auto py-12">
        <div className="premium-card p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center mx-auto shadow-md">
              <span className="material-symbols-outlined text-2xl">person</span>
            </div>
            <h3 className="text-xl font-bold text-primary">Talaba sifatida kirish</h3>
            <p className="text-xs text-slate-500">Test tizimiga kirish uchun ma'lumotlaringizni to'ldiring</p>
          </div>

          <form onSubmit={handleStudentLogin} className="space-y-4 text-xs">
            <div>
              <label className="text-[10px] font-semibold text-slate-500 uppercase">Ism</label>
              <input
                type="text"
                className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs"
                placeholder="Asadbek"
                value={studentIsm}
                onChange={(e) => setStudentIsm(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-500 uppercase">Familya</label>
              <input
                type="text"
                className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs"
                placeholder="Karimov"
                value={studentFamilya}
                onChange={(e) => setStudentFamilya(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-500 uppercase">Talaba ID</label>
              <input
                type="text"
                className="w-full mt-1.5 px-4 py-2.5 border border-outline-variant rounded-xl text-xs uppercase"
                placeholder="STU002"
                value={studentIdInput}
                onChange={(e) => setStudentIdInput(e.target.value)}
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Test Play Interface */}
      {isTestRunning && activeTest ? (
        <div className="max-w-2xl mx-auto premium-card p-6 md:p-8 space-y-6">
          {/* Toolbar */}
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <button
              onClick={() => {
                if (confirm('Testni to‘xtatib, chiqmoqchimisiz? Natija saqlanmaydi.')) {
                  handleExitTest();
                }
              }}
              className="text-xs font-semibold text-slate-500 hover:text-red-600 flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              Chiqish
            </button>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-500">
                Savol: {currentQuestionIdx + 1} / {activeTest.questions.length}
              </span>
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-bold font-mono ${
                timeLeft <= 5 ? 'bg-red-50 border-red-200 text-red-600 animate-pulse' : 'bg-slate-50 border-slate-200 text-primary'
              }`}>
                <span className="material-symbols-outlined text-sm">timer</span>
                {timeLeft}s
              </div>
            </div>
          </div>

          {/* Question Text */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-primary">
              {activeTest.questions[currentQuestionIdx].text}
            </h3>

            {/* Answer Options */}
            <div className="space-y-2.5">
              {activeTest.questions[currentQuestionIdx].options.map((opt: string, idx: number) => {
                const isSelected = selectedOption === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedOption(idx)}
                    className={`w-full text-left p-3.5 border rounded-xl text-sm font-medium transition-all ${
                      isSelected
                        ? 'border-secondary bg-secondary/5 text-secondary'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:translate-x-1'
                    }`}
                  >
                    <span className="inline-block w-6 font-bold text-slate-400">
                      {String.fromCharCode(65 + idx)})
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action button */}
          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button
              onClick={() => handleNextQuestion(selectedOption)}
              className="btn-primary text-xs py-2 px-6"
            >
              Keyingisi
              <span className="material-symbols-outlined text-xs">arrow_forward</span>
            </button>
          </div>
        </div>
      ) : testFinished && testResult ? (
        /* Test Scorecard */
        <div className="max-w-md mx-auto premium-card p-8 space-y-6 text-center">
          <div className="space-y-2">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto shadow-md text-white ${
              testResult.passed ? 'bg-emerald-500' : 'bg-red-500'
            }`}>
              <span className="material-symbols-outlined text-3xl">
                {testResult.passed ? 'check_circle' : 'cancel'}
              </span>
            </div>
            <h3 className="text-2xl font-bold text-primary">Natija tayyor</h3>
            <p className="text-sm text-slate-500">{testResult.testName}</p>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400 font-medium">Jami savollar:</span>
              <span className="font-bold text-primary">{testResult.totalQuestions} ta</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-medium">To'g'ri javoblar:</span>
              <span className="font-bold text-emerald-600">{testResult.correctAnswers} ta</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-medium">Foiz (Ball):</span>
              <span className="font-bold text-primary">{testResult.percentage}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-medium">Holati:</span>
              <span className={`font-bold ${testResult.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                {testResult.passed ? "O'tdi" : "Yiqildi (Kamida 60%)"}
              </span>
            </div>
          </div>

          <button onClick={handleExitTest} className="w-full btn-primary py-2.5 justify-center text-sm">
            Tizimga qaytish
          </button>
        </div>
      ) : (
        /* Tests list overview */
        <div className="space-y-6">
          <div className="flex justify-between items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-primary">Testlar bo'limi</h2>
              <p className="text-xs text-slate-500">
                Talaba: {student.ism} {student.familya} ({student.id})
              </p>
            </div>
            <button
              onClick={() => setStudent(null)}
              className="text-xs text-red-500 font-semibold hover:underline flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              ID Chiqish
            </button>
          </div>

          {/* List of tests to take */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.length === 0 ? (
              <div className="col-span-full premium-card p-12 text-center text-slate-400">
                Hozircha faol testlar yo'q. Admin tomonidan test yaratilishi kutilmoqda.
              </div>
            ) : (
              tests.map((test) => {
                const result = pastResults.find((r) => r.testId === test.id);
                return (
                  <div key={test.id} className="premium-card p-5 space-y-4 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-primary text-base">{test.name}</h4>
                      <p className="text-xs text-slate-400 pt-1">
                        Savollar soni: {test.questions?.length || 0} ta
                      </p>
                    </div>

                    <div className="pt-2">
                      {result ? (
                        <div className="flex items-center justify-between text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-slate-400">Natija:</span>
                          <span className={`font-bold ${result.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                            {result.percentage}% ({result.passed ? "O'tdi" : 'Muvaffaqiyatsiz'})
                          </span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleStartTest(test)}
                          className="w-full btn-primary py-2 justify-center text-xs"
                        >
                          <span className="material-symbols-outlined text-sm">play_arrow</span>
                          Testni boshlash
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Past Results Table */}
          {pastResults.length > 0 && (
            <div className="premium-card p-6 space-y-4">
              <h3 className="font-bold text-primary text-base">O'tgan testlar natijalari</h3>
              <div className="overflow-x-auto text-xs text-slate-600">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50">
                      <th className="py-2.5 px-3 font-semibold text-primary">Test nomi</th>
                      <th className="py-2.5 px-3 font-semibold text-primary text-center">To'g'ri javoblar</th>
                      <th className="py-2.5 px-3 font-semibold text-primary text-center">Natija foizi</th>
                      <th className="py-2.5 px-3 font-semibold text-primary text-right">Holati</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pastResults.map((r, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="py-3 px-3 font-medium text-primary">{r.testName}</td>
                        <td className="py-3 px-3 text-center">
                          {r.correctAnswers} / {r.totalQuestions}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-primary">{r.percentage}%</td>
                        <td className="py-3 px-3 text-right">
                          <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                            r.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {r.passed ? "O'tgan" : "Yiqilgan"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

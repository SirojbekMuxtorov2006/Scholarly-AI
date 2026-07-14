'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import './signin.css';

export default function SignIn() {
  const { user, loading, loginWithEmail, signupWithEmail, loginWithGoogle } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If user is already authenticated, redirect to home page
  useEffect(() => {
    if (!loading && user) {
      router.push('/');
    }
  }, [user, loading, router]);

  const handleTabChange = (tab: 'login' | 'signup') => {
    setActiveTab(tab);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      if (activeTab === 'login') {
        await loginWithEmail(email, password);
        setSuccess('Tizimga muvaffaqiyatli kirildi!');
        router.push('/');
      } else {
        if (!name.trim()) {
          throw new Error('Iltimos, ismingizni kiriting');
        }
        await signupWithEmail(email, password, name);
        setSuccess('Roʻyxatdan muvaffaqiyatli oʻtildi!');
        router.push('/');
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = 'Xatolik yuz berdi. Iltimos, qaytadan urinib koʻring.';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        errMsg = 'Email yoki parol notoʻgʻri.';
      } else if (err.code === 'auth/email-already-in-use') {
        errMsg = 'Ushbu email manzili allaqachon roʻyxatdan oʻtgan.';
      } else if (err.code === 'auth/invalid-email') {
        errMsg = 'Email manzili notoʻgʻri formatda.';
      } else if (err.code === 'auth/weak-password') {
        errMsg = 'Parol juda kuchsiz (kamida 6 ta belgi boʻlishi kerak).';
      } else if (err.message) {
        errMsg = err.message;
      }
      setError(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      await loginWithGoogle();
      setSuccess('Google orqali muvaffaqiyatli kirildi!');
      router.push('/');
    } catch (err: any) {
      console.error(err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError('Google orqali kirishda xatolik yuz berdi.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="auth-container">
        <div className="spinner" style={{ borderTopColor: '#001e40', width: 40, height: 40 }} />
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="mesh-bg"></div>

      <div className="auth-wrapper">
        {/* Logo Section */}
        <div className="logo-section">
          <div className="logo-icon">
            <span className="material-symbols-outlined">monitoring</span>
          </div>
          <h1 className="logo-title">Scholarly AI</h1>
          <p className="logo-subtitle">Akademik Tahlil va Boshqaruv Platformasi</p>
        </div>

        {/* Auth Card */}
        <div className="auth-card">
          {/* Tabs */}
          <div className="tabs-container">
            <button
              onClick={() => handleTabChange('login')}
              className={`tab-btn ${activeTab === 'login' ? 'active' : ''}`}
            >
              Kirish
            </button>
            <button
              onClick={() => handleTabChange('signup')}
              className={`tab-btn ${activeTab === 'signup' ? 'active' : ''}`}
            >
              Roʻyxatdan oʻtish
            </button>
          </div>

          {/* Feedback Alerts */}
          {error && (
            <div className="alert-error">
              <span className="material-symbols-outlined">error</span>
              {error}
            </div>
          )}
          {success && (
            <div className="alert-success">
              <span className="material-symbols-outlined">check_circle</span>
              {success}
            </div>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit}>
            {activeTab === 'signup' && (
              <div className="form-group">
                <label className="form-label">Toʻliq ismingiz</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Asadbek Karimov"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email manzili</label>
              <input
                type="email"
                className="form-input"
                placeholder="user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Parol</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? (
                <div className="spinner" />
              ) : (
                <>
                  <span className="material-symbols-outlined">
                    {activeTab === 'login' ? 'login' : 'person_add'}
                  </span>
                  {activeTab === 'login' ? 'Tizimga kirish' : 'Roʻyxatdan oʻtish'}
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="divider">Yoki</div>

          {/* Google Button */}
          <div className="oauth-container">
            <button onClick={handleGoogleSignIn} className="google-btn" disabled={isSubmitting}>
              <svg className="google-icon" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.62 0 3.08.56 4.22 1.64l3.15-3.15C17.45 1.68 14.96 1 12 1 7.36 1 3.4 3.65 1.49 7.54l3.79 2.94C6.22 7.02 8.89 5.04 12 5.04z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.46h6.44c-.28 1.47-1.11 2.72-2.35 3.56l3.65 2.83c2.14-1.97 3.75-4.88 3.75-8.5z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.71c-.24-.71-.38-1.47-.38-2.25s.14-1.54.38-2.25L1.49 7.27C.54 9.17 0 11.28 0 13.5s.54 4.33 1.49 6.23l3.79-3.02z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.65-2.83c-1.01.68-2.31 1.08-4.31 1.08-3.11 0-5.78-1.98-6.72-4.94l-3.79 3.02C3.4 20.35 7.36 23 12 23z"
                />
              </svg>
              Google orqali kirish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { init, isAdminLoggedIn, logoutAdmin } from '@/lib/scholarlyApp';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Initialize ScholarlyApp on mount
  useEffect(() => {
    init();
    setIsAdmin(isAdminLoggedIn());
  }, [pathname]);

  // Check authentication redirect
  useEffect(() => {
    if (!loading && !user && pathname !== '/auth/signin') {
      router.push('/auth/signin');
    }
  }, [user, loading, pathname, router]);

  const handleLogout = async () => {
    try {
      await logout();
      logoutAdmin();
      router.push('/auth/signin');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  // If not logged in and on signin page, render without shell
  if (!user || pathname === '/auth/signin') {
    return <>{children}</>;
  }

  const nameInitials = user.displayName
    ? user.displayName.split(' ').map((n) => n[0]).join('').toUpperCase()
    : user.email
    ? user.email[0].toUpperCase()
    : 'U';

  const menuItems = [
    { name: 'Asosiy panel', path: '/', icon: 'dashboard' },
    { name: 'Talabalar', path: '/students', icon: 'groups' },
    { name: 'Davomat', path: '/attendance', icon: 'calendar_today' },
    { name: 'Imtihonlar', path: '/exams', icon: 'assignment' },
    { name: 'Test topshirish', path: '/test', icon: 'edit_document' },
    { name: 'AI Chatbot', path: '/aichat', icon: 'forum' },
    { name: 'Admin panel', path: '/admin', icon: 'admin_panel_settings' },
  ];

  return (
    <div className="min-h-screen bg-surface flex flex-col font-sans">
      <div className="mesh-bg"></div>

      {/* Top Header */}
      <header className="glass-header sticky top-0 z-40 border-b border-outline-variant/40 w-full">
        <div className="flex items-center justify-between px-6 h-16 w-full max-w-container-max mx-auto">
          {/* Logo / Hamburger */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-primary hover:bg-surface-container-low rounded-xl"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
              <span className="material-symbols-outlined text-white text-2xl font-fill">monitoring</span>
            </div>
            <h1 className="text-xl font-bold text-primary tracking-tight">Scholarly AI</h1>
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              {isAdmin && (
                <span className="bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full font-semibold border border-primary/20">
                  Admin
                </span>
              )}
              {user.photoURL ? (
                <img className="w-8 h-8 rounded-full object-cover border border-outline-variant" src={user.photoURL} alt="Avatar" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold border border-outline-variant">
                  {nameInitials}
                </div>
              )}
              <span className="hidden sm:block text-sm font-semibold text-primary">{user.displayName || user.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-xl transition-all"
              title="Chiqish"
            >
              <span className="material-symbols-outlined">logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex max-w-container-max w-full mx-auto relative">
        {/* Sidebar Desktop */}
        <aside className="hidden md:block w-64 p-6 border-r border-outline-variant/40 bg-surface/50 backdrop-blur-md sticky top-16 h-[calc(100vh-64px)] overflow-y-auto">
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-primary text-white shadow-md shadow-primary/10'
                      : 'text-slate-600 hover:bg-surface-container-low hover:text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined">{item.icon}</span>
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Sidebar Mobile Drawer */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <aside
              className="w-64 bg-white h-full p-6 shadow-2xl flex flex-col gap-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-primary">Navigatsiya</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-lg"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <nav className="space-y-1 flex-1">
                {menuItems.map((item) => {
                  const isActive = pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                        isActive
                          ? 'bg-primary text-white shadow-md shadow-primary/10'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined">{item.icon}</span>
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Page Content Panel */}
        <main className="flex-1 p-6 md:p-8 overflow-x-hidden min-h-[calc(100vh-64px)] relative z-10">
          {children}
        </main>
      </div>
    </div>
  );
}

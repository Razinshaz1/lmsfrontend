'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BookOpen, LogOut, User } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';
import { useAuthStore } from '@/store/authStore';
import { useSidebarStore } from '@/store/sidebarStore';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, clearSession } = useAuthStore();
  const resetSidebar = useSidebarStore((s) => s.reset);

  async function handleLogout() {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Clear client session regardless of network/cookie state
    } finally {
      clearSession();
      resetSidebar();
      router.push('/');
    }
  }

  const isSubjectsActive = pathname === '/' || pathname.startsWith('/subjects');
  const isProfileActive = pathname === '/profile';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3ECEA] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#112220] transition-opacity hover:opacity-90"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D5249] text-white shadow-sm">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="font-serif text-lg font-bold tracking-[-0.02em] text-[#112220]">
              CourseFlow
            </span>
          </Link>

          <nav className="hidden items-center gap-1.5 sm:flex">
            <Link
              href="/"
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                isSubjectsActive
                  ? 'bg-[#D5EFEA] text-[#0D5249]'
                  : 'text-[#566B67] hover:bg-[#EDF5F3] hover:text-[#112220]'
              }`}
            >
              Subjects
            </Link>
            {isAuthenticated && (
              <Link
                href="/profile"
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  isProfileActive
                    ? 'bg-[#D5EFEA] text-[#0D5249]'
                    : 'text-[#566B67] hover:bg-[#EDF5F3] hover:text-[#112220]'
                }`}
              >
                My Progress
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {isAuthenticated && user ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-full border border-[#E3ECEA] bg-[#F6F9F8] px-3 py-1.5 text-sm font-medium text-[#112220] transition-colors hover:border-[#0D5249]/30 hover:bg-[#EDF5F3]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#D5EFEA] text-[#0D5249]">
                  <User className="h-3 w-3" />
                </span>
                <span className="max-w-[130px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-[#566B67] transition-colors hover:bg-[#EDF5F3] hover:text-[#112220]"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="rounded-full px-3.5 py-2 text-sm font-medium text-[#566B67] transition-colors hover:bg-[#EDF5F3] hover:text-[#112220]"
              >
                Sign in
              </Link>
              <Link
                href="/auth/register"
                className="rounded-full bg-[#0D5249] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#093E37]"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Menu } from 'lucide-react';
import { SubjectSidebar } from '@/components/SubjectSidebar';
import { apiClient, getApiErrorMessage } from '@/lib/apiClient';
import { SubjectProgress, SubjectTree } from '@/lib/types';
import { useAuthStore } from '@/store/authStore';
import { useSidebarStore } from '@/store/sidebarStore';

export default function SubjectLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const subjectId = Number(params.subjectId);
  const activeVideoId = params.videoId ? Number(params.videoId) : null;

  const { isAuthenticated, isInitialized } = useAuthStore();
  const { setTree, setSubjectProgress, setLoading, setError, toggleMobileOpen, tree } =
    useSidebarStore();

  useEffect(() => {
    if (!Number.isInteger(subjectId) || subjectId <= 0) return;
    if (!isInitialized) return;

    if (!isAuthenticated) {
      setTree(null);
      setSubjectProgress(null);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadSidebarData() {
      setLoading(true);
      setError(null);
      try {
        const [treeRes, progressRes] = await Promise.all([
          apiClient.get<SubjectTree>(`/subjects/${subjectId}/tree`),
          apiClient.get<SubjectProgress>(`/progress/subjects/${subjectId}`),
        ]);
        if (!cancelled) {
          setTree(treeRes.data);
          setSubjectProgress(progressRes.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, 'Failed to load curriculum.'));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadSidebarData();
    return () => {
      cancelled = true;
    };
  }, [subjectId, isAuthenticated, isInitialized, setTree, setSubjectProgress, setLoading, setError]);

  if (!isAuthenticated && isInitialized) {
    return <div className="min-h-[calc(100vh-3.5rem)]">{children}</div>;
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      <SubjectSidebar subjectId={subjectId} activeVideoId={activeVideoId} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile sidebar trigger bar */}
        <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-2.5 lg:hidden">
          <button
            type="button"
            onClick={toggleMobileOpen}
            className="inline-flex items-center gap-2 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <Menu className="h-4 w-4" />
            <span>Curriculum</span>
          </button>
          <span className="truncate pl-3 text-xs font-medium text-zinc-500">
            {tree?.title ?? ''}
          </span>
        </div>

        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Save,
} from 'lucide-react';
import { VideoPlayer } from '@/components/VideoPlayer';
import { apiClient, getApiErrorMessage } from '@/lib/apiClient';
import { formatDuration } from '@/lib/format';
import { SubjectProgress, SubjectTree, VideoDetail } from '@/lib/types';
import { useAuthStore } from '@/store/authStore';
import { useSidebarStore } from '@/store/sidebarStore';
import { useVideoStore } from '@/store/videoStore';

export default function VideoLearningPage() {
  const params = useParams();
  const router = useRouter();
  const subjectId = Number(params.subjectId);
  const videoId = Number(params.videoId);

  const { isAuthenticated, isInitialized } = useAuthStore();
  const {
    currentVideo,
    isSavingProgress,
    lastSavedAt,
    setCurrentVideo,
    setCurrentTimeSeconds,
    setIsPlaying,
    setIsSavingProgress,
    setLastSavedAt,
    markCurrentCompleted,
  } = useVideoStore();
  const { markVideoCompleted, setTree, setSubjectProgress } = useSidebarStore();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);

  useEffect(() => {
    if (!isInitialized) return;

    if (!isAuthenticated) {
      router.replace(`/auth/login?next=${encodeURIComponent(`/subjects/${subjectId}/video/${videoId}`)}`);
      return;
    }

    if (!Number.isInteger(videoId) || videoId <= 0) {
      setError('Invalid video ID.');
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function loadVideo() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await apiClient.get<VideoDetail>(`/videos/${videoId}`);
        if (!cancelled) {
          setCurrentVideo(res.data);
          setLastSavedAt(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, 'Unable to load lesson.'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadVideo();
    return () => {
      cancelled = true;
    };
  }, [subjectId, videoId, isAuthenticated, isInitialized, router, setCurrentVideo, setLastSavedAt]);

  const syncSidebarFromServer = useCallback(async () => {
    try {
      const [treeRes, progressRes] = await Promise.all([
        apiClient.get<SubjectTree>(`/subjects/${subjectId}/tree`),
        apiClient.get<SubjectProgress>(`/progress/subjects/${subjectId}`),
      ]);
      setTree(treeRes.data);
      setSubjectProgress(progressRes.data);
    } catch {
      // Optimistic sidebar update already applied
    }
  }, [subjectId, setTree, setSubjectProgress]);

  const saveProgress = useCallback(
    async (positionSeconds: number, isCompleted = false) => {
      setIsSavingProgress(true);
      try {
        await apiClient.post(`/progress/videos/${videoId}`, {
          last_position_seconds: Math.max(0, Math.floor(positionSeconds)),
          is_completed: isCompleted,
        });
        setLastSavedAt(Date.now());
      } catch {
        // Silent failure during periodic autosave; next tick retries
      } finally {
        setIsSavingProgress(false);
      }
    },
    [videoId, setIsSavingProgress, setLastSavedAt]
  );

  const handleVideoCompleted = useCallback(
    async (positionSeconds: number, autoAdvance: boolean) => {
      setIsCompleting(true);
      try {
        await saveProgress(positionSeconds, true);
        markCurrentCompleted();
        markVideoCompleted(videoId);
        await syncSidebarFromServer();

        const nextId = useVideoStore.getState().currentVideo?.next_video_id;
        if (autoAdvance && nextId) {
          router.push(`/subjects/${subjectId}/video/${nextId}`);
        }
      } finally {
        setIsCompleting(false);
      }
    },
    [saveProgress, markCurrentCompleted, markVideoCompleted, videoId, syncSidebarFromServer, router, subjectId]
  );

  if (!isInitialized || isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
        <div className="aspect-video w-full animate-pulse rounded-xl bg-zinc-200/70" />
        <div className="mt-6 space-y-3">
          <div className="h-4 w-32 animate-pulse rounded bg-zinc-200/70" />
          <div className="h-7 w-2/3 animate-pulse rounded bg-zinc-200/70" />
          <div className="h-4 w-full animate-pulse rounded bg-zinc-200/70" />
        </div>
      </div>
    );
  }

  if (error || !currentVideo) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || 'Lesson not found.'}
        </div>
        <Link
          href={`/subjects/${subjectId}`}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700 hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to subject
        </Link>
      </div>
    );
  }

  // Strictly enforce prerequisite lock: NEVER mount VideoPlayer when locked === true
  if (currentVideo.locked) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
        <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
            <Lock className="h-6 w-6" />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            {currentVideo.section_title}
          </p>
          <h1 className="mt-1.5 text-xl font-semibold text-zinc-900">{currentVideo.title}</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-zinc-600">
            Complete previous video
            {currentVideo.unlock_reason ? ` — ${currentVideo.unlock_reason}` : ' to unlock this lesson.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {currentVideo.previous_video_id && (
              <Link
                href={`/subjects/${subjectId}/video/${currentVideo.previous_video_id}`}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Go to previous video</span>
              </Link>
            )}
            <Link
              href={`/subjects/${subjectId}`}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
            >
              Back to available lesson
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      {/* Breadcrumb */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
        <div className="flex items-center gap-1.5">
          <Link href="/" className="hover:text-zinc-900">
            Subjects
          </Link>
          <span>/</span>
          <span className="text-zinc-700">{currentVideo.subject_title}</span>
          <span>/</span>
          <span className="text-zinc-700">{currentVideo.section_title}</span>
        </div>

        <div className="flex items-center gap-3">
          {isSavingProgress ? (
            <span className="inline-flex items-center gap-1 text-zinc-400">
              <Save className="h-3.5 w-3.5 animate-pulse" />
              Saving...
            </span>
          ) : lastSavedAt ? (
            <span className="inline-flex items-center gap-1 text-emerald-600">
              <Save className="h-3.5 w-3.5" />
              Progress saved
            </span>
          ) : null}
        </div>
      </div>

      {/* Player (mounted ONLY when unlocked and youtube_video_id is available) */}
      {currentVideo.youtube_video_id ? (
        <VideoPlayer
          videoId={currentVideo.id}
          youtubeVideoId={currentVideo.youtube_video_id}
          initialPositionSeconds={currentVideo.last_position_seconds}
          onSaveProgress={saveProgress}
          onVideoEnded={(pos) => handleVideoCompleted(pos, true)}
          onTimeUpdate={setCurrentTimeSeconds}
          onPlayingChange={setIsPlaying}
        />
      ) : (
        <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 text-sm text-zinc-500">
          Video source unavailable.
        </div>
      )}

      {/* Lesson metadata & actions */}
      <div className="mt-6 flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
              {currentVideo.title}
            </h1>
            {currentVideo.is_completed && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Completed
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center gap-3 text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(currentVideo.duration_seconds)}
            </span>
            {currentVideo.last_position_seconds > 0 && !currentVideo.is_completed && (
              <span>Resumed from {formatDuration(currentVideo.last_position_seconds)}</span>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={isCompleting || currentVideo.is_completed}
          onClick={() => handleVideoCompleted(currentVideo.duration_seconds, false)}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            currentVideo.is_completed
              ? 'cursor-default border border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-50'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>
            {currentVideo.is_completed
              ? 'Completed'
              : isCompleting
              ? 'Saving...'
              : 'Mark as complete'}
          </span>
        </button>
      </div>

      {currentVideo.description && (
        <div className="mt-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            About this lesson
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-700">{currentVideo.description}</p>
        </div>
      )}

      {/* Previous / Next Navigation */}
      <div className="mt-10 flex items-center justify-between gap-4 border-t border-zinc-200 pt-6">
        {currentVideo.previous_video_id ? (
          <Link
            href={`/subjects/${subjectId}/video/${currentVideo.previous_video_id}`}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous lesson</span>
          </Link>
        ) : (
          <div />
        )}

        {currentVideo.next_video_id ? (
          currentVideo.is_completed ? (
            <Link
              href={`/subjects/${subjectId}/video/${currentVideo.next_video_id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
            >
              <span>Next lesson</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <span
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-400"
              title="Complete this lesson to unlock the next video"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Next lesson locked</span>
            </span>
          )
        ) : (
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            <span>View progress</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}

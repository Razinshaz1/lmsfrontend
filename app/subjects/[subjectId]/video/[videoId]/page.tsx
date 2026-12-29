'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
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
      router.replace(
        `/auth/login?next=${encodeURIComponent(`/subjects/${subjectId}/video/${videoId}`)}`
      );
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
    [
      saveProgress,
      markCurrentCompleted,
      markVideoCompleted,
      videoId,
      syncSidebarFromServer,
      router,
      subjectId,
    ]
  );

  if (!isInitialized || isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
        <div className="aspect-video w-full animate-pulse rounded-2xl bg-[#EDF5F3]" />
        <div className="mt-6 space-y-3">
          <div className="h-4 w-36 animate-pulse rounded bg-[#EDF5F3]" />
          <div className="h-8 w-2/3 animate-pulse rounded bg-[#EDF5F3]" />
          <div className="h-4 w-full animate-pulse rounded bg-[#EDF5F3]" />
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
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#0D5249] hover:underline"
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
        <div className="rounded-2xl border border-[#E3ECEA] bg-white px-6 py-16 text-center shadow-card">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#E0A83B]/30 bg-[#FEF6E4] text-[#E0A83B]">
            <Lock className="h-7 w-7" />
          </div>
          <p className="mt-6 inline-flex rounded-full bg-[#EDF5F3] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#566B67]">
            {currentVideo.section_title}
          </p>
          <h1 className="mt-3 font-serif text-2xl font-semibold tracking-[-0.02em] text-[#112220]">
            {currentVideo.title}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#566B67]">
            Complete previous video
            {currentVideo.unlock_reason
              ? ` — ${currentVideo.unlock_reason}`
              : ' to unlock this lesson.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {currentVideo.previous_video_id && (
              <Link
                href={`/subjects/${subjectId}/video/${currentVideo.previous_video_id}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#0D5249] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#093E37]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Go to previous video</span>
              </Link>
            )}
            <Link
              href={`/subjects/${subjectId}`}
              className="inline-flex items-center gap-2 rounded-full border border-[#E3ECEA] bg-white px-5 py-2.5 text-sm font-medium text-[#112220] transition-colors hover:bg-[#EDF5F3]"
            >
              Back to available lesson
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isInProgress = !currentVideo.is_completed && currentVideo.last_position_seconds > 0;
  const completeButtonLabel = currentVideo.is_completed
    ? 'Lesson Completed'
    : isCompleting
    ? 'Saving...'
    : currentVideo.next_video_id
    ? 'Complete & Unlock Next Lesson'
    : 'Complete Course Lesson';

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      {/* Breadcrumb & autosave status */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#566B67]">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link href="/" className="transition-colors hover:text-[#0D5249]">
            Subjects
          </Link>
          <span className="text-[#CBD8D5]">/</span>
          <span>{currentVideo.subject_title}</span>
          <span className="text-[#CBD8D5]">/</span>
          <span className="font-medium text-[#112220]">{currentVideo.section_title}</span>
        </div>

        <div className="flex items-center gap-3">
          {isSavingProgress ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF5F3] px-2.5 py-0.5 text-[#566B67]">
              <Save className="h-3 w-3 animate-pulse" />
              Saving...
            </span>
          ) : lastSavedAt ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D5EFEA] px-2.5 py-0.5 font-medium text-[#0D5249]">
              <Check className="h-3 w-3" />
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
        <div className="flex aspect-video w-full items-center justify-center rounded-2xl border border-[#E3ECEA] bg-white text-sm text-[#566B67]">
          Video source unavailable.
        </div>
      )}

      {/* Lesson metadata & primary completion CTA */}
      <div className="mt-7 flex flex-col justify-between gap-5 border-b border-[#E3ECEA] pb-7 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-2xl font-semibold leading-tight tracking-[-0.02em] text-[#112220] sm:text-[1.75rem]">
              {currentVideo.title}
            </h1>
            {currentVideo.is_completed ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#D5EFEA] px-2.5 py-0.5 text-xs font-semibold text-[#0D5249]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Completed
              </span>
            ) : isInProgress ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E4] px-2.5 py-0.5 text-xs font-semibold text-[#9E6E10]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E0A83B]" />
                In Progress
              </span>
            ) : null}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-medium text-[#566B67]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#0D5249]/80" />
              {formatDuration(currentVideo.duration_seconds)}
            </span>
            {isInProgress && (
              <>
                <span className="text-[#CBD8D5]">·</span>
                <span>Resumed from {formatDuration(currentVideo.last_position_seconds)}</span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={isCompleting || currentVideo.is_completed}
          onClick={() => handleVideoCompleted(currentVideo.duration_seconds, false)}
          className={`inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
            currentVideo.is_completed
              ? 'cursor-default border border-[#0D5249]/15 bg-[#D5EFEA] text-[#0D5249]'
              : 'bg-[#0D5249] text-white shadow-sm hover:bg-[#093E37] disabled:opacity-50'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{completeButtonLabel}</span>
        </button>
      </div>

      {currentVideo.description && (
        <div className="mt-6 rounded-2xl border border-[#E3ECEA] bg-white p-6 shadow-card">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#566B67]">
            About this lesson
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#112220]/85">
            {currentVideo.description}
          </p>
        </div>
      )}

      {/* Previous / Next Navigation */}
      <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#E3ECEA] pt-6">
        {currentVideo.previous_video_id ? (
          <Link
            href={`/subjects/${subjectId}/video/${currentVideo.previous_video_id}`}
            className="inline-flex items-center gap-2 rounded-full border border-[#E3ECEA] bg-white px-4 py-2 text-sm font-medium text-[#112220] transition-colors hover:border-[#0D5249]/35 hover:bg-[#EDF5F3]"
          >
            <ArrowLeft className="h-4 w-4 text-[#0D5249]" />
            <span>Previous lesson</span>
          </Link>
        ) : (
          <div />
        )}

        {currentVideo.next_video_id ? (
          currentVideo.is_completed ? (
            <Link
              href={`/subjects/${subjectId}/video/${currentVideo.next_video_id}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#0D5249] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#093E37]"
            >
              <span>Next lesson</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <span
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-[#E3ECEA] bg-[#FEF6E4]/65 px-4 py-2 text-sm font-medium text-[#9E6E10]"
              title="Complete this lesson to unlock the next video"
            >
              <Lock className="h-3.5 w-3.5 text-[#E0A83B]" />
              <span>Next lesson locked</span>
            </span>
          )
        ) : (
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-full border border-[#E3ECEA] bg-white px-4 py-2 text-sm font-medium text-[#0D5249] transition-colors hover:bg-[#D5EFEA]/60"
          >
            <span>View overall progress</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}

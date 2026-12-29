'use client';

import { useCallback, useEffect, useRef } from 'react';
import YouTube, { YouTubeEvent, YouTubePlayer, YouTubeProps } from 'react-youtube';

const PROGRESS_INTERVAL_MS = 7000;

interface VideoPlayerProps {
  videoId: number;
  youtubeVideoId: string;
  initialPositionSeconds: number;
  onSaveProgress: (positionSeconds: number, isCompleted?: boolean) => Promise<void>;
  onVideoEnded: (positionSeconds: number) => Promise<void>;
  onTimeUpdate?: (positionSeconds: number) => void;
  onPlayingChange?: (isPlaying: boolean) => void;
}

export function VideoPlayer({
  videoId,
  youtubeVideoId,
  initialPositionSeconds,
  onSaveProgress,
  onVideoEnded,
  onTimeUpdate,
  onPlayingChange,
}: VideoPlayerProps) {
  const playerRef = useRef<YouTubePlayer | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastReportedRef = useRef<number>(initialPositionSeconds);
  const endedRef = useRef<boolean>(false);

  // Keep latest callbacks in refs so intervals always invoke fresh closures
  const saveProgressRef = useRef(onSaveProgress);
  const videoEndedRef = useRef(onVideoEnded);
  const timeUpdateRef = useRef(onTimeUpdate);
  const playingChangeRef = useRef(onPlayingChange);

  useEffect(() => {
    saveProgressRef.current = onSaveProgress;
  }, [onSaveProgress]);

  useEffect(() => {
    videoEndedRef.current = onVideoEnded;
  }, [onVideoEnded]);

  useEffect(() => {
    timeUpdateRef.current = onTimeUpdate;
  }, [onTimeUpdate]);

  useEffect(() => {
    playingChangeRef.current = onPlayingChange;
  }, [onPlayingChange]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const readCurrentTime = useCallback(async (): Promise<number> => {
    const player = playerRef.current;
    if (!player || typeof player.getCurrentTime !== 'function') {
      return lastReportedRef.current;
    }
    try {
      const value = await player.getCurrentTime();
      const safe = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : lastReportedRef.current;
      return safe;
    } catch {
      return lastReportedRef.current;
    }
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();
    intervalRef.current = setInterval(async () => {
      const current = await readCurrentTime();
      timeUpdateRef.current?.(current);
      if (Math.abs(current - lastReportedRef.current) >= 1) {
        lastReportedRef.current = current;
        void saveProgressRef.current(current, false);
      }
    }, PROGRESS_INTERVAL_MS);
  }, [readCurrentTime, stopPolling]);

  useEffect(() => {
    lastReportedRef.current = initialPositionSeconds;
    endedRef.current = false;

    return () => {
      stopPolling();
      // Best-effort flush when navigating away from an active video
      if (!endedRef.current && playerRef.current) {
        void readCurrentTime().then((pos) => {
          if (pos > 0 && Math.abs(pos - initialPositionSeconds) >= 2) {
            void saveProgressRef.current(pos, false);
          }
        });
      }
    };
  }, [videoId, initialPositionSeconds, readCurrentTime, stopPolling]);

  const handleReady: YouTubeProps['onReady'] = (event: YouTubeEvent) => {
    playerRef.current = event.target;
    if (initialPositionSeconds > 0) {
      event.target.seekTo(initialPositionSeconds, true);
    }
  };

  const handleStateChange: YouTubeProps['onStateChange'] = async (event: YouTubeEvent<number>) => {
    // YouTube IFrame Player API states:
    // -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
    const state = event.data;

    if (state === 1) {
      playingChangeRef.current?.(true);
      startPolling();
    } else if (state === 2) {
      playingChangeRef.current?.(false);
      stopPolling();
      const current = await readCurrentTime();
      lastReportedRef.current = current;
      timeUpdateRef.current?.(current);
      void saveProgressRef.current(current, false);
    } else if (state === 0) {
      playingChangeRef.current?.(false);
      stopPolling();
      if (!endedRef.current) {
        endedRef.current = true;
        const duration =
          typeof event.target.getDuration === 'function'
            ? Math.floor((await event.target.getDuration()) || 0)
            : 0;
        const current = duration > 0 ? duration : await readCurrentTime();
        lastReportedRef.current = current;
        timeUpdateRef.current?.(current);
        await videoEndedRef.current(current);
      }
    }
  };

  const opts: YouTubeProps['opts'] = {
    width: '100%',
    height: '100%',
    playerVars: {
      autoplay: 0,
      modestbranding: 1,
      rel: 0,
      start: initialPositionSeconds > 0 ? Math.floor(initialPositionSeconds) : undefined,
    },
  };

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#E3ECEA] bg-[#0B1C1A] shadow-card">
      <YouTube
        key={`${videoId}-${youtubeVideoId}`}
        videoId={youtubeVideoId}
        opts={opts}
        onReady={handleReady}
        onStateChange={handleStateChange}
        className="h-full w-full"
        iframeClassName="h-full w-full"
      />
    </div>
  );
}

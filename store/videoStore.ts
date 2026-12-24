import { create } from 'zustand';
import { VideoDetail } from '@/lib/types';

interface VideoState {
  currentVideo: VideoDetail | null;
  currentTimeSeconds: number;
  isPlaying: boolean;
  isSavingProgress: boolean;
  lastSavedAt: number | null;

  setCurrentVideo: (video: VideoDetail | null) => void;
  setCurrentTimeSeconds: (seconds: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setIsSavingProgress: (saving: boolean) => void;
  setLastSavedAt: (timestamp: number | null) => void;
  markCurrentCompleted: () => void;
  reset: () => void;
}

export const useVideoStore = create<VideoState>((set) => ({
  currentVideo: null,
  currentTimeSeconds: 0,
  isPlaying: false,
  isSavingProgress: false,
  lastSavedAt: null,

  setCurrentVideo: (video) =>
    set({
      currentVideo: video,
      currentTimeSeconds: video?.last_position_seconds ?? 0,
      isPlaying: false,
    }),

  setCurrentTimeSeconds: (seconds) => set({ currentTimeSeconds: Math.max(0, Math.floor(seconds)) }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setIsSavingProgress: (isSavingProgress) => set({ isSavingProgress }),
  setLastSavedAt: (lastSavedAt) => set({ lastSavedAt }),

  markCurrentCompleted: () =>
    set((state) => ({
      currentVideo: state.currentVideo
        ? { ...state.currentVideo, is_completed: true }
        : null,
    })),

  reset: () =>
    set({
      currentVideo: null,
      currentTimeSeconds: 0,
      isPlaying: false,
      isSavingProgress: false,
      lastSavedAt: null,
    }),
}));

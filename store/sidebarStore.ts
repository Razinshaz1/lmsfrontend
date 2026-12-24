import { create } from 'zustand';
import { SubjectProgress, SubjectTree } from '@/lib/types';

interface SidebarState {
  tree: SubjectTree | null;
  subjectProgress: SubjectProgress | null;
  isLoading: boolean;
  error: string | null;
  isMobileOpen: boolean;

  setTree: (tree: SubjectTree | null) => void;
  setSubjectProgress: (progress: SubjectProgress | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setMobileOpen: (open: boolean) => void;
  toggleMobileOpen: () => void;

  /**
   * Optimistically marks a video as completed and unlocks the immediately following
   * video in the global flattened sequence, then updates local progress counts.
   */
  markVideoCompleted: (videoId: number) => void;
  reset: () => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  tree: null,
  subjectProgress: null,
  isLoading: false,
  error: null,
  isMobileOpen: false,

  setTree: (tree) => set({ tree }),
  setSubjectProgress: (subjectProgress) => set({ subjectProgress }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setMobileOpen: (isMobileOpen) => set({ isMobileOpen }),
  toggleMobileOpen: () => set((state) => ({ isMobileOpen: !state.isMobileOpen })),

  markVideoCompleted: (videoId) =>
    set((state) => {
      if (!state.tree) return state;

      const updatedSections = state.tree.sections.map((section) => ({
        ...section,
        videos: section.videos.map((video) => ({ ...video })),
      }));

      // Flatten videos in global sequence to unlock the next lesson immediately
      const flatVideos = updatedSections.flatMap((section) => section.videos);
      const targetIndex = flatVideos.findIndex((video) => video.id === videoId);

      if (targetIndex === -1) return state;

      flatVideos[targetIndex].is_completed = true;

      if (targetIndex + 1 < flatVideos.length) {
        flatVideos[targetIndex + 1].locked = false;
      }

      const totalVideos = flatVideos.length;
      const completedVideos = flatVideos.filter((v) => v.is_completed).length;
      const percentComplete = totalVideos > 0 ? Math.round((completedVideos / totalVideos) * 100) : 0;

      return {
        tree: {
          ...state.tree,
          sections: updatedSections,
        },
        subjectProgress: state.subjectProgress
          ? {
              ...state.subjectProgress,
              total_videos: totalVideos,
              completed_videos: completedVideos,
              percent_complete: percentComplete,
              last_video_id: videoId,
            }
          : {
              total_videos: totalVideos,
              completed_videos: completedVideos,
              percent_complete: percentComplete,
              last_video_id: videoId,
              last_position_seconds: 0,
            },
      };
    }),

  reset: () =>
    set({
      tree: null,
      subjectProgress: null,
      isLoading: false,
      error: null,
      isMobileOpen: false,
    }),
}));

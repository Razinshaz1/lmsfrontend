export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
}

export interface Subject {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  thumbnail_url: string | null;
  section_count: number;
  video_count: number;
  total_duration_seconds: number;
  created_at?: string;
}

export interface SubjectsListResponse {
  items: Subject[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface TreeVideo {
  id: number;
  title: string;
  order_index: number;
  duration_seconds: number;
  is_completed: boolean;
  locked: boolean;
}

export interface TreeSection {
  id: number;
  title: string;
  order_index: number;
  videos: TreeVideo[];
}

export interface SubjectTree {
  id: number;
  title: string;
  sections: TreeSection[];
}

export interface FirstVideoResponse {
  subject_id: number;
  subject_title: string;
  video_id: number;
  title: string;
  section_id: number;
  section_title: string;
  locked: boolean;
  recommended_video_id: number;
}

export interface VideoDetail {
  id: number;
  title: string;
  description: string | null;
  youtube_url: string | null;
  youtube_video_id: string | null;
  duration_seconds: number;
  order_index: number;
  section_id: number;
  section_title: string;
  subject_id: number;
  subject_title: string;
  previous_video_id: number | null;
  next_video_id: number | null;
  locked: boolean;
  unlock_reason: string | null;
  is_completed: boolean;
  last_position_seconds: number;
}

export interface SubjectProgress {
  total_videos: number;
  completed_videos: number;
  percent_complete: number;
  last_video_id: number | null;
  last_position_seconds: number;
}

export interface VideoProgress {
  last_position_seconds: number;
  is_completed: boolean;
}

export interface ProfileSubjectProgress {
  subject_id: number;
  title: string;
  slug: string;
  thumbnail_url: string | null;
  total_videos: number;
  completed_videos: number;
  percent_complete: number;
  last_video_id: number | null;
  last_video_title: string | null;
  last_updated_at: string | null;
}

export interface ProfileResponse {
  user: User;
  summary: {
    total_subjects: number;
    subjects_started: number;
    subjects_completed: number;
    total_videos: number;
    completed_videos: number;
    overall_percent_complete: number;
  };
  subjects: ProfileSubjectProgress[];
}

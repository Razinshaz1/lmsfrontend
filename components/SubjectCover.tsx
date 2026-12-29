'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Clock, Coffee, Layers } from 'lucide-react';
import { formatTotalDuration } from '@/lib/format';
import { Subject } from '@/lib/types';

export type SubjectCategory = 'All Subjects' | 'Backend' | 'Frontend' | 'Full Stack';

/**
 * Default Unsplash cover photos keyed by course track.
 * Courses with a custom `thumbnail_url` (non-YouTube) in the database/seed
 * automatically take precedence over these defaults.
 */
export const DEFAULT_COVER_IMAGES: Record<string, string> = {
  'java-full-stack-fundamentals':
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
  'react-nextjs-mastery':
    'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=1200&q=80',
};

export function getSubjectCategories(
  subject: Pick<Subject, 'title' | 'slug' | 'description'>
): Exclude<SubjectCategory, 'All Subjects'>[] {
  const haystack = `${subject.title} ${subject.slug} ${subject.description ?? ''}`.toLowerCase();
  const categories = new Set<Exclude<SubjectCategory, 'All Subjects'>>();

  if (
    haystack.includes('full stack') ||
    haystack.includes('fullstack') ||
    (haystack.includes('java') && haystack.includes('spring'))
  ) {
    categories.add('Full Stack');
  }

  if (
    haystack.includes('java') ||
    haystack.includes('spring') ||
    haystack.includes('backend') ||
    haystack.includes('api') ||
    haystack.includes('node') ||
    haystack.includes('mysql') ||
    haystack.includes('database')
  ) {
    categories.add('Backend');
  }

  if (
    haystack.includes('react') ||
    haystack.includes('next') ||
    haystack.includes('frontend') ||
    haystack.includes('tailwind') ||
    haystack.includes('css') ||
    haystack.includes('ui')
  ) {
    categories.add('Frontend');
  }

  if (categories.size === 0) {
    categories.add('Full Stack');
  }

  return Array.from(categories);
}

interface SubjectMeta {
  badgeLabel: string;
  techTag: string;
  fallbackCoverUrl: string;
  Icon: typeof Coffee;
}

export function getSubjectMeta(
  subject: Pick<Subject, 'title' | 'slug' | 'description'>
): SubjectMeta {
  const haystack = `${subject.title} ${subject.slug}`.toLowerCase();

  if (haystack.includes('java') || haystack.includes('spring')) {
    return {
      badgeLabel: 'Full Stack Track',
      techTag: 'Java · Spring Boot',
      fallbackCoverUrl: DEFAULT_COVER_IMAGES['java-full-stack-fundamentals'],
      Icon: Coffee,
    };
  }

  if (haystack.includes('react') || haystack.includes('next')) {
    return {
      badgeLabel: 'Frontend Track',
      techTag: 'React · Next.js 14',
      fallbackCoverUrl: DEFAULT_COVER_IMAGES['react-nextjs-mastery'],
      Icon: Layers,
    };
  }

  const categories = getSubjectCategories(subject);
  const primary = categories[0] ?? 'Full Stack';

  return {
    badgeLabel: `${primary} Track`,
    techTag: `${primary} Curriculum`,
    fallbackCoverUrl: DEFAULT_COVER_IMAGES['java-full-stack-fundamentals'],
    Icon: BookOpen,
  };
}

function resolveCoverImageUrl(
  subject: Pick<Subject, 'title' | 'slug' | 'description' | 'thumbnail_url'>
): string {
  const raw = subject.thumbnail_url?.trim();
  if (raw && !raw.includes('img.youtube.com')) {
    return raw;
  }

  if (DEFAULT_COVER_IMAGES[subject.slug]) {
    return DEFAULT_COVER_IMAGES[subject.slug];
  }

  return getSubjectMeta(subject).fallbackCoverUrl;
}

interface SubjectCoverProps {
  subject: Pick<
    Subject,
    'title' | 'slug' | 'description' | 'thumbnail_url' | 'total_duration_seconds' | 'video_count'
  >;
  variant?: 'card' | 'hero';
}

export function SubjectCover({ subject, variant = 'card' }: SubjectCoverProps) {
  const meta = getSubjectMeta(subject);
  const { Icon } = meta;
  const isHero = variant === 'hero';

  const resolvedUrl = resolveCoverImageUrl(subject);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [resolvedUrl]);

  return (
    <div
      className={`relative w-full overflow-hidden bg-slate-100 ${
        isHero ? 'aspect-[21/8] min-h-[220px]' : 'aspect-[16/9]'
      }`}
    >
      {/* Real cover photograph or graceful neutral slate fallback */}
      {!imageFailed ? (
        <img
          src={resolvedUrl}
          alt={subject.title}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-slate-200 text-slate-500">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-300/70 bg-white/80 shadow-sm">
            <Icon className="h-7 w-7 text-slate-600" />
          </div>
        </div>
      )}

      {/* Subtle top-only dark scrim so frosted badges remain crisp */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 via-black/15 to-transparent" />

      {/* Top frosted badges */}
      <div
        className={`absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 ${
          isHero ? 'p-5 sm:p-6' : 'p-4'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7AC7B8]" />
          {meta.badgeLabel}
        </span>

        {subject.total_duration_seconds > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
            <Clock className="h-3 w-3 text-white/85" />
            {formatTotalDuration(subject.total_duration_seconds)}
          </span>
        )}
      </div>
    </div>
  );
}

import { BookOpen, Clock, Coffee, Code2, Layers, Server } from 'lucide-react';
import { formatTotalDuration } from '@/lib/format';
import { Subject } from '@/lib/types';

export type SubjectCategory = 'All Subjects' | 'Backend' | 'Frontend' | 'Full Stack';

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

interface CoverVisualTheme {
  gradient: string;
  glow: string;
  patternClass: string;
  badgeLabel: string;
  techTag: string;
  levelLabel: string;
  accentText: string;
  Icon: typeof Coffee;
  SecondaryIcon: typeof Server;
}

function getCoverTheme(
  subject: Pick<Subject, 'title' | 'slug' | 'description'>
): CoverVisualTheme {
  const haystack = `${subject.title} ${subject.slug}`.toLowerCase();

  if (haystack.includes('java') || haystack.includes('spring')) {
    return {
      gradient: 'from-[#093A34] via-[#0D5249] to-[#174640]',
      glow: 'bg-[#7AC7B8]/20',
      patternClass: 'cover-grid-pattern',
      badgeLabel: 'Full Stack Track',
      techTag: 'Java · Spring Boot',
      levelLabel: 'Structured Path',
      accentText: 'JVM',
      Icon: Coffee,
      SecondaryIcon: Server,
    };
  }

  if (haystack.includes('react') || haystack.includes('next')) {
    return {
      gradient: 'from-[#0E2F34] via-[#124645] to-[#0D5249]',
      glow: 'bg-[#9ED9CD]/20',
      patternClass: 'cover-dot-pattern',
      badgeLabel: 'Frontend Track',
      techTag: 'React · Next.js 14',
      levelLabel: 'App Router',
      accentText: 'UI',
      Icon: Layers,
      SecondaryIcon: Code2,
    };
  }

  const categories = getSubjectCategories(subject);
  const primary = categories[0] ?? 'Full Stack';

  return {
    gradient: 'from-[#0A3B35] via-[#0D5249] to-[#1B4A44]',
    glow: 'bg-[#7AC7B8]/15',
    patternClass: 'cover-grid-pattern',
    badgeLabel: `${primary} Track`,
    techTag: 'CourseFlow Original',
    levelLabel: 'Sequential',
    accentText: 'CF',
    Icon: BookOpen,
    SecondaryIcon: Code2,
  };
}

interface SubjectCoverProps {
  subject: Pick<Subject, 'title' | 'slug' | 'description' | 'total_duration_seconds' | 'video_count'>;
  variant?: 'card' | 'hero';
}

export function SubjectCover({ subject, variant = 'card' }: SubjectCoverProps) {
  const theme = getCoverTheme(subject);
  const { Icon, SecondaryIcon } = theme;
  const isHero = variant === 'hero';

  return (
    <div
      className={`relative w-full overflow-hidden bg-gradient-to-br ${theme.gradient} ${
        isHero ? 'aspect-[21/8] min-h-[200px]' : 'aspect-[16/9]'
      }`}
    >
      {/* Subtle geometric grid / dot overlay */}
      <div className={`pointer-events-none absolute inset-0 ${theme.patternClass} opacity-90`} />

      {/* Soft mint radial glow */}
      <div
        className={`pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full ${theme.glow} blur-3xl`}
      />
      <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-[#072924]/50 blur-2xl" />

      {/* Decorative editorial serif monogram watermark */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute font-serif font-bold leading-none tracking-tight text-white/[0.06] select-none ${
          isHero ? '-bottom-6 right-8 text-[150px]' : '-bottom-5 right-4 text-[104px]'
        }`}
      >
        {theme.accentText}
      </span>

      {/* Crisp content overlay */}
      <div
        className={`relative z-10 flex h-full flex-col justify-between ${
          isHero ? 'p-6 sm:p-8' : 'p-5'
        }`}
      >
        {/* Top row: Track badge + Duration pill */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#D5EFEA] backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7AC7B8]" />
            {theme.badgeLabel}
          </span>

          {subject.total_duration_seconds > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#072924]/45 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm">
              <Clock className="h-3 w-3 text-[#9ED9CD]" />
              {formatTotalDuration(subject.total_duration_seconds)}
            </span>
          )}
        </div>

        {/* Bottom row: Technology icon badge & tags */}
        <div className="flex items-end justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center justify-center rounded-xl border border-white/20 bg-white/12 text-white shadow-sm backdrop-blur-md transition-transform duration-300 group-hover:scale-105 ${
                isHero ? 'h-14 w-14' : 'h-12 w-12'
              }`}
            >
              <Icon className={isHero ? 'h-7 w-7 text-[#D5EFEA]' : 'h-6 w-6 text-[#D5EFEA]'} />
            </div>

            <div>
              <p
                className={`font-semibold tracking-tight text-white ${
                  isHero ? 'text-base sm:text-lg' : 'text-sm'
                }`}
              >
                {theme.techTag}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#CBE6E0]">
                <SecondaryIcon className="h-3 w-3 opacity-80" />
                <span>{theme.levelLabel}</span>
              </p>
            </div>
          </div>

          {isHero && (
            <span className="hidden rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-[#D5EFEA] backdrop-blur-sm sm:inline-flex">
              {subject.video_count} curated lessons
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

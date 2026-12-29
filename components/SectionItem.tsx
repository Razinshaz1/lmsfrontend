'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown, ChevronRight, Lock, Play } from 'lucide-react';
import { formatDuration } from '@/lib/format';
import { TreeSection } from '@/lib/types';

interface SectionItemProps {
  subjectId: number;
  section: TreeSection;
  activeVideoId: number | null;
  onSelectVideo?: () => void;
}

export function SectionItem({
  subjectId,
  section,
  activeVideoId,
  onSelectVideo,
}: SectionItemProps) {
  const [isOpen, setIsOpen] = useState(true);
  const completedCount = section.videos.filter((v) => v.is_completed).length;
  const allCompleted = section.videos.length > 0 && completedCount === section.videos.length;

  return (
    <div className="border-b border-[#E3ECEA] last:border-b-0">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-start justify-between gap-2 px-4 py-3.5 text-left transition-colors hover:bg-[#F6F9F8]"
      >
        <div className="flex min-w-0 items-start gap-2">
          {isOpen ? (
            <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[#566B67]" />
          ) : (
            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#566B67]" />
          )}
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#566B67]">
              Section {section.order_index}
            </p>
            <p className="mt-0.5 text-sm font-semibold leading-snug text-[#112220]">
              {section.title}
            </p>
          </div>
        </div>
        <span
          className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            allCompleted
              ? 'bg-[#D5EFEA] text-[#0D5249]'
              : 'bg-[#EDF5F3] text-[#566B67]'
          }`}
        >
          {completedCount}/{section.videos.length}
        </span>
      </button>

      {isOpen && (
        <ul className="space-y-0.5 px-2 pb-3">
          {section.videos.map((video) => {
            const isActive = activeVideoId === video.id;

            const statusBadge = video.is_completed ? (
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D5EFEA] text-[#0D5249]">
                <Check className="h-3 w-3 stroke-[2.5]" />
              </span>
            ) : video.locked ? (
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F6F9F8] text-[#566B67]/60 ring-1 ring-inset ring-[#E3ECEA]">
                <Lock className="h-2.5 w-2.5" />
              </span>
            ) : isActive ? (
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0D5249] text-white">
                <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
              </span>
            ) : (
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[#566B67] ring-1 ring-inset ring-[#CBD8D5]">
                <Play className="ml-0.5 h-2.5 w-2.5" />
              </span>
            );

            return (
              <li key={video.id}>
                <Link
                  href={`/subjects/${subjectId}/video/${video.id}`}
                  onClick={onSelectVideo}
                  className={`flex items-start gap-2.5 rounded-lg border-l-[3px] px-3 py-2.5 text-sm transition-all ${
                    isActive
                      ? 'border-[#0D5249] bg-[#EDF5F3] font-medium text-[#112220]'
                      : video.locked
                      ? 'border-transparent text-[#566B67]/65 hover:bg-[#F6F9F8]'
                      : 'border-transparent text-[#112220]/85 hover:bg-[#F6F9F8] hover:text-[#112220]'
                  }`}
                >
                  {statusBadge}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`line-clamp-2 leading-snug ${
                        video.is_completed && !isActive ? 'text-[#566B67]' : ''
                      }`}
                    >
                      {video.title}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[#566B67]">
                      {video.locked ? (
                        <span className="opacity-75">Locked · Complete previous</span>
                      ) : video.is_completed ? (
                        <span className="text-[#0D5249]">Completed</span>
                      ) : isActive ? (
                        <span className="text-[#0D5249]">
                          Now playing · {formatDuration(video.duration_seconds)}
                        </span>
                      ) : (
                        <span>{formatDuration(video.duration_seconds)}</span>
                      )}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

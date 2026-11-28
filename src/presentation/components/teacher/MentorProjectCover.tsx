import type { Ref } from 'react';
import { FolderKanban } from 'lucide-react';
import { useMentorProjectCover } from '@presentation/hooks/teacher/useMentorOverview';
import { cn } from '@shared/utils';

export function MentorProjectCover({ projectId, className }: { projectId: string; className?: string }) {
  const { cover, coverRef } = useMentorProjectCover(projectId);
  return <MentorProjectCoverImage cover={cover} coverRef={coverRef} className={className} />;
}

export function MentorProjectCoverImage({ cover, coverRef, className }: {
  cover?: string;
  coverRef?: Ref<HTMLDivElement>;
  className?: string;
}) {
  return (
    <div ref={coverRef} className={cn('relative grid place-items-center overflow-hidden bg-[var(--surface-subtle)]', className)}>
      <FolderKanban size={36} strokeWidth={1.5} className="text-[var(--text-muted)]" aria-hidden="true" />
      {cover && (
        <img
          key={cover}
          src={cover}
          alt=""
          decoding="async"
          className="absolute inset-0 size-full object-cover"
          onError={(event) => { event.currentTarget.hidden = true; }}
        />
      )}
    </div>
  );
}

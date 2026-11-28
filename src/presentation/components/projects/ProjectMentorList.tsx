import { useState } from 'react';
import { ArrowRight, UserRound } from 'lucide-react';
import type { MentoringMember } from '@domain';
import { PublicProfileModal } from '@presentation/components/profile/PublicProfileModal';
import { formatDate } from '@presentation/components/teacher/teacherFormat';
import { Button } from '@presentation/components/ui/Button';
import { usePublicProfile } from '@presentation/hooks/profile/usePublicProfile';
import { cn } from '@shared/utils';

interface ProjectMentorListProps {
  mentors: MentoringMember[];
  layout?: 'chip' | 'profile';
}

function MentorItem({ mentor, layout, onOpen }: {
  mentor: MentoringMember;
  layout: NonNullable<ProjectMentorListProps['layout']>;
  onOpen: () => void;
}) {
  const { profile } = usePublicProfile(mentor.userId);
  const name = profile?.fullName ?? 'Mentor';
  const joinedAt = formatDate(mentor.joinedAt);

  if (layout === 'chip') {
    return (
      <Button type="button" variant="ghost" size="sm" onClick={onOpen} className="min-h-9 border border-[var(--border-default)] px-[var(--space-3)] normal-case">
        {name} · desde {joinedAt}
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-[var(--space-2)]">
      <div className="flex min-w-0 items-center gap-[var(--space-3)]">
        <span className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] bg-[var(--surface-subtle)]">
          <UserRound size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="break-words font-semibold">{name}</p>
          <p className="mt-[var(--space-1)] text-xs text-[var(--text-secondary)]">Desde el {joinedAt}</p>
        </div>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Ver perfil de ${name}`}
        className="min-h-11 gap-[var(--space-2)] px-[var(--space-2)] text-sm font-semibold normal-case tracking-normal"
        onClick={onOpen}
      >
        Ver perfil <ArrowRight size={14} aria-hidden="true" />
      </Button>
    </div>
  );
}

export function ProjectMentorList({ mentors, layout = 'chip' }: ProjectMentorListProps) {
  const [profileId, setProfileId] = useState<string | null>(null);

  if (mentors.length === 0) {
    return <p className="mt-[var(--space-2)] text-sm text-[var(--text-muted)]">Aún no hay mentor asignado.</p>;
  }

  return (
    <>
      <ul role="list" className={cn(
        'mt-[var(--space-2)]',
        layout === 'chip' ? 'flex flex-wrap gap-[var(--space-2)]' : 'divide-y divide-[var(--border-subtle)]',
      )}>
        {mentors.map((mentor) => (
          <li key={mentor.id} className={layout === 'profile' ? 'py-[var(--space-2)]' : undefined}>
            <MentorItem mentor={mentor} layout={layout} onOpen={() => setProfileId(mentor.userId)} />
          </li>
        ))}
      </ul>
      <PublicProfileModal userId={profileId} onOpenChange={(open) => { if (!open) setProfileId(null); }} />
    </>
  );
}

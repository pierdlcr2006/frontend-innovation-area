import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { cn } from '@shared/utils';
import type { AdminProjectSummary } from '@domain';

export function ProjectCover({ project, className }: { project: AdminProjectSummary; className?: string }) {
  const [cover, setCover] = useState<string>();
  useEffect(() => {
    const controller = new AbortController();
    let url: string | undefined;
    setCover(undefined);
    void container.projects.getCover.execute(project.id, controller.signal).then((blob) => {
      if (controller.signal.aborted || !blob.type.startsWith('image/')) return;
      url = URL.createObjectURL(blob);
      setCover(url);
    }).catch(() => { /* A project may not have a cover. */ });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [project.id, project.updatedAt]);

  return (
    <div className={cn("h-32 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-brand-900)]", className)}>
      <img className="block h-full w-full object-cover" src={cover ?? '/admin-call-cover.jpg'} alt="" />
    </div>
  );
}

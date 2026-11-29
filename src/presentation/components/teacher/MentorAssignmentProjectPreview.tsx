import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { MentorProjectCoverImage } from '@presentation/components/teacher/MentorProjectCover';
import { Skeleton } from '@presentation/components/ui/Skeleton';

export function MentorAssignmentProjectPreview({ assignmentId, projectName, status, children }: {
  assignmentId: string;
  projectName: string;
  status: React.ReactNode;
  children: React.ReactNode;
}) {
  const [preview, setPreview] = useState<{ summary?: string | null; image?: string; error?: boolean }>();

  useEffect(() => {
    const controller = new AbortController();
    let image: string | undefined;
    container.mentors.getAssignmentProject.execute(assignmentId, controller.signal)
      .then(({ summary, cover }) => {
        if (controller.signal.aborted) return;
        image = cover ? URL.createObjectURL(cover) : undefined;
        setPreview({ summary, image });
      })
      .catch(() => { if (!controller.signal.aborted) setPreview({ error: true }); });
    return () => {
      controller.abort();
      if (image) URL.revokeObjectURL(image);
    };
  }, [assignmentId]);

  return (
    <>
      {!preview ? (
        <Skeleton className="h-32 w-full rounded-[var(--radius-md)] sm:h-52" />
      ) : (
        <MentorProjectCoverImage cover={preview.image} className="h-32 w-full rounded-[var(--radius-md)] sm:h-52" />
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 className="min-w-0 break-words text-xl font-bold sm:text-2xl">{projectName}</h3>
        {status}
      </div>
      <section aria-label="Resumen del proyecto" className="space-y-1">
        <h4 className="text-sm font-semibold">Resumen del proyecto</h4>
        {!preview ? (
          <Skeleton className="h-5 w-4/5" />
        ) : (
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--text-secondary)]">
            {preview.error ? 'No se pudo cargar el resumen del proyecto.' : preview.summary?.trim() || 'Este proyecto aún no tiene un resumen.'}
          </p>
        )}
      </section>
      {children}
    </>
  );
}

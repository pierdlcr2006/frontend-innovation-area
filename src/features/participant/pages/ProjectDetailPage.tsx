import { useRef } from 'react';
import { useParams } from 'react-router-dom';

import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { ProjectHero } from '../../../components/projects/ProjectHero.tsx';
import { ProjectDeliverablesList } from '../../../components/projects/ProjectDeliverablesList.tsx';
import { TodoCard } from '../../../components/projects/TodoCard.tsx';
import { MentorMessagesCard } from '../../../components/projects/MentorMessagesCard.tsx';
import { TeamMembersCard } from '../../../components/projects/TeamMembersCard.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { Skeleton } from '../../../components/ui/Skeleton.tsx';
import { gsap } from '../../../lib/gsapConfig.ts';
import { useGSAP } from '@gsap/react';
import { useAuthStore } from '../../../store/useAuthStore.ts';
import { useParticipantProject } from '../hooks/useParticipantProject.ts';
import { toProjectDetail } from '../lib/projectAdapters.ts';



export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const currentUser = useAuthStore((state) => state.session?.user ?? null);
  const { project, isLoading, error } = useParticipantProject(id);
  const projectDetail = project ? toProjectDetail(project, currentUser) : null;
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline();
    
    tl.from('.hero-anim', { opacity: 0, y: -30, duration: 0.8, ease: 'power3.out' })
      .from('.sidebar-anim', { 
        opacity: 0, 
        x: 30, 
        stagger: 0.2,
        duration: 0.6, 
        ease: 'power2.out' 
      }, '-=0.4')
      .from('.list-anim', { 
        opacity: 0, 
        y: 30, 
        duration: 0.6, 
        ease: 'power2.out' 
      }, '-=0.2');
  }, { scope: containerRef, dependencies: [id, isLoading] });

  return (
    <PageWrapper 
      breadcrumbs={[
        { label: 'Mis Proyectos', href: '/projects' },
        { label: projectDetail?.title ?? 'Proyecto', active: true }
      ]}
      className="pb-20"
    >
      {isLoading && <ProjectDetailSkeleton />}
      {!isLoading && error && <ProjectDetailState message={error} />}
      {!isLoading && !error && !projectDetail && <ProjectDetailState message="Proyecto no disponible." />}
      {!isLoading && !error && projectDetail && (
        <div ref={containerRef}>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column: Hero and Deliverables */}
            <div className="flex-1 min-w-0 flex flex-col gap-6">
              <div className="hero-anim">
                <ProjectHero 
                  title={projectDetail.title}
                  subtitle={projectDetail.subtitle}
                  image={projectDetail.image}
                  progress={projectDetail.progress}
                  compact
                />
              </div>

              <div className="list-anim">
                <ProjectDeliverablesList deliverables={projectDetail.deliverables} />
              </div>
            </div>

            {/* Right Column: Sidebar elements */}
            <aside className="w-full lg:w-80 shrink-0 flex flex-col gap-6">
              <div className="sidebar-anim">
                <TeamMembersCard members={projectDetail.team} />
              </div>
              <div className="sidebar-anim">
                <TodoCard deliverables={projectDetail.deliverables} />
              </div>
              <div className="sidebar-anim">
                <MentorMessagesCard />
              </div>
            </aside>
          </div>
        </div>
      )}
      </PageWrapper>
  );
}

function ProjectDetailSkeleton() {
  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 flex flex-col gap-6">
        <Skeleton className="h-[250px] rounded-[var(--radius-xl)]" />
        <Skeleton className="h-80 rounded-[var(--radius-xl)]" />
      </div>
      <aside className="w-full lg:w-80 shrink-0 flex flex-col gap-6">
        <Skeleton className="h-64 rounded-[var(--radius-xl)]" />
        <Skeleton className="h-64 rounded-[var(--radius-xl)]" />
      </aside>
    </div>
  );
}

function ProjectDetailState({ message }: { message: string }) {
  return (
    <Card className="min-h-[320px] flex items-center justify-center border-[var(--border-subtle)]">
      <p className="text-sm font-bold text-[var(--text-muted)]">{message}</p>
    </Card>
  );
}

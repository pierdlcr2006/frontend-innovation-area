import { useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';

import { PageWrapper } from '../../components/layout/PageWrapper.tsx';
import { ProjectHero } from '../../components/projects/ProjectHero.tsx';
import { ProjectDeliverablesList } from '../../components/projects/ProjectDeliverablesList.tsx';
import { TodoCard } from '../../components/projects/TodoCard.tsx';
import { MentorMessagesCard } from '../../components/projects/MentorMessagesCard.tsx';
import { TeamMembersCard } from '../../components/projects/TeamMembersCard.tsx';
import { Card } from '../../components/ui/Card.tsx';
import { ProjectFollowUpModal } from '../../components/projects/ProjectFollowUpModal.tsx';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert.tsx';
import { gsap } from '@infrastructure/config/gsapConfig';
import { useGSAP } from '@gsap/react';
import { MOCK_PROJECTS_DETAIL } from '@presentation/mocks/mockData';



export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const projectDetail = id ? MOCK_PROJECTS_DETAIL[id] ?? null : null;
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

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
  }, { scope: containerRef, dependencies: [id] });

  return (
    <PageWrapper 
      breadcrumbs={[
        { label: 'Mis Proyectos', href: '/projects' },
        { label: projectDetail?.title ?? 'Proyecto', active: true }
      ]}
      className="pb-20"
    >
      {feedback && <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />}
      {!projectDetail && id && (
        <ProjectFollowUpModal
          projectId={id}
          onOpenChange={(open) => { if (!open) navigate('/projects'); }}
          onFeedback={(type, message) => setFeedback({ type, message })}
        />
      )}
      {!projectDetail && !id && <ProjectDetailState message="Proyecto no disponible." />}
      {projectDetail && (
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

function ProjectDetailState({ message }: { message: string }) {
  return (
    <Card className="min-h-[320px] flex items-center justify-center border-[var(--border-subtle)]">
      <p className="text-sm font-bold text-[var(--text-muted)]">{message}</p>
    </Card>
  );
}

import { useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { ProjectHero } from '../../../components/projects/ProjectHero.tsx';
import { ProjectDeliverablesList } from '../../../components/projects/ProjectDeliverablesList.tsx';
import { TodoCard } from '../../../components/projects/TodoCard.tsx';
import { MentorMessagesCard } from '../../../components/projects/MentorMessagesCard.tsx';
import { TeamMembersCard } from '../../../components/projects/TeamMembersCard.tsx';
import { MOCK_PROJECTS_DETAIL } from '../../../lib/mockData.ts';
import { gsap } from '../../../lib/gsapConfig.ts';
import { useGSAP } from '@gsap/react';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const project = MOCK_PROJECTS_DETAIL[id || '1'] || MOCK_PROJECTS_DETAIL['1'];
  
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
  }, { scope: containerRef, dependencies: [id] });

  return (
    <PageWrapper className="pb-20">
        <div ref={containerRef}>
          {/* Header Navigation */}
          <div className="flex items-center gap-4 mb-6">
            <Link to="/projects" className="p-2 rounded-full hover:bg-slate-100 transition-colors">
              <ArrowLeft size={20} className="text-[var(--text-muted)]" />
            </Link>
            <h1 className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-widest">
              Mis Proyectos <span className="mx-2 text-slate-300">/</span> {project.title}
            </h1>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column: Hero and Deliverables */}
            <div className="flex-1 min-w-0 flex flex-col gap-6">
              <div className="hero-anim">
                <ProjectHero 
                  title={project.title}
                  subtitle={project.subtitle}
                  image={project.image}
                  progress={project.progress}
                  compact
                />
              </div>

              <div className="list-anim">
                <ProjectDeliverablesList deliverables={project.deliverables} />
              </div>
            </div>

            {/* Right Column: Sidebar elements */}
            <aside className="w-full lg:w-80 shrink-0 flex flex-col gap-6">
              <div className="sidebar-anim">
                <TeamMembersCard members={project.team} />
              </div>
              <div className="sidebar-anim">
                <TodoCard deliverables={project.deliverables} />
              </div>
              <div className="sidebar-anim">
                <MentorMessagesCard />
              </div>
            </aside>
          </div>
        </div>
      </PageWrapper>
  );
}


import { useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AppShell } from '../../../components/layout/AppShell.tsx';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { ProjectHero } from '../../../components/projects/ProjectHero.tsx';
import { ProjectMilestoneTimeline } from '../../../components/projects/ProjectMilestoneTimeline.tsx';
import { ProjectDeliverablesList } from '../../../components/projects/ProjectDeliverablesList.tsx';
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
      .from('.timeline-panel', { 
        opacity: 0, 
        y: 20, 
        duration: 0.6, 
        ease: 'power2.out' 
      }, '-=0.4')
      .from('.milestone-item', { 
        opacity: 0, 
        scale: 0.8,
        stagger: 0.1, 
        duration: 0.5, 
        ease: 'back.out(1.7)' 
      }, '-=0.3')
      .from('.list-anim', { 
        opacity: 0, 
        y: 30, 
        duration: 0.6, 
        ease: 'power2.out' 
      }, '-=0.2');
  }, { scope: containerRef, dependencies: [id] });

  return (
    <AppShell>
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

          <div className="flex flex-col gap-10">
            <div className="hero-anim">
              <ProjectHero 
                title={project.title}
                subtitle={project.subtitle}
                image={project.image}
                progress={project.progress}
              >
                {/* Fixed: Timeline is now INSIDE the Hero Banner at the bottom */}
                <div className="timeline-panel px-4 md:px-0">
                  <ProjectMilestoneTimeline milestones={project.milestones} />
                </div>
              </ProjectHero>
            </div>

            <div className="list-anim">
              <ProjectDeliverablesList deliverables={project.deliverables} />
            </div>
          </div>
        </div>
      </PageWrapper>
    </AppShell>
  );
}

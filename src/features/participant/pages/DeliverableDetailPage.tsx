import { useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AppShell } from '../../../components/layout/AppShell.tsx';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { DeliverableContent } from '../../../components/projects/DeliverableContent.tsx';
import { DeliverableSidebar } from '../../../components/projects/DeliverableSidebar.tsx';
import { MOCK_PROJECTS_DETAIL } from '../../../lib/mockData.ts';
import { gsap } from '../../../lib/gsapConfig.ts';
import { useGSAP } from '@gsap/react';

export function DeliverableDetailPage() {
  const { projectId, deliverableId } = useParams<{ projectId: string; deliverableId: string }>();
  
  const project = MOCK_PROJECTS_DETAIL[projectId || '1'] || MOCK_PROJECTS_DETAIL['1'];
  const deliverable = project.deliverables.find(d => d.id === deliverableId) || project.deliverables[0];
  
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline();
    
    tl.from('.header-anim', { opacity: 0, x: -20, duration: 0.6, ease: 'power2.out' })
      .from('.content-anim', { opacity: 0, y: 30, duration: 0.7, ease: 'power3.out' }, '-=0.3')
      .from('.sidebar-anim', { opacity: 0, x: 30, duration: 0.7, ease: 'power3.out' }, '-=0.5');
  }, { scope: containerRef });

  return (
    <AppShell>
      <PageWrapper className="pb-20">
        <div ref={containerRef}>
          {/* Header Navigation */}
          <div className="header-anim flex items-center gap-4 mb-8">
            <Link 
              to={`/projects/${projectId}`} 
              className="p-2 rounded-full hover:bg-slate-100 transition-colors flex items-center gap-2 group"
            >
              <ArrowLeft size={20} className="text-[var(--text-muted)] group-hover:text-[var(--color-brand-500)]" />
              <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.2em] group-hover:text-[var(--color-brand-500)] transition-colors">
                ENTREGABLES
              </span>
            </Link>
          </div>

          <div className="flex flex-col md:grid md:grid-cols-12 gap-6 md:gap-8">
            {/* Left Content Column */}
            <div className="content-anim md:col-span-7 lg:col-span-8">
              <DeliverableContent deliverable={deliverable} />
            </div>

            {/* Right Sidebar Column */}
            <div className="sidebar-anim md:col-span-5 lg:col-span-4 flex flex-col gap-6">
              <DeliverableSidebar deliverable={deliverable} />
            </div>
          </div>
        </div>
      </PageWrapper>
    </AppShell>
  );
}

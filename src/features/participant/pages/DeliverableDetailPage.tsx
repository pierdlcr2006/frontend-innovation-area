import { useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { DeliverableContent } from '../../../components/projects/DeliverableContent.tsx';
import { DeliverableSidebar } from '../../../components/projects/DeliverableSidebar.tsx';
import { RocketUploadModal } from '../../../components/projects/RocketUploadModal.tsx';
import { MOCK_PROJECTS_DETAIL } from '../../../lib/mockData.ts';
import { gsap } from '../../../lib/gsapConfig.ts';
import { useGSAP } from '@gsap/react';
import { useState } from 'react';

export function DeliverableDetailPage() {
  const { projectId, deliverableId } = useParams<{ projectId: string; deliverableId: string }>();
  
  const project = MOCK_PROJECTS_DETAIL[projectId || '1'] || MOCK_PROJECTS_DETAIL['1'];
  const initialDeliverable = project.deliverables.find(d => d.id === deliverableId) || project.deliverables[0];
  
  const [deliverable, setDeliverable] = useState(initialDeliverable);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);

  const handleUploadSuccess = (fileName: string) => {
    setDeliverable({
      ...deliverable,
      status: 'delivered',
      submission: {
        date: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + ' · ' + new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        fileName: fileName,
        fileUrl: '#',
        feedback: deliverable.submission?.feedback
      }
    });
  };

  const currentSubmission = deliverable.submission;

  useGSAP(() => {
    const tl = gsap.timeline();
    
    tl.from('.header-anim', { opacity: 0, x: -20, duration: 0.6, ease: 'power2.out' })
      .from('.content-anim', { opacity: 0, y: 30, duration: 0.7, ease: 'power3.out' }, '-=0.3')
      .from('.sidebar-anim', { opacity: 0, x: 30, duration: 0.7, ease: 'power3.out' }, '-=0.5');
  }, { scope: containerRef });

  return (
    <PageWrapper className="pb-20">
        <div ref={containerRef}>
          {/* Header Navigation */}
          <div className="header-anim flex items-center gap-4 mb-8">
            <Link 
              to={`/projects/${projectId}`} 
              className="p-2 rounded-full hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft size={20} className="text-[var(--text-muted)]" />
            </Link>
            <div className="flex items-center text-sm font-bold text-[var(--text-muted)] uppercase tracking-widest">
              <Link to="/projects" className="hover:text-[var(--color-brand-500)] transition-colors">
                Mis Proyectos
              </Link>
              <span className="mx-2 text-slate-300">/</span>
              <Link to={`/projects/${projectId}`} className="hover:text-[var(--color-brand-500)] transition-colors">
                {project.title}
              </Link>
              <span className="mx-2 text-slate-300">/</span>
              <span className="text-[var(--text-primary)]">Entregables</span>
            </div>
          </div>

          <div className="flex flex-col md:grid md:grid-cols-12 gap-6 md:gap-8">
            {/* Left Content Column */}
            <div className="content-anim md:col-span-7 lg:col-span-8">
              <DeliverableContent deliverable={deliverable} />
            </div>

            {/* Right Sidebar Column */}
            <div className="sidebar-anim md:col-span-5 lg:col-span-4 flex flex-col gap-6">
              <DeliverableSidebar 
                deliverable={deliverable} 
                onOpenUpload={() => setIsModalOpen(true)}
              />
            </div>
          </div>
        </div>

        {/* Global Rocket Modal - Placed at page level for perfect centering */}
        <RocketUploadModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onUploadSuccess={handleUploadSuccess}
          currentFileName={currentSubmission?.fileName}
        />
      </PageWrapper>
  );
}

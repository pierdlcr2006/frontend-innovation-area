import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { DeliverableContent } from '../../../components/projects/DeliverableContent.tsx';
import { DeliverableSidebar } from '../../../components/projects/DeliverableSidebar.tsx';
import { RocketUploadModal } from '../../../components/projects/RocketUploadModal.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { Skeleton } from '../../../components/ui/Skeleton.tsx';
import type { DeliverableDetail } from '../../../lib/mockData.ts';
import { gsap } from '../../../lib/gsapConfig.ts';
import { useGSAP } from '@gsap/react';

import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '../../../components/ui/Modal.tsx';
import { Textarea } from '../../../components/ui/Textarea.tsx';
import { Button } from '../../../components/ui/Button.tsx';
import { Send, FileSearch, RefreshCcw } from 'lucide-react';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { useAuthStore } from '../../../store/useAuthStore.ts';
import { useParticipantProject } from '../hooks/useParticipantProject.ts';
import { toProjectDetail } from '../lib/projectAdapters.ts';

export function DeliverableDetailPage() {
  const { projectId, deliverableId } = useParams<{ projectId: string; deliverableId: string }>();
  const currentUser = useAuthStore((state) => state.session?.user ?? null);
  const { project, isLoading, error } = useParticipantProject(projectId);
  const projectDetail = useMemo(() => project ? toProjectDetail(project, currentUser) : null, [currentUser, project]);
  const initialDeliverable = useMemo(
    () => projectDetail?.deliverables.find(d => d.id === deliverableId) ?? projectDetail?.deliverables[0] ?? null,
    [deliverableId, projectDetail]
  );

  const [deliverable, setDeliverable] = useState<DeliverableDetail | null>(initialDeliverable);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);

  const handleUploadSuccess = (fileName: string) => {
    if (!deliverable) return;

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

  const currentSubmission = deliverable?.submission;

  useEffect(() => {
    setDeliverable(initialDeliverable);
  }, [initialDeliverable]);

  useGSAP(() => {
    const tl = gsap.timeline();
    
    tl.from('.header-anim', { opacity: 0, x: -20, duration: 0.6, ease: 'power2.out' })
      .from('.content-anim', { opacity: 0, y: 30, duration: 0.7, ease: 'power3.out' }, '-=0.3')
      .from('.sidebar-anim', { opacity: 0, x: 30, duration: 0.7, ease: 'power3.out' }, '-=0.5');
  }, { scope: containerRef, dependencies: [projectId, deliverableId, isLoading] });

  return (
    <PageWrapper 
      breadcrumbs={[
        { label: 'Mis Proyectos', href: '/projects' },
        { label: projectDetail?.title ?? 'Proyecto', href: `/projects/${projectId}` },
        { label: deliverable?.title ?? 'Entregable', active: true }
      ]}
      className="pb-20"
    >
        {isLoading && <DeliverableDetailSkeleton />}
        {!isLoading && error && <DeliverableDetailState message={error} />}
        {!isLoading && !error && !deliverable && <DeliverableDetailState message="Entregable no disponible." />}
        {!isLoading && !error && deliverable && (
        <div ref={containerRef}>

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
                onOpenReviewRequest={() => setIsReviewModalOpen(true)}
              />
            </div>
          </div>
        </div>
        )}

        {deliverable && (
          <>
        {/* Global Rocket Modal */}
        <RocketUploadModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onUploadSuccess={handleUploadSuccess}
          currentFileName={currentSubmission?.fileName}
        />

        {/* Review Request Modal */}
        <Modal open={isReviewModalOpen} onOpenChange={setIsReviewModalOpen}>
          <ModalContent className="max-w-md">
            <ModalHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center" style={{ color: 'var(--icon-default-color)' }}>
                  <FileSearch size={20} />
                </div>
                <div>
                  <ModalTitle>Solicitar Revisión</ModalTitle>
                  <ModalDescription>Envía una solicitud formal de revisión a tu asesor.</ModalDescription>
                </div>
              </div>
            </ModalHeader>

            <div className="py-6 flex flex-col gap-6">
              {/* Advisor Info Mini Card */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <Avatar src={deliverable.advisor.avatar} fallback={deliverable.advisor.name[0]} size="sm" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">PARA EL ASESOR</span>
                  <span className="text-sm font-bold text-[var(--text-primary)]">{deliverable.advisor.name}</span>
                </div>
              </div>

              <Textarea 
                label="Mensaje para el asesor"
                placeholder="Hola Dr. Ramírez, el equipo ha finalizado la corrección de la Etapa 2. Quedamos atentos a su revisión..."
                value={reviewMessage}
                onChange={(e) => setReviewMessage(e.target.value)}
                className="min-h-[160px]"
              />
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-100">
              <Button 
                variant="ghost" 
                className="flex-1" 
                onClick={() => setIsReviewModalOpen(false)}
                disabled={isSending}
              >
                Cancelar
              </Button>
              <Button 
                className="flex-[2] gap-2"
                disabled={!reviewMessage.trim() || isSending}
                onClick={() => {
                  setIsSending(true);
                  setTimeout(() => {
                    setIsSending(false);
                    setIsReviewModalOpen(false);
                    setReviewMessage('');
                  }, 2000);
                }}
              >
                {isSending ? (
                  <RefreshCcw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Send size={16} />
                    Enviar Solicitud
                  </>
                )}
              </Button>
            </div>
          </ModalContent>
        </Modal>
          </>
        )}
      </PageWrapper>
  );
}

function DeliverableDetailSkeleton() {
  return (
    <div className="flex flex-col md:grid md:grid-cols-12 gap-6 md:gap-8">
      <Skeleton className="h-[520px] md:col-span-7 lg:col-span-8 rounded-[var(--radius-xl)]" />
      <Skeleton className="h-[520px] md:col-span-5 lg:col-span-4 rounded-[var(--radius-xl)]" />
    </div>
  );
}

function DeliverableDetailState({ message }: { message: string }) {
  return (
    <Card className="min-h-[320px] flex items-center justify-center border-[var(--border-subtle)]">
      <p className="text-sm font-bold text-[var(--text-muted)]">{message}</p>
    </Card>
  );
}

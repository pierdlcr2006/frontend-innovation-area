import { useEffect, useState } from 'react';
import { 
  Users, 
  Activity, 
  FileText, 
  History
} from 'lucide-react';
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '../ui/Modal';
import { Skeleton } from '../ui/Skeleton';
import { useAuthStore } from '../../store/useAuthStore';
import * as projectsApi from '../../features/admin/api/projectsApi';
import { getInnovationLineLabel } from '../../lib/utils';
import { ProjectFichaTab } from '../admin/ProjectFichaTab';
import { ProjectRoadmapTab } from '../admin/ProjectRoadmapTab';
import { ProjectEvaluacionTab } from '../admin/ProjectEvaluacionTab';
import { ProjectAuditTab } from '../admin/ProjectAuditTab';
import type { 
  AdminProjectDetail, 
  AdminProjectStage, 
  ProjectDocument, 
  ProjectEvaluation, 
  ProjectTimelineEvent, 
  ProjectKpi,
  ProjectComment,
  AdminProjectMember
} from '../../features/admin/types';

function formatDate(value: string | null | undefined) {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

import { ApiClientError } from '../../lib/api';

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Ha ocurrido un error inesperado.';
}

interface AdminProjectDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: AdminProjectDetail | null;
  isLoading: boolean;
  error: string | null;
  isMutating: boolean;
  onChangeStatus: (projectId: string, status: string) => Promise<void>;
  onAddStage: (projectId: string, name: string, description: string, orderIndex: number) => Promise<AdminProjectStage>;
  onEvaluate: (projectId: string, score: number, feedback: string) => Promise<ProjectEvaluation>;
  onAddComment: (projectId: string, content: string) => Promise<ProjectComment>;
  onRecordKpi: (projectId: string, name: string, target: number, current: number) => Promise<ProjectKpi>;
  onAssignMentor: (projectId: string, mentorUserId: string) => Promise<AdminProjectDetail>;
  onAddMember: (projectId: string, fullName: string, email: string, role: string) => Promise<AdminProjectMember>;
  onRemoveMember: (projectId: string, userId: string) => Promise<void>;
  fetchStages: (projectId: string) => Promise<AdminProjectStage[]>;
  fetchDocuments: (projectId: string) => Promise<ProjectDocument[]>;
  fetchEvaluations: (projectId: string) => Promise<ProjectEvaluation[]>;
  fetchTimeline: (projectId: string) => Promise<ProjectTimelineEvent[]>;
  fetchKpis: (projectId: string) => Promise<ProjectKpi[]>;
}

const statusOptions = [
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'SUBMITTED', label: 'Presentado' },
  { value: 'IN_REVIEW', label: 'En revisión' },
  { value: 'APPROVED', label: 'Aprobado' },
  { value: 'REJECTED', label: 'Rechazado' },
  { value: 'INCUBATION', label: 'En incubación' },
  { value: 'COMPLETED', label: 'Completado' },
  { value: 'ARCHIVED', label: 'Archivado' }
];

export function AdminProjectDetailModal({
  open,
  onOpenChange,
  project,
  isLoading,
  error,
  isMutating: _isMutating,
  onChangeStatus,
  onAddStage,
  onEvaluate,
  onAddComment,
  onRecordKpi,
  onAssignMentor,
  onAddMember,
  onRemoveMember,
  fetchStages,
  fetchDocuments,
  fetchEvaluations,
  fetchTimeline,
  fetchKpis
}: AdminProjectDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'ficha' | 'roadmap' | 'evaluacion' | 'auditoria'>('ficha');
  
  // Tab Datasets
  const [stages, setStages] = useState<AdminProjectStage[]>([]);
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [evaluations, setEvaluations] = useState<ProjectEvaluation[]>([]);
  const [timeline, setTimeline] = useState<ProjectTimelineEvent[]>([]);
  const [kpis, setKpis] = useState<ProjectKpi[]>([]);
  const [comments, setComments] = useState<ProjectComment[]>([]);
  
  const [loadingTab, setLoadingTab] = useState(false);
  const [statusPending, setStatusPending] = useState(false);

  // Form states
  const [kpiName, setKpiName] = useState('');
  const [kpiTarget, setKpiTarget] = useState('');
  const [kpiCurrent, setKpiCurrent] = useState('');
  const [kpiPending, setKpiPending] = useState(false);

  const [stageName, setStageName] = useState('');
  const [stageDesc, setStageDesc] = useState('');
  const [stageOrder, setStageOrder] = useState('');
  const [stagePending, setStagePending] = useState(false);

  const [evalScore, setEvalScore] = useState('');
  const [evalFeedback, setEvalFeedback] = useState('');
  const [evalPending, setEvalPending] = useState(false);

  const [commentText, setCommentText] = useState('');
  const [commentPending, setCommentPending] = useState(false);

  // New States and Handlers for Mentor & Members
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('Integrante');
  const [memberPending, setMemberPending] = useState(false);
  const [mentorPending, setMentorPending] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || memberPending || !memberName || !memberEmail || !memberRole) return;
    setMemberPending(true);
    setLocalError(null);
    try {
      const freshMember = await onAddMember(project.id, memberName, memberEmail, memberRole);
      if (project) {
        project.members = [...(project.members || []), freshMember];
      }
      setMemberName('');
      setMemberEmail('');
      setMemberRole('Integrante');
    } catch (err) {
      setLocalError(getErrorMessage(err));
    } finally {
      setMemberPending(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!project || memberPending) return;
    if (!window.confirm("¿Estás seguro de que deseas remover a este integrante de este proyecto?")) return;
    setMemberPending(true);
    setLocalError(null);
    try {
      await onRemoveMember(project.id, userId);
      if (project) {
        project.members = (project.members || []).filter(m => m.userId !== userId && m.id !== userId);
      }
    } catch (err) {
      setLocalError(getErrorMessage(err));
    } finally {
      setMemberPending(false);
    }
  };

  const handleAssignMentor = async (mentorUserId: string) => {
    if (!project || mentorPending) return;
    setMentorPending(true);
    setLocalError(null);
    try {
      await onAssignMentor(project.id, mentorUserId);
    } catch (err) {
      setLocalError(getErrorMessage(err));
    } finally {
      setMentorPending(false);
    }
  };


  // Load active tab datasets with a debounced loading state to avoid flashing
  useEffect(() => {
    if (!project || !open) return;

    let active = true;
    let loadingTimeout: ReturnType<typeof setTimeout> | null = null;

    const loadTabData = async () => {
      // Check if we already have data loaded for the active tab to avoid layout flashing
      const hasData = 
        (activeTab === 'ficha' && kpis.length > 0) ||
        (activeTab === 'roadmap' && stages.length > 0) ||
        (activeTab === 'evaluacion' && (documents.length > 0 || evaluations.length > 0 || comments.length > 0)) ||
        (activeTab === 'auditoria' && timeline.length > 0);

      // Only show the skeleton loader if the request takes longer than 120ms
      if (!hasData) {
        loadingTimeout = setTimeout(() => {
          if (active) setLoadingTab(true);
        }, 120);
      }

      try {
        if (activeTab === 'ficha') {
          const fetchedKpis = await fetchKpis(project.id);
          if (active) setKpis(fetchedKpis);
        } else if (activeTab === 'roadmap') {
          const fetchedStages = await fetchStages(project.id);
          if (active) setStages(fetchedStages);
        } else if (activeTab === 'evaluacion') {
          const docs = await fetchDocuments(project.id);
          const evals = await fetchEvaluations(project.id);
          const accessToken = useAuthStore.getState().session?.accessToken ?? null;
          const apiComments = await projectsApi.listProjectComments(accessToken, project.id);
          if (active) {
            setDocuments(docs);
            setEvaluations(evals);
            setComments(apiComments);
          }
        } else if (activeTab === 'auditoria') {
          const audit = await fetchTimeline(project.id);
          if (active) setTimeline(audit);
        }
      } catch (err) {
        console.error("Error loading tab dataset:", err);
      } finally {
        if (loadingTimeout) clearTimeout(loadingTimeout);
        if (active) setLoadingTab(false);
      }
    };

    void loadTabData();

    return () => {
      active = false;
      if (loadingTimeout) clearTimeout(loadingTimeout);
    };
  }, [activeTab, project?.id, open, fetchStages, fetchDocuments, fetchEvaluations, fetchTimeline, fetchKpis]);

  // Reset tab and clear cached datasets on project switch or close
  useEffect(() => {
    if (!open) {
      setActiveTab('ficha');
      setLocalError(null);
    }
    // Clear datasets to prevent showing stale project data next time
    setStages([]);
    setDocuments([]);
    setEvaluations([]);
    setTimeline([]);
    setKpis([]);
    setComments([]);
  }, [open, project?.id]);

  useEffect(() => {
    setLocalError(null);
  }, [activeTab]);

  if (!open) return null;

  const handleStatusChange = async (newStatus: string) => {
    if (!project || statusPending) return;
    setStatusPending(true);
    setLocalError(null);
    try {
      await onChangeStatus(project.id, newStatus);
    } catch (err) {
      setLocalError(getErrorMessage(err));
    } finally {
      setStatusPending(false);
    }
  };

  const handleAddKpi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || kpiPending || !kpiName || !kpiTarget || !kpiCurrent) return;
    setKpiPending(true);
    setLocalError(null);
    try {
      const freshKpi = await onRecordKpi(project.id, kpiName, parseFloat(kpiTarget), parseFloat(kpiCurrent));
      setKpis(prev => [...prev, freshKpi]);
      setKpiName('');
      setKpiTarget('');
      setKpiCurrent('');
    } catch (err) {
      setLocalError(getErrorMessage(err));
    } finally {
      setKpiPending(false);
    }
  };

  const handleAddStage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || stagePending || !stageName || !stageOrder) return;
    setStagePending(true);
    setLocalError(null);
    try {
      const freshStage = await onAddStage(project.id, stageName, stageDesc, parseInt(stageOrder));
      setStages(prev => [...prev, freshStage].sort((a, b) => a.orderIndex - b.orderIndex));
      setStageName('');
      setStageDesc('');
      setStageOrder('');
    } catch (err) {
      setLocalError(getErrorMessage(err));
    } finally {
      setStagePending(false);
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || evalPending || !evalScore || !evalFeedback) return;
    setEvalPending(true);
    setLocalError(null);
    try {
      const freshEval = await onEvaluate(project.id, parseFloat(evalScore), evalFeedback);
      setEvaluations(prev => [freshEval, ...prev]);
      setEvalScore('');
      setEvalFeedback('');
    } catch (err) {
      setLocalError(getErrorMessage(err));
    } finally {
      setEvalPending(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || commentPending || !commentText) return;
    setCommentPending(true);
    setLocalError(null);
    try {
      const freshComment = await onAddComment(project.id, commentText);
      setComments(prev => [...prev, freshComment]);
      setCommentText('');
    } catch (err) {
      setLocalError(getErrorMessage(err));
    } finally {
      setCommentPending(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-4xl h-[90vh] md:h-[85vh] max-h-[92vh] overflow-hidden bg-[var(--surface-base)] text-[var(--text-primary)] border border-[var(--border-default)] p-6 rounded-[var(--radius-xl)] shadow-[var(--shadow-modal)] focus:outline-none pr-12 flex flex-col">
        {isLoading || !project ? (
          <div className="space-y-6 py-6">
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-[var(--radius-lg)]" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-[200px] rounded-[var(--radius-xl)]" />
          </div>
        ) : error ? (
          <div className="text-center py-10">
            <p className="text-red-500 font-bold text-lg">Error cargando el proyecto</p>
            <p className="text-sm text-[var(--text-muted)] mt-1">{error}</p>
          </div>
        ) : (
          <div className="flex flex-col h-full overflow-hidden">
            {/* Modal Header */}
            <ModalHeader className="border-b border-[var(--border-subtle)] pb-4 mb-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                  <ModalTitle className="text-xl font-black text-[var(--text-primary)] leading-tight">
                    {project.name}
                  </ModalTitle>
                  <ModalDescription className="text-xs text-[var(--text-muted)] mt-1 font-medium">
                    ID Proyecto: <span className="font-mono">{project.id}</span> · Línea: <span className="font-bold">{getInnovationLineLabel(project.innovationLineId)}</span>
                  </ModalDescription>
                </div>
                
                {/* Status Selector */}
                <div className="flex items-center gap-2 shrink-0 md:pr-4">
                  <span className="text-xs font-bold text-[var(--text-muted)]">Estado:</span>
                  <select
                    value={project.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    disabled={statusPending}
                    className="h-9 px-3 text-xs font-bold uppercase rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)] focus:outline-none focus:border-[var(--border-accent)] cursor-pointer disabled:opacity-50"
                  >
                    {statusOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                </div>
              </div>
            </ModalHeader>

            {localError && (
              <div className="mb-4 p-4 rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] text-xs font-semibold text-[var(--color-danger)] flex items-center justify-between animate-fade-in shrink-0">
                <span>{localError}</span>
                <button 
                  type="button" 
                  onClick={() => setLocalError(null)} 
                  className="ml-2 hover:opacity-80 active:scale-95 font-bold uppercase tracking-wider text-[var(--color-danger)] shrink-0"
                >
                  Desechar
                </button>
              </div>
            )}

            <div className="flex flex-col md:flex-row flex-1 overflow-hidden gap-6">
              {/* Tab Navigation Sidebar */}
              <div className="flex md:flex-col border-b md:border-b-0 md:border-r border-[var(--border-default)] pb-4 md:pb-0 md:pr-6 shrink-0 md:w-52 gap-1 overflow-x-auto md:overflow-x-visible select-none custom-scrollbar">
                <TabButton active={activeTab === 'ficha'} onClick={() => setActiveTab('ficha')} icon={<Users size={16} />} label="Ficha y KPIs" />
                <TabButton active={activeTab === 'roadmap'} onClick={() => setActiveTab('roadmap')} icon={<Activity size={16} />} label="Roadmap" />
                <TabButton active={activeTab === 'evaluacion'} onClick={() => setActiveTab('evaluacion')} icon={<FileText size={16} />} label="Evaluación" />
                <TabButton active={activeTab === 'auditoria'} onClick={() => setActiveTab('auditoria')} icon={<History size={16} />} label="Bitácora" />
              </div>

              {/* Tab content wrapper */}
              <div className="flex-1 overflow-y-auto pr-1 min-w-0">
              {loadingTab ? (
                <div className="space-y-4 py-4">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : (
                <>
                  {activeTab === 'ficha' && (
                    <ProjectFichaTab
                      project={project}
                      kpis={kpis}
                      mentorPending={mentorPending}
                      memberPending={memberPending}
                      kpiPending={kpiPending}
                      memberName={memberName}
                      setMemberName={setMemberName}
                      memberEmail={memberEmail}
                      setMemberEmail={setMemberEmail}
                      memberRole={memberRole}
                      setMemberRole={setMemberRole}
                      kpiName={kpiName}
                      setKpiName={setKpiName}
                      kpiTarget={kpiTarget}
                      setKpiTarget={setKpiTarget}
                      kpiCurrent={kpiCurrent}
                      setKpiCurrent={setKpiCurrent}
                      handleAssignMentor={handleAssignMentor}
                      handleRemoveMember={handleRemoveMember}
                      handleAddMember={handleAddMember}
                      handleAddKpi={handleAddKpi}
                    />
                  )}

                  {activeTab === 'roadmap' && (
                    <ProjectRoadmapTab
                      stages={stages}
                      stagePending={stagePending}
                      stageName={stageName}
                      setStageName={setStageName}
                      stageDesc={stageDesc}
                      setStageDesc={setStageDesc}
                      stageOrder={stageOrder}
                      setStageOrder={setStageOrder}
                      handleAddStage={handleAddStage}
                      formatDate={formatDate}
                    />
                  )}

                  {activeTab === 'evaluacion' && (
                    <ProjectEvaluacionTab
                      documents={documents}
                      evaluations={evaluations}
                      comments={comments}
                      evalPending={evalPending}
                      evalScore={evalScore}
                      setEvalScore={setEvalScore}
                      evalFeedback={evalFeedback}
                      setEvalFeedback={setEvalFeedback}
                      handleEvaluate={handleEvaluate}
                      commentPending={commentPending}
                      commentText={commentText}
                      setCommentText={setCommentText}
                      handleAddComment={handleAddComment}
                      formatDate={formatDate}
                    />
                  )}

                  {activeTab === 'auditoria' && (
                    <ProjectAuditTab
                      timeline={timeline}
                      formatDate={formatDate}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
      </ModalContent>
    </Modal>
  );
}

/* ─── TabButton Sub-Component ─── */
function TabButton({ 
  active, 
  onClick, 
  icon, 
  label 
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: React.ReactNode; 
  label: string; 
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2.5 px-4 py-3 text-xs font-bold transition-all duration-300 ease-out shrink-0 text-left border-b-2 md:border-b-0 md:border-l-2 rounded-t-[var(--radius-md)] md:rounded-t-none md:rounded-r-[var(--radius-md)] w-auto md:w-full ${
        active 
          ? 'border-[var(--color-brand-500)] text-[var(--text-primary)] bg-[var(--surface-subtle)]/50' 
          : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]/20'
      }`}
    >
      <span className={`transition-colors duration-300 ${active ? 'text-[var(--color-brand-500)]' : 'text-[var(--text-muted)]'}`}>
        {icon}
      </span>
      {label}
    </button>
  );
}

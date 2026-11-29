import { useLocation } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { AdminProjectDocumentsPanel } from '../../components/admin/AdminProjectDocumentsPanel';
import { useAdminProjects } from '../../hooks/admin/useAdminProjects';
import { useProjectDocuments } from '@presentation/hooks/projects/useProjectDocuments';
import type { AdminProjectSummary } from '@domain';
import type { AdminProjectSearchParams } from '@application/dtos';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

export function AdminProjectDocumentsPage() {
  const [projectSearch, setProjectSearch] = useState('');
  const { state } = useLocation();
  const initialProject = (state as { project?: AdminProjectSummary } | null)?.project ?? null;
  const [selectedProject, setSelectedProject] = useState<AdminProjectSummary | null>(initialProject);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const filters = useMemo<AdminProjectSearchParams>(() => ({
    page: 0,
    size: 30,
    sort: 'updatedAt,desc',
    search: projectSearch,
  }), [projectSearch]);

  const projects = useAdminProjects(filters);
  const documents = useProjectDocuments(selectedProject?.id);
  const firstProject = projects.page.content[0];
  useEffect(() => {
    if (!selectedProject && firstProject) setSelectedProject(firstProject);
  }, [selectedProject, firstProject]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  // Listen for onboarding selection events
  useEffect(() => {
    const handleSelectFirst = async () => {
      const firstProject = projects.page?.content?.[0];
      if (firstProject) {
        setSelectedProject(firstProject);
        await projects.selectProject(firstProject.id);
      }
    };

    const handleClear = () => {
      setSelectedProject(null);
      projects.clearSelectedProject();
    };

    window.addEventListener('cdi:onboarding:documents-select-first-project', handleSelectFirst);
    window.addEventListener('cdi:onboarding:documents-clear-selection', handleClear);
    return () => {
      window.removeEventListener('cdi:onboarding:documents-select-first-project', handleSelectFirst);
      window.removeEventListener('cdi:onboarding:documents-clear-selection', handleClear);
    };
  }, [projects]);

  const handleUploadDocument = async (file: File, documentType: string) => {
    try {
      const document = await documents.uploadDocument(file, documentType);
      if (document) {
        setFeedback({ type: 'success', message: 'Documento subido y registrado correctamente.' });
      }
      return document;
    } catch {
      setFeedback({ type: 'error', message: 'No pudimos subir el documento. Revisa el archivo e intentalo de nuevo.' });
      return null;
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    try {
      await documents.deleteDocument(documentId);
      setFeedback({ type: 'success', message: 'Documento eliminado correctamente.' });
    } catch {
      setFeedback({ type: 'error', message: 'No pudimos eliminar el documento seleccionado.' });
    }
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Documentos', active: true },
      ]}
      className="min-h-full max-w-none space-y-4 bg-[var(--surface-base)] pb-20"
    >
      {documents.error && !feedback && <FeedbackAlert type="error" message={documents.error} />}
      {feedback && (
        <FeedbackAlert
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <AdminProjectDocumentsPanel
        projects={projects.page.content}
        selectedProject={selectedProject}
        documents={documents.documents}
        projectSearch={projectSearch}
        isLoadingProjects={projects.isLoading}
        isLoadingDocuments={documents.isLoading}
        isMutating={documents.isMutating}
        onProjectSearchChange={setProjectSearch}
        onSelectProject={setSelectedProject}
        onUploadDocument={handleUploadDocument}
        onDeleteDocument={handleDeleteDocument}
      />
    </PageWrapper>
  );
}

export default AdminProjectDocumentsPage;

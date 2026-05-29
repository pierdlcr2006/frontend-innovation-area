import { useEffect, useMemo, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
import { AdminProjectDocumentsPanel } from '../../../components/admin/AdminProjectDocumentsPanel';
import { useAdminProjects } from '../hooks/useAdminProjects';
import { useAdminProjectDocuments } from '../hooks/useAdminProjectDocuments';
import type { AdminProjectSearchParams, AdminProjectSummary } from '../types';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

export function AdminProjectDocumentsPage() {
  const [projectSearch, setProjectSearch] = useState('');
  const [selectedProject, setSelectedProject] = useState<AdminProjectSummary | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;

  const filters = useMemo<AdminProjectSearchParams>(() => ({
    page: 0,
    size: 30,
    sort: 'updatedAt,desc',
    search: projectSearch,
  }), [projectSearch]);

  const projects = useAdminProjects(filters);
  const documents = useAdminProjectDocuments(selectedProject?.id);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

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
        { label: 'Consola de Control', href: '/dashboard' },
        { label: 'Proyectos', href: '/admin/projects' },
        { label: 'Documentos', active: true },
      ]}
      className="pb-20 space-y-4"
    >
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
        isCompact={isNarrow}
        onProjectSearchChange={setProjectSearch}
        onSelectProject={setSelectedProject}
        onUploadDocument={handleUploadDocument}
        onDeleteDocument={handleDeleteDocument}
      />
    </PageWrapper>
  );
}

export default AdminProjectDocumentsPage;

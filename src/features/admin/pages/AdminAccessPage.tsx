import { useEffect, useState } from 'react';
import { AdminAccessRolesPanel } from '../../../components/admin/AdminAccessRolesPanel';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
import { useAccessManagement } from '../hooks/useAccessManagement';

export function AdminAccessPage() {
  const access = useAccessManagement();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSave = async () => {
    try {
      await access.saveSelectedRole();
      setFeedback({ type: 'success', message: 'Permisos del rol actualizados correctamente.' });
    } catch {
      setFeedback({ type: 'error', message: access.error ?? 'No se pudieron guardar los permisos del rol.' });
    }
  };

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Consola de Control', href: '/dashboard' },
        { label: 'Roles y permisos', active: true },
      ]}
      className="pb-20"
    >
      {(feedback || access.error) && (
        <FeedbackAlert
          type={feedback?.type ?? 'error'}
          message={feedback?.message ?? access.error ?? 'No pudimos completar la operación.'}
          onDismiss={() => {
            setFeedback(null);
            access.clearError?.();
          }}
        />
      )}

      <AdminAccessRolesPanel access={access} onSave={handleSave} />
    </PageWrapper>
  );
}

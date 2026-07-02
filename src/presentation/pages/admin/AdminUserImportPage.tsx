import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Download, Upload } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { CancelButton } from '../../components/ui/CancelButton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { Loading } from '../../components/ui/Spinner';
import { AdminDataTable, AdminDataTableFooter } from '../../components/admin/AdminTable';
import { UserImportBatchStatusBadge, UserImportRowStatusBadge } from '../../components/admin/AdminStatusBadge';
import { useAdminUserImport } from '../../hooks/admin/useAdminUserImport';
import { useUserImportTrackerStore } from '@infrastructure/store/useUserImportTrackerStore';
import type { UserImportRow, UserImportRowError } from '@domain';

const ROWS_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

// Los errores de validación ya llegan en español; los de creación ("system") son
// texto crudo de excepción de base de datos y deben traducirse a algo legible.
function formatRowError(error: UserImportRowError): string {
  if (error.field !== 'system') return error.message;
  const raw = error.message.toLowerCase();
  if (raw.includes('dni') || raw.includes('unique') || raw.includes('duplicate')) {
    return 'No se pudo crear: el DNI o correo ya está registrado.';
  }
  return 'No se pudo crear el usuario. Intenta de nuevo o contacta a soporte.';
}

export function AdminUserImportPage() {
  const navigate = useNavigate();
  const { batchId } = useParams<{ batchId: string }>();
  const importState = useAdminUserImport();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [rowsSize, setRowsSize] = useState(10);

  useEffect(() => {
    if (batchId) void importState.loadBatch(batchId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId]);

  const handleValidate = async () => {
    if (!selectedFile) return;
    await importState.validate(selectedFile);
  };

  const handleConfirm = async () => {
    try {
      const batch = await importState.confirm();
      if (!batch) return;
      // El progreso se muestra en la notificación flotante (UserImportProgressStack),
      // lo que permite seguir usando la interfaz mientras el batch procesa en segundo plano.
      useUserImportTrackerStore.getState().trackBatch(batch);
      navigate('/admin/users', {
        state: { feedback: { type: 'success', message: 'La importación fue confirmada. Los usuarios se están creando en segundo plano.' } },
      });
    } catch {
      // El error ya queda expuesto en importState.error
    }
  };

  const pageTitle = batchId
    ? 'Detalle de importación'
    : { upload: 'Importar usuarios', review: 'Revisar importación' }[importState.step];

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Gestión de usuarios', href: '/admin/users' },
        { label: pageTitle, active: true },
      ]}
      className="pb-20"
    >
      {importState.error && (
        <FeedbackAlert type="error" message={importState.error} onDismiss={importState.clearError} />
      )}

      {batchId && importState.isLoadingBatch && !importState.batch && (
        <Loading message="Cargando importación..." />
      )}

      {importState.step === 'upload' && !batchId && (
        <div className="flex flex-col gap-[var(--space-5)]">
          <Card className="space-y-[var(--space-3)]">
            <p className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">1. Descarga la plantilla</p>
            <p className="text-sm text-[var(--text-muted)]">
              Usa el formato oficial para asegurar que las columnas coincidan con lo que espera el sistema.
            </p>
            <Button
              type="button"
              variant="outlined"
              disabled={!importState.capabilities.canDownloadTemplate || importState.isDownloadingTemplate}
              onClick={importState.downloadTemplate}
              className="h-10 border-transparent px-5 text-xs font-bold shadow-[var(--shadow-card)]"
            >
              <Download size={16} aria-hidden="true" />
              {importState.isDownloadingTemplate ? 'Descargando...' : 'Descargar plantilla Excel'}
            </Button>
          </Card>

          <Card className="space-y-[var(--space-3)]">
            <p className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">2. Sube el archivo completado</p>
            <p className="text-sm text-[var(--text-muted)]">
              Solo se aceptan archivos .xlsx basados en la plantilla oficial.
            </p>

            <div className="flex flex-col gap-[var(--space-3)] sm:flex-row sm:items-center">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx"
                className="hidden"
                onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
              />
              <Button
                type="button"
                variant="outlined"
                onClick={() => fileInputRef.current?.click()}
                className="h-10 border-transparent px-5 text-xs font-bold shadow-[var(--shadow-card)]"
              >
                <Upload size={16} aria-hidden="true" />
                Elegir archivo
              </Button>
              <span className="text-sm font-semibold text-[var(--color-brand-500)]">
                {selectedFile ? selectedFile.name : 'Ningún archivo seleccionado'}
              </span>
            </div>
          </Card>

          <div className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:items-center sm:justify-end">
            <CancelButton
              onClick={() => navigate('/admin/users')}
              className="h-10 px-5 text-xs font-bold shadow-[var(--shadow-card)]"
            />
            <Button
              type="button"
              variant="navy"
              disabled={!selectedFile || !importState.capabilities.canValidate || importState.isValidating}
              onClick={handleValidate}
              className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
            >
              {importState.isValidating ? 'Validando...' : 'Validar archivo'}
            </Button>
          </div>
        </div>
      )}

      {importState.step === 'review' && importState.batch && (
        <div className="flex flex-col gap-[var(--space-5)]">
          <div className="grid grid-cols-2 gap-[var(--space-3)] sm:grid-cols-4">
            <SummaryStat label="Total" value={importState.batch.totalRows} />
            <SummaryStat label="Válidas" value={importState.batch.validRows} tone="success" />
            <SummaryStat label="Inválidas" value={importState.batch.invalidRows} tone="danger" />
            <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-4)] py-[var(--space-3)] shadow-[var(--shadow-xs)]">
              <p className="text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">Estado</p>
              <div className="mt-[var(--space-1)]">
                <UserImportBatchStatusBadge status={importState.batch.status} />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <AdminDataTable<UserImportRow>
              items={importState.rows?.content ?? []}
              isLoading={importState.isLoadingRows}
              getRowKey={(row) => row.id}
              cardClassName="min-w-[860px]"
              gridTemplateColumns="60px minmax(150px,1fr) minmax(190px,1.2fr) 100px 120px minmax(220px,1.4fr)"
              columns={[
                { key: 'row', header: 'Fila', render: (row) => <span className="text-xs font-black text-[var(--text-primary)]">{row.rowNumber}</span> },
                { key: 'name', header: 'Nombre', render: (row) => <span className="text-sm font-semibold text-[var(--text-primary)] break-words">{row.firstName} {row.lastName}</span> },
                { key: 'email', header: 'Correo', render: (row) => <span className="text-xs font-semibold text-[var(--text-secondary)] break-all">{row.institutionalEmail}</span> },
                { key: 'type', header: 'Tipo', render: (row) => <span className="text-xs font-bold text-[var(--text-secondary)]">{row.userType}</span> },
                {
                  key: 'status',
                  header: 'Estado',
                  render: (row) => <UserImportRowStatusBadge status={row.status} size="sm" />,
                },
                {
                  key: 'errors',
                  header: 'Errores',
                  render: (row) => (
                    row.errors.length > 0
                      ? <span className="block text-xs font-semibold leading-relaxed text-[var(--color-danger)] break-words">{row.errors.map(formatRowError).join(' · ')}</span>
                      : <span className="text-xs text-[var(--text-muted)]">—</span>
                  ),
                },
              ]}
              footer={importState.rows && (
                <AdminDataTableFooter
                  label="filas"
                  totalItems={importState.rows.totalElements}
                  page={importState.rows.page}
                  size={importState.rows.size}
                  totalPages={importState.rows.totalPages}
                  first={importState.rows.first}
                  last={importState.rows.last}
                  isLoading={importState.isLoadingRows}
                  onPageChange={(page) => importState.loadRows(importState.batch!.id, page, rowsSize)}
                  pageSizeOptions={ROWS_PAGE_SIZE_OPTIONS}
                  onSizeChange={(size) => {
                    setRowsSize(size);
                    importState.loadRows(importState.batch!.id, 0, size);
                  }}
                />
              )}
            />
          </div>

          <div className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:items-center sm:justify-end">
            {importState.batch.status === 'VALIDATED' ? (
              <>
                <CancelButton
                  onClick={() => navigate('/admin/users')}
                  className="h-10 px-5 text-xs font-bold shadow-[var(--shadow-card)]"
                />
                <Button
                  type="button"
                  variant="navy"
                  disabled={!importState.capabilities.canConfirm || importState.isConfirming}
                  onClick={handleConfirm}
                  className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
                >
                  {importState.isConfirming ? 'Confirmando...' : 'Confirmar importación'}
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="navy"
                onClick={() => navigate('/admin/users')}
                className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
              >
                Volver a usuarios
              </Button>
            )}
          </div>
        </div>
      )}

    </PageWrapper>
  );
}

function SummaryStat({ label, value, tone }: { label: string; value: number | string; tone?: 'success' | 'danger' }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-4)] py-[var(--space-3)] shadow-[var(--shadow-xs)]">
      <p className="text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">{label}</p>
      <p
        className={[
          'text-xl font-black',
          tone === 'success' ? 'text-[var(--color-success)]' : tone === 'danger' ? 'text-[var(--color-danger)]' : 'text-[var(--text-primary)]',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  );
}

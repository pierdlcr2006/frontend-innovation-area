import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Loader2, Upload, CheckCircle2, XCircle } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { CancelButton } from '../../components/ui/CancelButton';
import { Badge } from '../../components/ui/Badge';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { AdminDataTable, AdminDataTableFooter } from '../../components/admin/AdminTable';
import { useAdminUserImport } from '../../hooks/admin/useAdminUserImport';
import type { UserImportBatchStatus, UserImportRow, UserImportRowStatus } from '@domain';

const ROWS_PAGE_SIZE = 10;

const BATCH_STATUS_LABELS: Record<UserImportBatchStatus, { label: string; variant: 'info' | 'warning' | 'success' | 'danger' }> = {
  VALIDATED: { label: 'Validado', variant: 'info' },
  PROCESSING: { label: 'Procesando', variant: 'warning' },
  COMPLETED: { label: 'Completado', variant: 'success' },
  COMPLETED_WITH_ERRORS: { label: 'Completado con errores', variant: 'warning' },
  FAILED: { label: 'Falló', variant: 'danger' },
};

const ROW_STATUS_LABELS: Record<UserImportRowStatus, { label: string; variant: 'info' | 'warning' | 'success' | 'danger' }> = {
  VALID: { label: 'Válido', variant: 'info' },
  INVALID: { label: 'Inválido', variant: 'danger' },
  CREATED: { label: 'Creado', variant: 'success' },
  FAILED: { label: 'Falló', variant: 'danger' },
  SKIPPED: { label: 'Omitido', variant: 'warning' },
};

export function AdminUserImportPage() {
  const navigate = useNavigate();
  const importState = useAdminUserImport();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleValidate = async () => {
    if (!selectedFile) return;
    await importState.validate(selectedFile);
  };

  const handleConfirm = async () => {
    try {
      await importState.confirm();
    } catch {
      // El error ya queda expuesto en importState.error
    }
  };

  const handleFinish = () => {
    navigate('/admin/users', {
      state: { feedback: { type: 'success', message: 'La importación fue confirmada. Los usuarios se están creando en segundo plano.' } },
    });
  };

  const pageInfo = {
    upload: {
      title: 'Importar usuarios',
      description: 'Descarga la plantilla oficial, complétala y súbela para validar los datos antes de crear los usuarios.',
    },
    review: {
      title: 'Revisar importación',
      description: 'Verifica el resumen y las filas detectadas antes de confirmar la creación de usuarios.',
    },
    result: {
      title: 'Importación en curso',
      description: 'La creación de usuarios se ejecuta en segundo plano. Puedes salir de esta vista y revisar el resultado más tarde.',
    },
  }[importState.step];

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Gestión de usuarios', href: '/admin/users' },
        { label: pageInfo.title, active: true },
      ]}
      className="pb-20"
    >
      {importState.error && (
        <FeedbackAlert type="error" message={importState.error} onDismiss={importState.clearError} />
      )}

      <Card className="mb-[var(--space-5)] space-y-[var(--space-1)]">
        <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">{pageInfo.title}</h2>
        <p className="text-sm text-[var(--text-muted)]">{pageInfo.description}</p>
      </Card>

      {importState.step === 'upload' && (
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
              className="h-10 px-5 text-xs font-bold"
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
                className="h-10 px-5 text-xs font-bold"
              >
                <Upload size={16} aria-hidden="true" />
                Elegir archivo
              </Button>
              <span className="text-sm text-[var(--text-muted)]">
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
            <SummaryStat label="Estado" value={BATCH_STATUS_LABELS[importState.batch.status]?.label ?? importState.batch.status} isText />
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
                  render: (row) => {
                    const info = ROW_STATUS_LABELS[row.status];
                    return <Badge variant={info?.variant ?? 'neutral'} appearance="feedback" size="sm">{info?.label ?? row.status}</Badge>;
                  },
                },
                {
                  key: 'errors',
                  header: 'Errores',
                  render: (row) => (
                    row.errors.length > 0
                      ? <span className="block text-xs font-semibold leading-relaxed text-[var(--color-danger)] break-words">{row.errors.map((e) => e.message).join(' · ')}</span>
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
                  onPageChange={(page) => importState.loadRows(importState.batch!.id, page, ROWS_PAGE_SIZE)}
                />
              )}
            />
          </div>

          <div className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:items-center sm:justify-end">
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
          </div>
        </div>
      )}

      {importState.step === 'result' && importState.batch && (
        <div className="flex flex-col gap-[var(--space-5)]">
          <Card className="flex flex-col items-center gap-[var(--space-4)] p-[var(--space-6)] text-center">
            {importState.batch.status === 'PROCESSING' ? (
              <>
                <Loader2 size={32} className="animate-spin text-[var(--color-brand-500)]" aria-hidden="true" />
                <p className="text-sm font-bold text-[var(--text-primary)]">Procesando importación en segundo plano...</p>
              </>
            ) : importState.batch.status === 'FAILED' ? (
              <>
                <XCircle size={32} className="text-[var(--color-danger)]" aria-hidden="true" />
                <p className="text-sm font-bold text-[var(--text-primary)]">La importación falló.</p>
                {importState.batch.errorMessage && (
                  <p className="text-xs text-[var(--text-muted)]">{importState.batch.errorMessage}</p>
                )}
              </>
            ) : (
              <>
                <CheckCircle2 size={32} className="text-[var(--color-success)]" aria-hidden="true" />
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {BATCH_STATUS_LABELS[importState.batch.status]?.label ?? importState.batch.status}
                </p>
              </>
            )}
            <div className="grid grid-cols-2 gap-[var(--space-3)]">
              <SummaryStat label="Creados" value={importState.batch.createdRows} tone="success" />
              <SummaryStat label="Fallidos" value={importState.batch.failedRows} tone="danger" />
            </div>
          </Card>

          <div className="flex justify-end">
            <Button
              type="button"
              variant="navy"
              onClick={handleFinish}
              className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
            >
              Volver a usuarios
            </Button>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}

function SummaryStat({ label, value, tone, isText }: { label: string; value: number | string; tone?: 'success' | 'danger'; isText?: boolean }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-4)] py-[var(--space-3)] shadow-[var(--shadow-xs)]">
      <p className="text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">{label}</p>
      <p
        className={[
          isText ? 'text-sm' : 'text-xl',
          'font-black',
          tone === 'success' ? 'text-[var(--color-success)]' : tone === 'danger' ? 'text-[var(--color-danger)]' : 'text-[var(--text-primary)]',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  );
}

import { useCallback, useMemo, useState } from 'react';
import { translateUserImportError } from '@shared/errorMessages';
import { USER_IMPORT_PERMISSIONS } from '@shared/roles';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';
import type { PageResponse } from '@shared/pagination';
import type { UserImportBatch, UserImportRow } from '@domain';

type ImportStep = 'upload' | 'review';

type ImportState = {
  step: ImportStep;
  batch: UserImportBatch | null;
  rows: PageResponse<UserImportRow> | null;
  isDownloadingTemplate: boolean;
  isValidating: boolean;
  isLoadingRows: boolean;
  isConfirming: boolean;
  isLoadingBatch: boolean;
  error: string | null;
};

export function useAdminUserImport() {
  const grantedPermissions = useAuthStore((state) => state.session?.user.permissions ?? []);
  const [state, setState] = useState<ImportState>({
    step: 'upload',
    batch: null,
    rows: null,
    isDownloadingTemplate: false,
    isValidating: false,
    isLoadingRows: false,
    isConfirming: false,
    isLoadingBatch: false,
    error: null,
  });

  const capabilities = useMemo(() => {
    const grants = new Set(grantedPermissions);
    return {
      canDownloadTemplate: grants.has(USER_IMPORT_PERMISSIONS.template),
      canRead: grants.has(USER_IMPORT_PERMISSIONS.read),
      canValidate: grants.has(USER_IMPORT_PERMISSIONS.validate),
      canConfirm: grants.has(USER_IMPORT_PERMISSIONS.confirm),
    };
  }, [grantedPermissions]);

  const downloadTemplate = useCallback(async () => {
    setState((current) => ({ ...current, isDownloadingTemplate: true, error: null }));
    try {
      const blob = await container.users.imports.downloadTemplate.execute();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'plantilla-usuarios.xlsx';
      link.click();
      URL.revokeObjectURL(url);
      setState((current) => ({ ...current, isDownloadingTemplate: false }));
    } catch (error) {
      setState((current) => ({ ...current, isDownloadingTemplate: false, error: translateUserImportError(error, 'template') }));
    }
  }, []);

  const loadRows = useCallback(async (batchId: string, page: number, size = 10) => {
    setState((current) => ({ ...current, isLoadingRows: true }));
    try {
      const rows = await container.users.imports.listRows.execute(batchId, page, size);
      setState((current) => ({ ...current, rows, isLoadingRows: false }));
    } catch (error) {
      setState((current) => ({ ...current, isLoadingRows: false, error: translateUserImportError(error, 'validate') }));
    }
  }, []);

  const loadBatch = useCallback(async (batchId: string) => {
    setState((current) => ({ ...current, isLoadingBatch: true, error: null }));
    try {
      const batch = await container.users.imports.getBatch.execute(batchId);
      setState((current) => ({ ...current, batch, step: 'review', isLoadingBatch: false }));
      void loadRows(batch.id, 0);
      return batch;
    } catch (error) {
      setState((current) => ({ ...current, isLoadingBatch: false, error: translateUserImportError(error, 'validate') }));
      return null;
    }
  }, [loadRows]);

  const validate = useCallback(async (file: File) => {
    setState((current) => ({ ...current, isValidating: true, error: null }));
    try {
      const batch = await container.users.imports.validate.execute(file);
      setState((current) => ({ ...current, batch, step: 'review', isValidating: false }));
      void loadRows(batch.id, 0);
      return batch;
    } catch (error) {
      setState((current) => ({ ...current, isValidating: false, error: translateUserImportError(error, 'validate') }));
      return null;
    }
  }, [loadRows]);

  const confirm = useCallback(async () => {
    if (!state.batch) return null;
    setState((current) => ({ ...current, isConfirming: true, error: null }));
    try {
      const batch = await container.users.imports.confirm.execute(state.batch.id);
      setState((current) => ({ ...current, batch, isConfirming: false }));
      return batch;
    } catch (error) {
      setState((current) => ({ ...current, isConfirming: false, error: translateUserImportError(error, 'confirm') }));
      throw error;
    }
  }, [state.batch]);

  const reset = useCallback(() => {
    setState({
      step: 'upload',
      batch: null,
      rows: null,
      isDownloadingTemplate: false,
      isValidating: false,
      isLoadingRows: false,
      isConfirming: false,
      isLoadingBatch: false,
      error: null,
    });
  }, []);

  return {
    step: state.step,
    batch: state.batch,
    rows: state.rows,
    isDownloadingTemplate: state.isDownloadingTemplate,
    isValidating: state.isValidating,
    isLoadingRows: state.isLoadingRows,
    isConfirming: state.isConfirming,
    isLoadingBatch: state.isLoadingBatch,
    error: state.error,
    capabilities,
    downloadTemplate,
    validate,
    loadRows,
    loadBatch,
    confirm,
    reset,
    clearError: () => setState((current) => ({ ...current, error: null })),
  };
}

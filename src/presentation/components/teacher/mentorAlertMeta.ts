const TYPE_LABELS: Record<string, string> = {
  OVERDUE_STAGE: 'Hito vencido',
  NO_PROGRESS: 'Sin avances',
  NO_FEEDBACK: 'Sin feedback tuyo',
};

const SEVERITY: Record<string, { label: string; variant: 'danger' | 'warning' | 'neutral' }> = {
  HIGH: { label: 'Alta', variant: 'danger' },
  MEDIUM: { label: 'Media', variant: 'warning' },
  LOW: { label: 'Baja', variant: 'neutral' },
};

export const alertTypeLabel = (type: string): string => TYPE_LABELS[type] ?? type;

export const alertSeverityMeta = (severity: string): { label: string; variant: 'danger' | 'warning' | 'neutral' } =>
  SEVERITY[severity] ?? { label: severity, variant: 'neutral' };

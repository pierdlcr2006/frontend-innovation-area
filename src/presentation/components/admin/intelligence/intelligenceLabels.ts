// Etiquetas en español para los enums del backend de Project Intelligence.

const SOURCE_TYPE_LABELS: Record<string, string> = {
  PROJECT_CORE: 'Ficha del proyecto',
  PROJECT_DOCUMENT: 'Documento',
  PROJECT_DOCUMENT_PDF: 'Documento PDF',
  PROJECT_STAGE: 'Etapa',
  PROJECT_KPI: 'Indicador (KPI)',
  PROJECT_EVALUATION: 'Evaluación',
  PROJECT_COMMENT: 'Comentario',
};

export function sourceTypeLabel(type: string): string {
  return SOURCE_TYPE_LABELS[type] ?? type;
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

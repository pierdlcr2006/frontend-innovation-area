import { APPLICATION_STATUS_OPTIONS } from '../AdminStatusBadge';
import { CAMPUS_OPTIONS } from '../userFormConfig';

export const REPORT_TYPE_COPY: Record<string, { title: string; metric: string; breakdown: string; supportsCampus: boolean }> = {
  APPLICATIONS: { title: 'Postulaciones', metric: 'postulaciones', breakdown: 'por estado', supportsCampus: true },
  PARTICIPATION: { title: 'Participación', metric: 'participantes', breakdown: 'por sede', supportsCampus: true },
  CALLS: { title: 'Convocatorias', metric: 'convocatorias', breakdown: 'por estado', supportsCampus: false },
  AI_AGENT: { title: 'Agente IA', metric: 'mensajes', breakdown: 'por emisor', supportsCampus: true },
};

const BUCKET_LABELS: Record<string, string> = {
  ...Object.fromEntries(APPLICATION_STATUS_OPTIONS.map((o) => [o.value, o.label])),
  ...Object.fromEntries(CAMPUS_OPTIONS.map((o) => [o.value, o.label])),
  OPEN: 'Abierta',
  CLOSED: 'Cerrada',
  CANCELLED: 'Cancelada',
  PUBLISHED: 'Publicada',
  USER: 'Usuario',
  ASSISTANT: 'Asistente',
  SYSTEM: 'Sistema',
};

export function bucketLabel(label: string | null | undefined): string {
  if (!label) return 'Sin dato';
  return BUCKET_LABELS[label.toUpperCase()] ?? label;
}

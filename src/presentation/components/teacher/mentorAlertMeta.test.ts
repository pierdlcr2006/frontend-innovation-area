import { describe, expect, it } from 'vitest';
import { alertSeverityMeta, alertTypeLabel } from './mentorAlertMeta';

describe('mentorAlertMeta', () => {
  it('traduce los tipos de alerta', () => {
    expect(alertTypeLabel('OVERDUE_STAGE')).toBe('Hito vencido');
    expect(alertTypeLabel('NO_PROGRESS')).toBe('Sin avances');
    expect(alertTypeLabel('NO_FEEDBACK')).toBe('Sin feedback tuyo');
    expect(alertTypeLabel('OTRO')).toBe('OTRO');
  });
  it('mapea la gravedad a etiqueta y variante de insignia', () => {
    expect(alertSeverityMeta('HIGH')).toEqual({ label: 'Alta', variant: 'danger' });
    expect(alertSeverityMeta('MEDIUM')).toEqual({ label: 'Media', variant: 'warning' });
    expect(alertSeverityMeta('LOW')).toEqual({ label: 'Baja', variant: 'neutral' });
    expect(alertSeverityMeta('X')).toEqual({ label: 'X', variant: 'neutral' });
  });
});

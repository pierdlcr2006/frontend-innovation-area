import { describe, expect, it } from 'vitest';
import { markReferralDocx } from './markReferralDocx';

describe('markReferralDocx', () => {
  it('marks an exact quote across styled text and skips missing quotes', () => {
    const result = markReferralDocx('<p><strong>Se revisó</strong> el prototipo.</p>', [
      { severity: 'MEJORA', quote: 'Se revisó el prototipo.', issue: 'Falta el método.', correction: 'Indica cómo se revisó.' },
      { severity: 'ERROR', quote: 'Texto ausente', issue: 'Sin cita.', correction: 'No marcar.' },
    ]);
    const document = new DOMParser().parseFromString(result.html, 'text/html');
    expect([...result.marked]).toEqual([0]);
    expect([...document.querySelectorAll('mark')].map((marker) => marker.textContent).join('')).toBe('Se revisó el prototipo.');
    expect(document.querySelector('strong mark')).not.toBeNull();
    expect(document.querySelector('p')?.textContent).toBe('Se revisó el prototipo.');
  });
});

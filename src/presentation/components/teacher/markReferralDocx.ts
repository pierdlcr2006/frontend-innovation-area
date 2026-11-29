import type { ReferralDocumentFinding } from '@domain';

export const findingStyles = {
  ERROR: { label: 'Error', variant: 'danger', background: '--color-danger-bg', accent: '--color-danger' },
  MEJORA: { label: 'Mejora', variant: 'warning', background: '--color-warning-bg', accent: '--color-warning' },
  VERIFICAR: { label: 'Por verificar', variant: 'neutral', background: '--surface-subtle', accent: '--text-muted' },
} as const;

export function markReferralDocx(html: string, findings: ReferralDocumentFinding[]) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const blocks = [...doc.body.querySelectorAll('p, li, td, th, h1, h2, h3, h4')]
    .filter((block) => !block.querySelector('p, li, td, th, h1, h2, h3, h4'));
  const tokens = getComputedStyle(document.documentElement);
  const marked = new Set<number>();

  findings.forEach((finding, index) => {
    if (!finding.quote) return;
    const pattern = new RegExp(finding.quote.trim().split(/\s+/u)
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+'), 'u');
    for (const block of blocks) {
      const match = pattern.exec(block.textContent ?? '');
      if (!match) continue;
      const start = match.index;
      const end = start + match[0].length;
      const walker = doc.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      const segments: { node: Text; start: number; end: number }[] = [];
      let offset = 0;
      let node = walker.nextNode() as Text | null;
      while (node && offset < end) {
        const nextOffset = offset + node.length;
        if (nextOffset > start && offset < end) {
          segments.push({ node, start: Math.max(0, start - offset), end: Math.min(node.length, end - offset) });
        }
        offset = nextOffset;
        node = walker.nextNode() as Text | null;
      }
      if (!segments.length || segments.some((part) => part.node.parentElement?.closest('mark'))) continue;
      const style = findingStyles[finding.severity];
      for (const segment of segments) {
        const range = doc.createRange();
        range.setStart(segment.node, segment.start);
        range.setEnd(segment.node, segment.end);
        const marker = doc.createElement('mark');
        marker.style.backgroundColor = tokens.getPropertyValue(style.background).trim();
        marker.style.borderBottom = `2px solid ${tokens.getPropertyValue(style.accent).trim()}`;
        marker.style.color = 'inherit';
        marker.title = `${style.label}: ${finding.issue}`;
        range.surroundContents(marker);
      }
      marked.add(index);
      break;
    }
  });

  return { html: marked.size ? `<!doctype html>${doc.documentElement.outerHTML}` : html, marked };
}

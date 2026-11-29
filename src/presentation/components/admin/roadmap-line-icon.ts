const lineIcons: Record<string, string> = {
  SUSTAINABILITY: 'sustainability',
  EDTECH: 'edtech',
  INDUSTRY_4_0: 'industry-4-0',
  ENTREPRENEURSHIP: 'entrepreneurship',
  SOCIAL_INNOVATION: 'social-innovation',
  SOSTENIBILIDAD: 'sustainability',
  'TECNOLOGÍA EDUCATIVA': 'edtech',
  'INDUSTRIA 4.0': 'industry-4-0',
  EMPRENDIMIENTO: 'entrepreneurship',
  'INNOVACIÓN SOCIAL': 'social-innovation',
};

export function roadmapLineIcon(label: string) {
  return `/innovation-lines/${lineIcons[label.toUpperCase()] ?? 'general'}.svg`;
}

const roadmapCovers: Record<string, string> = {
  sustainability: '/roadmap-covers/sustainability.jpg',
  edtech: '/roadmap-covers/edtech.jpg',
  'industry-4-0': '/roadmap-covers/industry-4-0.jpg',
};

export function roadmapLineCover(line: string) {
  return roadmapCovers[lineIcons[line.toUpperCase()]] ?? '/admin-call-cover.jpg';
}

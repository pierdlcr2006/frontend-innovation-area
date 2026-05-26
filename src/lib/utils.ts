/* src/lib/utils.ts */
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combina clases de Tailwind de forma segura usando clsx y tailwind-merge.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Mapea el UUID o código de línea de innovación a su etiqueta amigable.
 */
export function getInnovationLineLabel(idOrCode: string | null | undefined): string {
  if (!idOrCode) return 'Ninguna';
  
  const upper = idOrCode.trim().toUpperCase();
  
  // Mapping by UUID suffix or code
  if (upper.endsWith('000000000001') || upper === 'EDTECH') return 'Tecnología Educativa';
  if (upper.endsWith('000000000002') || upper === 'INDUSTRY_4_0') return 'Industria 4.0';
  if (upper.endsWith('000000000003') || upper === 'SUSTAINABILITY') return 'Sostenibilidad';
  if (upper.endsWith('000000000004') || upper === 'ENTREPRENEURSHIP') return 'Emprendimiento';
  if (upper.endsWith('000000000005') || upper === 'SOCIAL_INNOVATION') return 'Innovación Social';

  // Fallback for long strings to avoid UI overflow
  if (idOrCode.length > 16) {
    return idOrCode.slice(0, 8) + '...' + idOrCode.slice(-4);
  }

  return idOrCode;
}

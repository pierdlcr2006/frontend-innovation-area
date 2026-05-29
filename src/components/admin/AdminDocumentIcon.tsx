import { Archive, File, FileImage, FileSpreadsheet, FileText, Presentation } from 'lucide-react';
import { cn } from '../../lib/utils';

type DocumentTone = 'excel' | 'pdf' | 'word' | 'slides' | 'image' | 'zip' | 'generic';

function getDocumentTone(documentType: string): DocumentTone {
  const normalized = documentType.toLowerCase();
  if (['xls', 'xlsx', 'csv', 'excel', 'spreadsheet'].some((type) => normalized.includes(type))) return 'excel';
  if (['pdf'].some((type) => normalized.includes(type))) return 'pdf';
  if (['doc', 'docx', 'word'].some((type) => normalized.includes(type))) return 'word';
  if (['ppt', 'pptx', 'presentation', 'slides'].some((type) => normalized.includes(type))) return 'slides';
  if (['png', 'jpg', 'jpeg', 'webp', 'image'].some((type) => normalized.includes(type))) return 'image';
  if (['zip', 'rar', '7z'].some((type) => normalized.includes(type))) return 'zip';
  return 'generic';
}

const iconByTone = {
  excel: FileSpreadsheet,
  pdf: FileText,
  word: FileText,
  slides: Presentation,
  image: FileImage,
  zip: Archive,
  generic: File,
};

const toneClassName: Record<DocumentTone, string> = {
  excel: 'bg-[var(--color-success-bg)] text-[var(--color-success)]',
  pdf: 'bg-[var(--color-danger-bg)] text-[var(--color-danger)]',
  word: 'bg-[var(--color-info-bg)] text-[var(--color-info)]',
  slides: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]',
  image: 'bg-[var(--color-brand-50)] text-[var(--color-brand-700)]',
  zip: 'bg-[var(--surface-subtle)] text-[var(--text-secondary)]',
  generic: 'bg-[var(--surface-subtle)] text-[var(--text-muted)]',
};

const labelByTone: Record<DocumentTone, string> = {
  excel: 'XLS',
  pdf: 'PDF',
  word: 'DOC',
  slides: 'PPT',
  image: 'IMG',
  zip: 'ZIP',
  generic: 'FILE',
};

type AdminDocumentIconProps = {
  documentType: string;
  className?: string;
};

export function AdminDocumentIcon({ documentType, className }: AdminDocumentIconProps) {
  const tone = getDocumentTone(documentType);
  const Icon = iconByTone[tone];

  return (
    <div className={cn('relative flex h-14 w-14 shrink-0 items-center justify-center rounded-[var(--radius-lg)]', toneClassName[tone], className)}>
      <Icon size={26} aria-hidden="true" />
      <span className="absolute -bottom-1.5 rounded-full border border-[var(--surface-base)] bg-[var(--surface-base)] px-1.5 py-0.5 text-[9px] font-black tracking-[var(--tracking-label)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]">
        {labelByTone[tone]}
      </span>
    </div>
  );
}

export function resolveDocumentType(fileName: string, contentType?: string) {
  const extension = fileName.split('.').pop()?.toLowerCase();
  if (extension) return extension;
  if (contentType?.includes('spreadsheet')) return 'xlsx';
  if (contentType?.includes('pdf')) return 'pdf';
  if (contentType?.includes('presentation')) return 'pptx';
  if (contentType?.includes('image')) return 'image';
  return 'file';
}

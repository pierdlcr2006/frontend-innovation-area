import React from 'react';
import { Card } from './Card.tsx';
import { cn } from '../../lib/utils.ts';

interface DocumentSection {
  id: string;
  title: string;
  content: React.ReactNode;
  className?: string;
}

interface DocumentSheetProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  metadata?: Array<{ label: string; value: string }>;
  sections: DocumentSection[];
  footer?: React.ReactNode;
  className?: string;
  paperClassName?: string;
}

/**
 * DocumentSheet — A reusable "Word-style" document component
 * designed for official acts, proposals, and formal reports.
 */
export function DocumentSheet({
  title,
  subtitle,
  badge,
  metadata,
  sections,
  footer,
  className,
  paperClassName
}: DocumentSheetProps) {
  return (
    <Card className={cn(
      "bg-[var(--surface-base)] border-none shadow-[var(--shadow-elevated)] overflow-hidden flex flex-col min-h-[800px] max-w-4xl mx-auto",
      className
    )}>
      {/* Paper Header */}
      <div className="p-8 md:p-12 pb-8 border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)]/30">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div className="flex-1">
            {subtitle && (
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-muted)] mb-2 block">
                {subtitle}
              </span>
            )}
            <h2 className="text-2xl md:text-3xl font-black text-[var(--text-primary)] tracking-tight leading-tight">
              {title}
            </h2>
          </div>
          {badge && (
            <div className="shrink-0">
              {badge}
            </div>
          )}
        </div>

        {metadata && metadata.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {metadata.map((item, i) => (
              <div key={i} className="space-y-1">
                <span className="text-[9px] font-black uppercase text-[var(--text-muted)] tracking-wider">
                  {item.label}
                </span>
                <p className="text-xs font-bold text-[var(--text-secondary)]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Paper Body */}
      <div className={cn("p-8 md:p-12 space-y-12", paperClassName)}>
        {sections.map((section) => (
          <section key={section.id} className={cn("animate-in fade-in slide-in-from-bottom-2 duration-500", section.className)}>
            <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-2 text-[var(--text-primary)]">
              <div className="w-1.5 h-4 bg-[var(--text-primary)] rounded-full" />
              {section.title}
            </h3>
            <div className="ml-3.5">
              {section.content}
            </div>
          </section>
        ))}
      </div>

      {/* Paper Footer */}
      {footer && (
        <div className="mt-auto p-8 md:p-12 pt-8 border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50">
          {footer}
        </div>
      )}
    </Card>
  );
}

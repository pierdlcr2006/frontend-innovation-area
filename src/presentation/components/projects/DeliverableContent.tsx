import { Calendar, Paperclip, FileText, ListChecks } from 'lucide-react';
import { Card } from '../ui/Card.tsx';
import type { DeliverableDetail } from '@presentation/mocks/mockData';

interface DeliverableContentProps {
  deliverable: DeliverableDetail;
}

export function DeliverableContent({ deliverable }: DeliverableContentProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Main Title Card */}
      <Card className="p-5 sm:p-8 md:p-10 border-t-4 border-t-[var(--color-brand-500)] shadow-sm">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[var(--text-primary)] mb-6 sm:mb-8 tracking-tight">
          {deliverable.title}
        </h2>
        
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-[var(--surface-subtle)] rounded-xl border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-muted)]">
            <Calendar size={18} className="text-[var(--text-muted)]" />
            Vence <span className="text-[var(--text-primary)] ml-1 font-bold">{deliverable.info.split('Vence ')[1] || '---'}</span>
          </div>
          
          <div className="flex items-center gap-2 px-4 py-2.5 bg-[var(--surface-subtle)] rounded-xl border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--color-brand-100)]/40 hover:text-[var(--color-brand-500)] hover:border-[var(--color-brand-200)] transition-all cursor-pointer group">
            <Paperclip size={18} className="text-[var(--text-muted)] group-hover:text-[var(--color-brand-500)]" />
            Archivo adjunto
          </div>
        </div>
      </Card>
 
      {/* Description Section */}
      <Card className="p-5 sm:p-8 border-[var(--border-subtle)] shadow-sm">
        <div className="flex items-center gap-3 text-[var(--color-brand-500)] mb-6">
          <div className="p-2 bg-[var(--color-brand-100)]/40 rounded-lg">
            <FileText size={20} />
          </div>
          <h3 className="font-bold text-lg">Descripción</h3>
        </div>
        <p className="text-[var(--text-secondary)] leading-relaxed pl-0 sm:pl-12">
          {deliverable.description}
        </p>
      </Card>
 
      {/* Steps Section */}
      <Card className="p-5 sm:p-8 border-[var(--border-subtle)] shadow-sm">
        <div className="flex items-center gap-3 text-[var(--color-brand-500)] mb-6">
          <div className="p-2 bg-[var(--color-brand-100)]/40 rounded-lg">
            <ListChecks size={20} />
          </div>
          <h3 className="font-bold text-lg">Pasos a seguir</h3>
        </div>
        
        <ol className="flex flex-col gap-4 pl-6 sm:pl-12 list-decimal list-outside text-[var(--text-secondary)]">
          {deliverable.steps.map((step, i) => (
            <li key={i} className="pl-2 font-medium">
              <span className="text-[var(--text-primary)]">{step}</span>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}

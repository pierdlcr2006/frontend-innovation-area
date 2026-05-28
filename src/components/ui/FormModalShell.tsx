import type { ReactNode } from 'react';
import {
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from './Modal';
import { cn } from '../../lib/utils';

type FormModalShellProps = {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  bodyClassName?: string;
};

export function FormModalShell({
  title,
  description,
  children,
  footer,
  className,
  bodyClassName,
}: FormModalShellProps) {
  return (
    <ModalContent
      className={cn(
        'w-[calc(100vw_-_var(--space-4))] max-w-[800px] gap-0 overflow-hidden border border-[var(--border-default)] bg-[var(--surface-page)] p-0 shadow-[var(--shadow-modal)] sm:w-[calc(100vw_-_var(--space-8))]',
        className,
      )}
    >
      <ModalHeader
        data-modal-step
        className="border-b border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-5)] py-[var(--space-5)] pr-[var(--space-12)] text-left"
      >
        <ModalTitle className="text-[length:var(--text-xl)] font-black tracking-[var(--tracking-tight)] text-[var(--text-primary)]">
          {title}
        </ModalTitle>
        {description && (
          <ModalDescription className="max-w-2xl text-[length:var(--text-sm)] text-[var(--text-muted)]">
            {description}
          </ModalDescription>
        )}
      </ModalHeader>

      <div className={cn('min-h-0 flex-1 overflow-y-auto p-[var(--space-5)]', bodyClassName)}>
        {children}
      </div>

      {footer && (
        <div
          data-modal-step
          className="border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-5)] py-[var(--space-4)]"
        >
          {footer}
        </div>
      )}
    </ModalContent>
  );
}

import { type ReactNode } from 'react';
import { IntelligenceComposer } from './IntelligenceComposer';

interface IntelligenceHeroProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  isStreaming: boolean;
  footerStart?: ReactNode;
  onKnowledgeClick?: () => void;
  scopeSelect?: ReactNode;
  disabled?: boolean;
  placeholder?: string;
}

/**
 * Estado inicial del chat IA: hero centrado (badge + titular con palabra en
 * degradado + subtítulo) con la caja de redacción grande.
 * Estilo premium de fondo claro integrado con el resto de la plataforma, usando azul de marca.
 */
export function IntelligenceHero({
  value,
  onChange,
  onSend,
  onStop,
  isStreaming,
  footerStart,
  onKnowledgeClick,
  scopeSelect,
  disabled = false,
  placeholder = '¿Qué quieres saber sobre los proyectos de innovación?',
}: IntelligenceHeroProps) {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden px-[var(--space-4)] py-[var(--space-6)] bg-transparent transition-all duration-300">
      {/* Resplandor sutil de fondo */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute left-1/2 top-[-10%] size-[420px] -translate-x-1/2 rounded-full bg-[var(--color-brand-500)]/5 blur-3xl" />
      </div>

      <div className="relative z-10 flex w-full max-w-[720px] flex-col items-center">
        {/* Resplandor radial adaptativo para aislar el texto del fondo SVG y mejorar legibilidad */}
        <div
          className="pointer-events-none absolute -inset-x-12 -top-12 bottom-20 -z-10 rounded-full blur-2xl opacity-95"
          style={{
            backgroundImage: 'radial-gradient(circle, color-mix(in srgb, var(--surface-base) 95%, transparent) 0%, color-mix(in srgb, var(--surface-base) 60%, transparent) 55%, transparent 100%)'
          }}
        />

        {/* Título principal con palabra en cursiva y degradado de azul de marca */}
        <h1 className="text-center text-4xl font-extrabold leading-tight tracking-[var(--tracking-tight)] text-[var(--text-primary)] md:text-5xl lg:text-6xl max-w-[800px]">
          ¿Qué vas a{' '}
          <span className="bg-gradient-to-r from-[var(--color-brand-500)] to-[var(--color-brand-600)] bg-clip-text italic text-transparent">
            analizar
          </span>{' '}
          hoy?
        </h1>

        {/* Subtítulo */}
        <p className="mt-[var(--space-3)] max-w-[540px] text-center text-sm font-semibold text-[var(--text-secondary)] md:text-base leading-relaxed">
          Analiza los formatos y ahorra tiempo de una forma eficiente.
        </p>

        {/* Caja del Composer */}
        <div className="mt-8 w-full">
          <IntelligenceComposer
            value={value}
            onChange={onChange}
            onSend={onSend}
            onStop={onStop}
            isStreaming={isStreaming}
            disabled={disabled}
            variant="hero"
            footerStart={footerStart}
            placeholder={placeholder}
            onKnowledgeClick={onKnowledgeClick}
            scopeSelect={scopeSelect}
          />
        </div>
      </div>
    </div>
  );
}

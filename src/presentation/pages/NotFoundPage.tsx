import { useNavigate } from 'react-router-dom';
import { Compass, ArrowLeft, Home } from 'lucide-react';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--surface-page)] px-6 font-[var(--font-display)]">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-[var(--radius-xl)] bg-[var(--surface-base)] text-[var(--color-accent-500)] shadow-[var(--shadow-card)] ring-1 ring-[var(--border-default)]">
          <Compass size={36} aria-hidden="true" />
        </div>

        <p className="text-[length:var(--text-sm)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--color-accent-600)]">
          Error 404
        </p>
        <h1 className="mt-3 text-[length:var(--text-3xl)] font-black tracking-tight text-[var(--text-primary)]">
          Página no encontrada
        </h1>
        <p className="mt-3 text-[length:var(--text-sm)] font-medium text-[var(--text-muted)]">
          La ruta que buscas no existe, fue movida o el enlace es incorrecto. Verifica la dirección o vuelve a un lugar seguro.
        </p>

        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate(-1)}
            className="min-h-11 gap-2 normal-case"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Volver atrás
          </Button>
          <Button
            type="button"
            variant="navy"
            onClick={() => navigate('/dashboard')}
            className="min-h-11 gap-2 normal-case"
          >
            <Home size={16} aria-hidden="true" />
            Ir al inicio
          </Button>
        </div>
      </div>
    </div>
  );
}

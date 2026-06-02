import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full bg-[var(--surface-page)] font-[var(--font-display)] flex items-center justify-center px-6 py-12">
      <div className="grid w-full max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-6">
        {/* ── Columna de texto ── */}
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <h1 className="text-[clamp(5rem,14vw,9rem)] font-black leading-none tracking-tight text-[var(--text-primary)]">
            404
          </h1>
          <h2 className="mt-2 text-[length:var(--text-3xl)] font-black tracking-tight text-[var(--text-primary)]">
            Página no encontrada
          </h2>
          <p className="mt-4 max-w-md text-[length:var(--text-base)] font-medium leading-relaxed text-[var(--text-muted)] lg:mx-0 mx-auto">
            Lo sentimos, la página que buscas no existe o fue movida.
          </p>

          <div className="mt-9 flex justify-center lg:justify-start">
            <Button
              type="button"
              variant="navy"
              onClick={() => navigate(-1)}
              className="h-14 gap-3 rounded-full px-9 text-[length:var(--text-sm)] font-bold normal-case tracking-normal shadow-[var(--shadow-card)]"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              Volver
            </Button>
          </div>
        </div>

        {/* ── Ilustración ── */}
        <div className="order-1 flex justify-center lg:order-2">
          <NotFoundIllustration />
        </div>
      </div>
    </div>
  );
}

function NotFoundIllustration() {
  return (
    <svg
      viewBox="0 0 620 520"
      className="h-auto w-full max-w-[560px]"
      role="img"
      aria-label="Ilustración de página no encontrada"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id="nf-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="18" floodColor="#1e273f" floodOpacity="0.10" />
        </filter>
      </defs>

      {/* Blob de fondo */}
      <path
        d="M250 70C360 30 520 60 560 170C600 280 540 360 430 410C320 460 200 470 130 400C60 330 70 230 120 160C150 118 180 96 250 70Z"
        fill="var(--color-info-bg)"
      />

      {/* Puntos decorativos (grid) */}
      <g fill="var(--color-brand-300)">
        {[0, 1, 2, 3, 4].map((r) =>
          [0, 1, 2, 3, 4].map((c) => (
            <circle key={`${r}-${c}`} cx={520 + c * 16} cy={70 + r * 16} r="2.4" opacity={0.9 - (r + c) * 0.06} />
          )),
        )}
      </g>

      {/* Formas sueltas */}
      <g stroke="var(--color-brand-300)" strokeWidth="2.5" strokeLinecap="round">
        <path d="M150 120l0 16M142 128l16 0" />
        <path d="M470 360l0 14M463 367l14 0" />
      </g>
      <rect x="120" y="250" width="11" height="11" rx="2" transform="rotate(45 125 255)" fill="none" stroke="var(--color-brand-300)" strokeWidth="2.5" />
      <rect x="540" y="300" width="10" height="10" rx="2" transform="rotate(45 545 305)" fill="none" stroke="var(--color-info)" strokeWidth="2.5" opacity="0.6" />
      <circle cx="110" cy="190" r="5" fill="none" stroke="var(--color-brand-300)" strokeWidth="2.5" />
      <circle cx="560" cy="240" r="4" fill="none" stroke="var(--color-brand-300)" strokeWidth="2.5" />

      {/* Ventana del navegador */}
      <g filter="url(#nf-shadow)">
        <rect x="190" y="150" width="300" height="250" rx="20" fill="var(--surface-base)" />
        <rect x="190.75" y="150.75" width="298.5" height="248.5" rx="19.25" stroke="var(--color-brand-200)" strokeWidth="1.5" />
      </g>
      {/* Barra superior */}
      <g fill="var(--color-brand-300)">
        <circle cx="214" cy="176" r="4.5" />
        <circle cx="230" cy="176" r="4.5" />
        <circle cx="246" cy="176" r="4.5" />
      </g>
      <line x1="190" y1="198" x2="490" y2="198" stroke="var(--color-brand-100)" strokeWidth="1.5" />
      {/* Buscador */}
      <rect x="214" y="222" width="180" height="30" rx="15" fill="var(--surface-subtle)" />
      <circle cx="232" cy="237" r="6" fill="none" stroke="var(--color-brand-400)" strokeWidth="2.5" />
      <line x1="236.5" y1="241.5" x2="241" y2="246" stroke="var(--color-brand-400)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Líneas de contenido */}
      <g fill="var(--surface-subtle)">
        <rect x="214" y="286" width="240" height="12" rx="6" />
        <rect x="214" y="310" width="200" height="12" rx="6" />
        <rect x="214" y="334" width="220" height="12" rx="6" />
        <rect x="214" y="358" width="150" height="12" rx="6" />
      </g>

      {/* Avión de papel + estela punteada hacia el pin */}
      <path
        d="M250 405C220 360 320 330 300 280C285 240 360 220 430 175"
        stroke="var(--color-info)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="2 10"
        opacity="0.7"
      />
      <g transform="translate(452 96) rotate(18)">
        <path d="M0 22L44 0L30 46L20 30L0 22Z" fill="var(--color-brand-200)" />
        <path d="M44 0L20 30L0 22L44 0Z" fill="var(--color-brand-300)" />
        <path d="M44 0L30 46L20 30L44 0Z" fill="var(--surface-base)" stroke="var(--color-brand-300)" strokeWidth="1" />
      </g>

      {/* Pin de ubicación */}
      <g transform="translate(238 388)">
        <path d="M16 0C7.2 0 0 7.0 0 15.8C0 27 16 42 16 42C16 42 32 27 32 15.8C32 7.0 24.8 0 16 0Z" fill="var(--color-info)" />
        <circle cx="16" cy="16" r="6" fill="var(--surface-base)" />
      </g>

      {/* Lupa con signo de exclamación */}
      <g transform="translate(404 232)">
        <line x1="62" y1="62" x2="92" y2="92" stroke="var(--text-primary)" strokeWidth="13" strokeLinecap="round" />
        <circle cx="40" cy="40" r="44" fill="var(--surface-base)" />
        <circle cx="40" cy="40" r="44" fill="none" stroke="var(--text-primary)" strokeWidth="9" />
        <circle cx="40" cy="40" r="30" fill="var(--color-info-bg)" />
        <line x1="40" y1="24" x2="40" y2="44" stroke="var(--color-info)" strokeWidth="6" strokeLinecap="round" />
        <circle cx="40" cy="55" r="3.6" fill="var(--color-info)" />
      </g>

      {/* Planta en maceta */}
      <g transform="translate(150 360)">
        <path d="M30 60C30 60 6 54 4 30C24 28 32 44 32 60Z" fill="var(--color-brand-300)" />
        <path d="M34 60C34 60 36 30 58 22C62 44 48 58 36 60Z" fill="var(--color-brand-200)" />
        <path d="M32 60C32 60 30 36 40 18C50 30 44 52 34 60Z" fill="var(--color-brand-400)" />
        <path d="M16 60H50L46 84C45.5 87 43 89 40 89H26C23 89 20.5 87 20 84L16 60Z" fill="var(--color-brand-500)" />
        <rect x="13" y="56" width="40" height="8" rx="3" fill="var(--text-primary)" />
      </g>

      {/* Sombra base */}
      <ellipse cx="330" cy="452" rx="180" ry="12" fill="var(--color-brand-200)" opacity="0.5" />
    </svg>
  );
}

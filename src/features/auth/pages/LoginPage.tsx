/* src/features/auth/pages/LoginPage.tsx */
import { useRef, useState } from 'react';
import { User, Lock } from 'lucide-react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../../lib/gsapConfig.ts';
import { Button } from '../../../components/ui/Button.tsx';
import { Input } from '../../../components/ui/Input.tsx';
import { FadeIn } from '../../../components/animations/FadeIn.tsx';
import { TypingText } from '../../../components/animations/TypingText.tsx';
import { TechBackground } from '../../../components/animations/TechBackground.tsx';
import { OctagonLoader } from '../../../components/animations/OctagonLoader.tsx';

export function LoginPage() {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const loaderContainerRef = useRef<HTMLDivElement>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAuthenticating) return;
    setIsAuthenticating(true);
  };

  useGSAP(() => {
    if (!isAuthenticating || !leftPanelRef.current || !loaderContainerRef.current) return;

    const tl = gsap.timeline();
    const isDesktop = window.innerWidth >= 1024;

    // Transition: Desplazar formulario a la izquierda
    tl.to(leftPanelRef.current, {
      x: '-100%',
      opacity: 0,
      duration: 1.2,
      ease: 'power3.inOut'
    }, 0);

    if (rightPanelRef.current) {
      tl.to(rightPanelRef.current.children, {
        opacity: 0, // Ocultar textos y background del panel derecho temporalmente
        duration: 0.5,
        ease: 'power2.out'
      }, 0);
    }

    // El contenedor del loader entra desde la derecha
    tl.fromTo(loaderContainerRef.current, {
      left: isDesktop ? '50%' : '100%',
      width: isDesktop ? '50%' : '100%'
    }, {
      left: '0%',
      width: '100%',
      duration: 1.2,
      ease: 'power3.inOut'
    }, 0);

  }, { dependencies: [isAuthenticating], scope: containerRef });

  return (
    <div ref={containerRef} className="min-h-screen relative font-display bg-[var(--color-dark-panel-from)] overflow-hidden overflow-x-hidden">
      {/* Universal Tech Background Layer */}
      {!isAuthenticating && (
        <div className="absolute inset-0 z-0 overflow-hidden">
          <TechBackground />
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-dark-panel-from)]/40 via-[var(--color-dark-panel-from)]/20 to-[var(--color-dark-panel-from)]/60 backdrop-brightness-75" />
        </div>
      )}


      {/* Main Responsive Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 min-h-screen overflow-x-hidden">
        
        {/* Left Side: Login Form (Mobile: Glass Card | Desktop: Integrated) */}
        <div ref={leftPanelRef} className="flex flex-col items-center justify-center p-6 lg:p-16 lg:bg-white pt-16 overflow-y-auto overflow-x-hidden w-full h-full relative z-20">
          {/* Atmospheric Glow behind card (Mobile Only) */}
          <div className="lg:hidden absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] aspect-square bg-blue-500/5 blur-[120px] rounded-full pointer-events-none overflow-hidden" />

          {/* Welcome Text removed from mobile view per user request */}

          {/* Login Card/Container */}
          <div className="relative w-full max-w-[420px] bg-white/5 lg:bg-transparent backdrop-blur-3xl lg:backdrop-blur-none border border-white/10 lg:border-none p-8 lg:p-0 rounded-[var(--radius-xl)] lg:rounded-none shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] lg:shadow-none mb-12 lg:mb-0">
            {/* Logo Principal */}
            <FadeIn delay={0.1} y={-20}>
              <div className="flex justify-center mb-10">
                <div className="relative group">
                  <div className="absolute inset-0 bg-blue-500/10 blur-2xl rounded-full scale-150 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <img
                    src="/logo.png"
                    alt="CDI Logo"
                    className="relative z-10 w-full max-w-[240px] lg:max-w-[280px] object-contain brightness-110"
                  />
                </div>
              </div>
            </FadeIn>

            {/* Form */}
            <form className="space-y-6" onSubmit={handleLogin}>
              <FadeIn delay={0.2}>
                <Input
                  label="USUARIO"
                  placeholder="Ingresa tu usuario"
                  icon={<User size={20} />}
                  labelClassName="text-white/80 lg:text-[var(--color-brand-700)] text-[10px] font-bold tracking-[var(--tracking-label)]"
                  iconClassName="text-[var(--color-accent-400)] lg:text-[var(--color-brand-700)]"
                  className="h-[54px] bg-white/5 lg:bg-white text-white lg:text-[var(--color-brand-800)] placeholder:text-white/20 lg:placeholder:text-[var(--color-brand-700)]/40 border-white/10 lg:border-[var(--color-brand-700)]/20 rounded-[var(--radius-md)] focus:border-[var(--color-accent-400)]/50 transition-all"

                />
              </FadeIn>

              <FadeIn delay={0.3}>
                <Input
                  label="CONTRASEÑA"
                  type="password"
                  placeholder="••••••••"
                  icon={<Lock size={20} />}
                  labelClassName="text-white/80 lg:text-[var(--color-brand-700)] text-[10px] font-bold tracking-[var(--tracking-label)]"
                  iconClassName="text-[var(--color-accent-400)] lg:text-[var(--color-brand-700)]"
                  className="h-[54px] bg-white/5 lg:bg-white text-white lg:text-[var(--color-brand-800)] placeholder:text-white/20 lg:placeholder:text-[var(--color-brand-700)]/40 border-white/10 lg:border-[var(--color-brand-700)]/20 rounded-[var(--radius-md)] focus:border-[var(--color-accent-400)]/50 transition-all"
                />
              </FadeIn>

              <FadeIn delay={0.4}>
                <Button 
                  type="submit"
                  fullWidth 
                  className="h-[56px] rounded-full bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white font-bold tracking-[0.15em] text-sm shadow-[0_8px_20px_rgba(28,159,232,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  INICIAR SESIÓN
                </Button>
              </FadeIn>

              <FadeIn delay={0.5}>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] font-bold text-white/70 lg:text-[var(--color-brand-700)]/70 px-1 uppercase tracking-wider">
                  <label className="flex items-center gap-2 cursor-pointer hover:text-[var(--color-accent-400)] lg:hover:text-[var(--color-brand-700)] transition-colors">
                    <input type="checkbox" className="w-4 h-4 rounded border-white/20 lg:border-[var(--color-brand-700)]/20 bg-white/5 lg:bg-transparent accent-[var(--color-accent-400)] lg:accent-[var(--color-brand-700)] cursor-pointer" />
                    <span>Recordar</span>
                  </label>
                  <a href="#" className="hover:text-[var(--color-accent-400)] lg:hover:text-[var(--color-brand-700)] transition-colors text-right">
                    ¿Olvidaste tu contraseña?
                  </a>

                </div>
              </FadeIn>
            </form>

            {/* Pagination Dots (Footer of form) */}
            <FadeIn delay={0.6} y={10} className="mt-12 flex justify-center gap-4">
              <div className="w-2 h-2 rounded-full bg-white/10 lg:bg-[var(--color-brand-100)]" />
              <div className="w-2 h-2 rounded-full bg-[var(--color-accent-400)] lg:bg-[var(--color-brand-700)] shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
              <div className="w-2 h-2 rounded-full bg-white/10 lg:bg-[var(--color-brand-100)]" />
            </FadeIn>
          </div>

          {/* Slogan Anchor (Mobile Only) - Acts as a visual base */}
          <div className="lg:hidden mt-auto pb-8">
            <FadeIn delay={0.8} y={10}>
              <p className="text-[10px] font-bold text-[var(--color-accent-400)]/30 uppercase tracking-[0.4em] text-center">

                Centro de Desarrollo de Innovación
              </p>
            </FadeIn>
          </div>
        </div>

        {/* Right Side: Visual Section for Desktop */}
        <div ref={rightPanelRef} className="hidden lg:flex flex-col justify-center relative overflow-hidden bg-[var(--color-dark-panel-from)] p-20 border-l border-white/5 w-full h-full">
          <TechBackground />

          {/* Glow Effect for Text Depth */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[160px] pointer-events-none" />

          {/* Content */}
          <div className="relative z-10 w-full max-w-2xl">
            <FadeIn delay={0.4} x={30}>
              <TypingText 
                chunks={[
                  {
                    text: "Bienvenido",
                    tagName: "h1",
                    className: "text-7xl font-bold text-white mb-4 tracking-tighter",
                    duration: 0.8,
                    delay: 0.6
                  },
                  {
                    text: "Impulsando la innovación y el talento tecnológico del CDI a través de inteligencia y colaboración.",
                    tagName: "p",
                    className: "text-xl text-blue-100/80 leading-relaxed font-medium max-w-[560px]",
                    duration: 2.2,
                    delay: 0.2
                  }
                ]}
              />
            </FadeIn>
          </div>

          {/* Decorative Navigation */}
          <div className="absolute top-12 right-12 flex items-center gap-8 text-[11px] font-bold text-white/60 uppercase tracking-[0.2em] z-20">
            <button className="px-8 py-2.5 bg-white text-[var(--color-dark-panel-from)] rounded-full text-[10px] font-black tracking-[0.25em] hover:bg-blue-50 transition-all shadow-2xl active:scale-95">
              SIGN IN
            </button>
          </div>
        </div>
      </div>

      {/* Octagon Loader Overlay */}
      {isAuthenticating && (
        <div 
          ref={loaderContainerRef} 
          className="absolute top-0 bottom-0 z-50 overflow-hidden bg-[var(--color-dark-panel-from)] shadow-[-20px_0_50px_rgba(0,0,0,0.5)]"
          style={{ width: '0%', left: '100%' }} // Initial state before animation
        >
          <OctagonLoader onComplete={() => window.location.href = '/dashboard'} />
        </div>
      )}
    </div>
  );
}

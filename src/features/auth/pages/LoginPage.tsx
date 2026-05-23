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
                  labelClassName="text-[var(--text-primary)] text-[10px] font-bold tracking-[var(--tracking-label)]"
                  className="h-[56px] lg:bg-white text-[var(--text-primary)] placeholder:text-[var(--text-primary)]/40 border-[var(--text-primary)]/20 rounded-[var(--radius-md)] focus:border-[var(--text-primary)] transition-all"
                />
              </FadeIn>

              <FadeIn delay={0.3}>
                <Input
                  label="CONTRASEÑA"
                  type="password"
                  placeholder="••••••••"
                  icon={<Lock size={20} />}
                  labelClassName="text-[var(--text-primary)] text-[10px] font-bold tracking-[var(--tracking-label)]"
                  className="h-[56px] lg:bg-white text-[var(--text-primary)] placeholder:text-[var(--text-primary)]/40 border-[var(--text-primary)]/20 rounded-[var(--radius-md)] focus:border-[var(--text-primary)] transition-all"
                />
              </FadeIn>

              <FadeIn delay={0.4} className="space-y-4">
                <Button 
                  type="submit"
                  fullWidth 
                  className="h-[56px] rounded-full bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-white font-bold tracking-[0.15em] text-sm shadow-[0_8px_20px_rgba(2,11,26,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  INICIAR SESIÓN
                </Button>

                <Button 
                  type="button"
                  fullWidth 
                  className="h-[56px] rounded-full bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-white font-bold tracking-[0.15em] text-sm shadow-[0_8px_20px_rgba(2,11,26,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.07-3.71 1.07-2.85 0-5.27-1.92-6.13-4.51H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.87 14.13c-.22-.67-.35-1.39-.35-2.13s.13-1.46.35-2.13V7.03H2.18C1.43 8.53 1 10.21 1 12s.43 3.47 1.18 4.97l3.69-2.84z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.03l3.69 2.84c.86-2.59 3.28-4.51 6.13-4.51z" fill="#EA4335"/>
                  </svg>
                  GOOGLE
                </Button>
              </FadeIn>

              <FadeIn delay={0.5}>
                <div className="flex flex-col sm:flex-row items-center justify-end gap-4 text-[10px] font-bold text-[var(--text-primary)]/70 px-1 uppercase tracking-wider">
                  <a href="#" className="hover:text-[var(--text-primary)] transition-colors text-right">
                    ¿Olvidaste tu contraseña?
                  </a>
                </div>
              </FadeIn>
            </form>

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
            <Button 
              type="button"
              variant="outlined"
              className="px-8 h-10 bg-white text-[var(--color-dark-panel-from)] border-none text-[10px] font-black tracking-[0.25em] hover:bg-blue-50 transition-all shadow-2xl active:scale-95 uppercase"
            >
              SIGN IN
            </Button>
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

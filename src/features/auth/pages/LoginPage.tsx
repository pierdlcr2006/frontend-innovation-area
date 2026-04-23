/* src/features/auth/pages/LoginPage.tsx */
import { User, Lock } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { FadeIn } from '../../../components/animations/FadeIn';
import { ScrambleText } from '../../../components/animations/ScrambleText';
import { TechBackground } from '../../../components/animations/TechBackground';

export function LoginPage() {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 font-display bg-white">
      {/* Left Side: Login Form */}
      <div className="flex flex-col items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-[400px]">
          {/* Logo Principal */}
          <FadeIn delay={0.1} y={-20}>
            <div className="flex justify-center mb-12">
              <img
                src="/logo.png"
                alt="CDI Logo"
                className="w-full max-w-[280px] object-contain"
              />
            </div>
          </FadeIn>

          {/* Form */}
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            <FadeIn delay={0.2}>
              <Input
                label="Usuario"
                placeholder="Ingresa tu usuario"
                icon={<User size={20} />}
              />
            </FadeIn>

            <FadeIn delay={0.3}>
              <Input
                label="Contraseña"
                type="password"
                placeholder="••••••••"
                icon={<Lock size={20} />}
              />
            </FadeIn>

            <FadeIn delay={0.4}>
              <Button variant="navy" fullWidth className="h-[52px] shadow-xl shadow-blue-900/20">
                LOGIN
              </Button>
            </FadeIn>

            <FadeIn delay={0.5}>
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] px-2">
                <label className="flex items-center gap-2 cursor-pointer hover:text-[var(--text-primary)] transition-colors">
                  <input type="checkbox" className="w-4 h-4 rounded border-[var(--border-default)] accent-[var(--color-brand-800)]" />
                  <span>Recordar</span>
                </label>
                <a href="#" className="hover:text-[var(--color-accent-600)] transition-colors">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
            </FadeIn>
          </form>

          {/* Social Icons (Footer of form) */}
          <FadeIn delay={0.6} y={10} className="mt-16 flex justify-center gap-6">
            <div className="w-3 h-3 rounded-full bg-[var(--color-brand-100)]" />
            <div className="w-3 h-3 rounded-full bg-[var(--color-brand-700)]" />
            <div className="w-3 h-3 rounded-full bg-[var(--color-brand-100)]" />
          </FadeIn>
        </div>
      </div>

      {/* Right Side: Visual Section with Tech Background */}
      <div className="hidden lg:flex flex-col justify-center relative overflow-hidden bg-[#020b1a] p-20">
        <TechBackground />

        {/* Glow Effect for Text Depth */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[160px] pointer-events-none" />

        {/* Content */}
        <div className="relative z-10 max-w-lg">
          <FadeIn delay={0.4} x={30}>
            <h1 className="text-7xl font-bold text-white mb-6 tracking-tighter">
              <ScrambleText text="Bienvenido." delay={0.6} duration={1.2} />
            </h1>
          </FadeIn>

          <FadeIn delay={0.6} x={30}>
            <p className="text-xl text-blue-100/80 leading-relaxed mb-10 font-medium">
              <ScrambleText
                text="Impulsando la innovación y el talento tecnológico del CDI a través de inteligencia y colaboración."
                delay={1.2}
                duration={2.5}
                className="block"
              />
            </p>
          </FadeIn>

        </div>

        {/* Decorative Navigation */}
        <div className="absolute top-12 right-12 flex items-center gap-8 text-[11px] font-bold text-white/60 uppercase tracking-[0.2em] z-20">
          <a href="#" className="hover:text-white transition-colors">About</a>
          <a href="#" className="hover:text-white transition-colors">Docs</a>
          <a href="#" className="hover:text-white transition-colors">API</a>
          <button className="px-6 py-2 bg-white text-[var(--color-dark-panel-from)] rounded-full text-[10px] font-extrabold tracking-widest hover:bg-blue-100 transition-all shadow-xl">
            SIGN IN
          </button>
        </div>
      </div>
    </div>
  );
}

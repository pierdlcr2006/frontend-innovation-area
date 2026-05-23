import { useState, useRef } from 'react';
import { 
  UserPlus, 
  Trash2, 
  FileText, 
  Users, 
  FolderOpen,
  Rocket,
  CheckCircle2
} from 'lucide-react';
import { ModalContent, ModalHeader, ModalTitle } from '../ui/Modal.tsx';
import { Button } from '../ui/Button.tsx';
import { Card } from '../ui/Card.tsx';
import { Input } from '../ui/Input.tsx';
import { Textarea } from '../ui/Textarea.tsx';
import { FileUpload } from '../ui/FileUpload.tsx';
import { gsap } from '../../lib/gsapConfig.ts';
import { cn } from '../../lib/utils.ts';

export function PostulacionWizard() {
  const [isLaunching, setIsLaunching] = useState(false);
  const rocketRef = useRef<HTMLDivElement>(null);
  const formContentRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLaunching(true);
    
    const tl = gsap.timeline();

    // 1. Hide form content
    tl.to(formContentRef.current, { opacity: 0, y: -20, duration: 0.3 });
    
    // 2. Show rocket
    tl.set(rocketRef.current, { display: 'flex', opacity: 0, y: 100 });
    tl.to(rocketRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'back.out(2)' });
    
    // 3. Rocket rumble
    tl.to(rocketRef.current, { 
      x: 'random(-2, 2)', 
      repeat: 12, 
      duration: 0.05, 
      yoyo: true 
    });

    // 4. Launch!
    tl.to(rocketRef.current, { 
      y: -800, 
      opacity: 0, 
      scale: 0.5, 
      duration: 1, 
      ease: 'power4.in' 
    });

    // 5. Show success
    tl.set(successRef.current, { display: 'flex', opacity: 0, scale: 0.5 });
    tl.to(successRef.current, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.7)' });
  };

  return (
    <ModalContent className="max-h-[90vh] p-0 overflow-hidden lg:max-w-5xl flex flex-col bg-white">
      <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-8 md:p-10 custom-scrollbar-minimal">
        
        {/* Success Message Layer (Initially Hidden) */}
        <div 
          ref={successRef} 
          className="absolute inset-0 flex flex-col items-center justify-center hidden bg-white z-20"
        >
          <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-sm animate-in zoom-in">
            <CheckCircle2 size={56} />
          </div>
          <h2 className="text-3xl font-black text-[var(--text-primary)] mb-4">¡Postulación Enviada!</h2>
          <p className="text-[var(--text-muted)] font-medium leading-relaxed text-center max-w-md px-10">
            Tu propuesta ha sido registrada correctamente. El comité de evaluación revisará tu solicitud y recibirás una notificación pronto.
          </p>
          <Button onClick={() => window.location.href = '/dashboard'} className="mt-10 bg-[var(--text-primary)] text-white px-10 h-14 rounded-2xl font-bold">
            Volver al Dashboard
          </Button>
        </div>

        {/* Rocket Animation Layer (Initially Hidden) */}
        <div 
          ref={rocketRef} 
          className="absolute inset-0 flex flex-col items-center justify-center hidden bg-white z-10 pointer-events-none"
        >
          <div className="relative">
            <Rocket size={100} className="text-[var(--color-brand-500)] rotate-[-45deg]" />
            <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-6 h-24 bg-gradient-to-t from-transparent via-orange-400 to-orange-200 blur-lg opacity-60" />
          </div>
          <h3 className="mt-16 text-2xl font-black text-[var(--text-primary)] tracking-tight uppercase">
            Enviando propuesta...
          </h3>
        </div>

        {/* Main Form Content */}
        <div ref={formContentRef} className={cn("step-container", isLaunching && "pointer-events-none")}>
          <StepForm onSubmit={handleSubmit} />
        </div>
      </div>
    </ModalContent>
  );
}

function StepForm({ onSubmit }: { onSubmit: (e: React.FormEvent) => void }) {
  const [members, setMembers] = useState([{ id: 1, email: '', role: '' }]);

  const addMember = () => setMembers([...members, { id: Date.now(), email: '', role: '' }]);
  const removeMember = (id: number) => setMembers(members.filter(m => m.id !== id));

  return (
    <div className="flex flex-col gap-10">
      <ModalHeader className="mb-2">
        <ModalTitle className="text-xl sm:text-2xl md:text-3xl font-black flex items-center gap-3 sm:gap-4 text-[var(--text-primary)]">
          <div className="p-3 bg-slate-50 text-[var(--text-primary)] rounded-2xl border border-slate-100">
            <FolderOpen size={28} />
          </div>
          Formulario de Postulación
        </ModalTitle>
      </ModalHeader>

      <form onSubmit={onSubmit} className="flex flex-col gap-14">
        {/* Proposal Details */}
        <section className="space-y-8">
          <div className="flex items-center gap-4 text-[var(--text-primary)]">
            <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg"><FileText size={20} /></div>
            <h3 className="font-black text-xl tracking-tight uppercase">Detalles de la propuesta</h3>
          </div>
          <div className="grid gap-8">
            <Input label="Título del proyecto" placeholder="Ej. Sistema de monitoreo IoT..." className="rounded-[20px] focus:border-[var(--text-primary)] focus:ring-[var(--text-primary)]/20" />
            <Textarea label="Resumen (Máx. 500 palabras)" placeholder="Describe brevemente el problema, la solución propuesta y el impacto..." className="focus:border-[var(--text-primary)] focus:ring-[var(--text-primary)]/20" />
            <Textarea label="Metodología / Plan de trabajo" placeholder="¿Cómo planean desarrollar el proyecto? Etapas principales..." className="focus:border-[var(--text-primary)] focus:ring-[var(--text-primary)]/20" />
          </div>
        </section>

        {/* Team Members */}
        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-[var(--text-primary)]">
              <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg"><Users size={20} /></div>
              <h3 className="font-black text-xl tracking-tight uppercase">Equipo de trabajo</h3>
            </div>
            <Button type="button" onClick={addMember} className="bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-white font-black rounded-xl px-5 h-11 flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-blue-100">
              <UserPlus size={18} />
              Añadir miembro
            </Button>
          </div>
          
          <div className="flex flex-col gap-6">
            {/* Team Leader (Locked) */}
            <Card className="p-8 border-l-4 border-l-[var(--text-primary)] bg-slate-50/50 rounded-[24px]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Input label="LÍDER DEL EQUIPO" defaultValue="Usuario Actual" disabled className="bg-slate-100" />
                <Input label="ROL / ESPECIALIDAD" placeholder="Ej. Desarrollador Frontend" className="focus:border-[var(--text-primary)] focus:ring-[var(--text-primary)]/20" />
              </div>
            </Card>

            {/* Dynamic Members */}
            {members.map((member) => (
              <Card key={member.id} className="p-8 border-slate-100 flex items-end gap-6 rounded-[24px]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-1">
                  <Input label="CORREO ELECTRÓNICO INSTITUCIONAL" placeholder="correo@institucion.edu.pe" className="focus:border-[var(--text-primary)] focus:ring-[var(--text-primary)]/20" />
                  <Input label="ROL / ESPECIALIDAD" placeholder="Ej. Diseño UX/UI" className="focus:border-[var(--text-primary)] focus:ring-[var(--text-primary)]/20" />
                </div>
                <Button 
                  type="button"
                  variant="ghost"
                  onClick={() => removeMember(member.id)}
                  className="mb-1 p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all h-auto w-auto border-none"
                >
                  <Trash2 size={22} />
                </Button>
              </Card>
            ))}
          </div>
        </section>

        {/* File Uploads */}
        <section className="space-y-8">
          <div className="flex items-center gap-4 text-[var(--text-primary)]">
            <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg"><FolderOpen size={20} /></div>
            <h3 className="font-black text-xl tracking-tight uppercase">Archivos adjuntos</h3>
          </div>
          <div className="grid gap-8">
            <FileUpload 
              label="1. Carta de motivación y compromiso" 
              description="Soporta PDF o DOCX hasta 5MB" 
              required 
            />
            <FileUpload 
              label="2. Presupuesto estimado (Opcional)" 
              description="Soporta XLSX o CSV hasta 5MB" 
              type="excel" 
            />
          </div>
        </section>

        <div className="flex flex-col-reverse sm:flex-row items-center justify-end pt-8 sm:pt-12 border-t border-slate-100 gap-4">
          <Button type="submit" size="lg" className="px-10 sm:px-16 rounded-[22px] shadow-2xl h-[56px] sm:h-[64px] font-bold w-full sm:w-auto bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-white transition-all active:scale-95 group">
            Enviar postulación
            <Rocket size={18} className="ml-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </Button>
        </div>
      </form>
    </div>
  );
}

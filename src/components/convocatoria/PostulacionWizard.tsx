import { useState, useRef } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  UserPlus, 
  Trash2, 
  FileText, 
  Users, 
  FolderOpen,
  ArrowRight,
  Rocket,
  Check
} from 'lucide-react';
import { ModalContent, ModalHeader, ModalTitle } from '../ui/Modal.tsx';
import { Button } from '../ui/Button.tsx';
import { Card } from '../ui/Card.tsx';
import { Input } from '../ui/Input.tsx';
import { Textarea } from '../ui/Textarea.tsx';
import { FileUpload } from '../ui/FileUpload.tsx';
import { cn } from '../../lib/utils.ts';
import { gsap } from '../../lib/gsapConfig.ts';

export function PostulacionWizard() {
  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const rocketRef = useRef<HTMLDivElement>(null);

  const nextStep = () => {
    gsap.to('.step-container', {
      opacity: 0,
      x: -20,
      duration: 0.3,
      onComplete: () => {
        setStep(2);
        gsap.fromTo('.step-container', 
          { opacity: 0, x: 20 },
          { opacity: 1, x: 0, duration: 0.4 }
        );
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    
    // Rocket Animation
    setTimeout(() => {
      if (rocketRef.current) {
        const tl = gsap.timeline();
        tl.to(rocketRef.current, {
          y: -800,
          opacity: 0,
          duration: 1.5,
          ease: "power4.in",
          onComplete: () => {
            gsap.fromTo('.success-message', 
              { opacity: 0, scale: 0.8 },
              { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.7)" }
            );
          }
        });
        
        // Shake animation before launch
        gsap.to(rocketRef.current, {
          x: "random(-2, 2)",
          repeat: 10,
          duration: 0.05,
          yoyo: true
        });
      }
    }, 100);
  };

  if (isSubmitted) {
    return (
      <ModalContent className="h-[500px] flex items-center justify-center overflow-hidden bg-white">
        <div className="relative flex flex-col items-center">
          <div ref={rocketRef} className="text-[var(--color-brand-500)] mb-8">
            <Rocket size={80} className="rotate-[-45deg]" />
          </div>
          
          <div className="success-message opacity-0 flex flex-col items-center text-center px-10">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
              <Check size={40} strokeWidth={3} />
            </div>
            <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-4">¡Postulación Enviada!</h2>
            <p className="text-[var(--text-muted)] font-medium leading-relaxed">
              Tu propuesta ha sido registrada correctamente. El comité de evaluación revisará tu solicitud y recibirás una notificación pronto.
            </p>
          </div>
        </div>
      </ModalContent>
    );
  }

  return (
    <ModalContent className="max-h-[90vh] p-0 overflow-hidden lg:max-w-5xl flex flex-col">
      <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-8 md:p-10 custom-scrollbar-minimal">
        <div ref={containerRef} className="step-container">
          {step === 1 ? (
            <StepRequirements onContinue={nextStep} />
          ) : (
            <StepForm onBack={() => setStep(1)} onSubmit={handleSubmit} />
          )}
        </div>
      </div>
    </ModalContent>
  );
}

function StepRequirements({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="flex flex-col gap-10">
      <ModalHeader className="mb-4">
        <ModalTitle className="text-2xl sm:text-3xl md:text-4xl font-bold text-center tracking-tight">Proceso de Postulación</ModalTitle>
      </ModalHeader>

      <div className="space-y-10">
        {/* Requisitos Section */}
        <section>
          <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
            <div className="w-1.5 h-6 bg-[var(--color-brand-500)] rounded-full" />
            Requisitos de Postulación
          </h3>
          <Card className="p-8 bg-slate-50/50 border-slate-100 rounded-[24px]">
            <ul className="flex flex-col gap-5">
              <li className="flex items-center gap-4 text-[var(--text-secondary)] font-medium text-sm sm:text-base md:text-lg">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                Estudiantes de 6to ciclo en adelante.
              </li>
              <li className="flex items-center gap-4 text-[var(--text-secondary)] font-medium text-sm sm:text-base md:text-lg">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                Conocimientos en sistemas de energía o electrónica básica.
              </li>
              <li className="flex items-center gap-4 text-[var(--text-secondary)] font-medium text-sm sm:text-base md:text-lg">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                Disponibilidad de 10 horas semanales.
              </li>
            </ul>
          </Card>
        </section>

        {/* Cronograma Section */}
        <section>
          <h3 className="text-xl font-bold text-[var(--text-primary)] mb-10 flex items-center gap-3">
            <div className="w-1.5 h-6 bg-[var(--color-brand-500)] rounded-full" />
            Cronograma de la Convocatoria
          </h3>
          <div className="flex flex-col gap-0 pl-4 border-l-2 border-slate-100 ml-3">
            <TimelineItem 
              title="Apertura de Convocatoria" 
              desc="Inicia la recepción de propuestas." 
              badge="Ya inició" 
              status="completed" 
            />
            <TimelineItem 
              title="Cierre de Postulaciones" 
              desc="Fecha límite para enviar el formulario y adjuntos." 
              badge="Cierre 20 Abr" 
              status="current" 
            />
            <TimelineItem 
              title="Proceso de Evaluación" 
              desc="Los mentores revisarán y validarán las propuestas enviadas." 
              badge="Próximamente" 
              status="upcoming" 
            />
            <TimelineItem 
              title="Publicación de Resultados" 
              desc="Anuncio de los equipos seleccionados para participar en el proyecto." 
              badge="Próximamente" 
              status="upcoming" 
              isLast
            />
          </div>
        </section>
      </div>

      <div className="flex justify-center mt-10">
        <Button 
          size="lg" 
          className="px-8 sm:px-16 py-6 sm:py-8 text-base sm:text-xl rounded-[24px] group shadow-2xl w-full sm:w-auto"
          onClick={onContinue}
        >
          Continuar con la postulación
          <ArrowRight className="ml-3 group-hover:translate-x-2 transition-transform" />
        </Button>
      </div>
    </div>
  );
}

function StepForm({ onBack, onSubmit }: { onBack: () => void, onSubmit: (e: React.FormEvent) => void }) {
  const [members, setMembers] = useState([{ id: 1, email: '', role: '' }]);

  const addMember = () => setMembers([...members, { id: Date.now(), email: '', role: '' }]);
  const removeMember = (id: number) => setMembers(members.filter(m => m.id !== id));

  return (
    <div className="flex flex-col gap-10">
      <ModalHeader className="mb-2">
        <ModalTitle className="text-xl sm:text-2xl md:text-3xl font-bold flex items-center gap-3 sm:gap-4">
          <div className="p-3 bg-blue-50 text-[var(--color-brand-500)] rounded-2xl">
            <FolderOpen size={28} />
          </div>
          Formulario de Postulación
        </ModalTitle>
      </ModalHeader>

      <form onSubmit={onSubmit} className="flex flex-col gap-14">
        {/* Proposal Details */}
        <section className="space-y-8">
          <div className="flex items-center gap-4 text-[var(--color-brand-600)]">
            <div className="p-2 bg-blue-50 rounded-lg"><FileText size={20} /></div>
            <h3 className="font-bold text-xl tracking-tight">Detalles de la propuesta</h3>
          </div>
          <div className="grid gap-8">
            <Input label="Título del proyecto" placeholder="Ej. Sistema de monitoreo IoT..." className="rounded-[20px]" />
            <Textarea label="Resumen (Máx. 500 palabras)" placeholder="Describe brevemente el problema, la solución propuesta y el impacto..." />
            <Textarea label="Metodología / Plan de trabajo" placeholder="¿Cómo planean desarrollar el proyecto? Etapas principales..." />
          </div>
        </section>

        {/* Team Members */}
        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-[var(--color-brand-600)]">
              <div className="p-2 bg-blue-50 rounded-lg"><Users size={20} /></div>
              <h3 className="font-bold text-xl tracking-tight">Equipo de trabajo</h3>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={addMember} className="text-[var(--color-brand-600)] hover:bg-blue-50 font-bold">
              <UserPlus size={18} className="mr-2" />
              Añadir miembro
            </Button>
          </div>
          
          <div className="flex flex-col gap-6">
            {/* Team Leader (Locked) */}
            <Card className="p-8 border-l-4 border-l-[var(--color-brand-600)] bg-slate-50/50 rounded-[24px]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Input label="LÍDER DEL EQUIPO" defaultValue="Usuario Actual" disabled className="bg-slate-100" />
                <Input label="ROL / ESPECIALIDAD" placeholder="Ej. Desarrollador Frontend" />
              </div>
            </Card>

            {/* Dynamic Members */}
            {members.map((member) => (
              <Card key={member.id} className="p-8 border-slate-100 flex items-end gap-6 rounded-[24px]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-1">
                  <Input label="CORREO ELECTRÓNICO INSTITUCIONAL" placeholder="correo@institucion.edu.pe" />
                  <Input label="ROL / ESPECIALIDAD" placeholder="Ej. Diseño UX/UI" />
                </div>
                <button 
                  type="button"
                  onClick={() => removeMember(member.id)}
                  className="mb-1 p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                >
                  <Trash2 size={22} />
                </button>
              </Card>
            ))}
          </div>
        </section>

        {/* File Uploads */}
        <section className="space-y-8">
          <div className="flex items-center gap-4 text-[var(--color-brand-600)]">
            <div className="p-2 bg-blue-50 rounded-lg"><FolderOpen size={20} /></div>
            <h3 className="font-bold text-xl tracking-tight">Archivos adjuntos</h3>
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

        <div className="flex flex-col-reverse sm:flex-row items-center justify-between pt-8 sm:pt-12 border-t border-slate-100 gap-4">
          <Button type="button" variant="ghost" onClick={onBack} className="rounded-[18px] px-8 sm:px-10 h-[48px] sm:h-[56px] font-bold w-full sm:w-auto">
            Regresar
          </Button>
          <Button type="submit" size="lg" className="px-10 sm:px-16 rounded-[22px] shadow-2xl h-[56px] sm:h-[64px] font-bold w-full sm:w-auto">
            Enviar postulación
          </Button>
        </div>
      </form>
    </div>
  );
}

function TimelineItem({ title, desc, badge, status, isLast }: { 
  title: string, 
  desc: string, 
  badge: string, 
  status: 'completed' | 'current' | 'upcoming',
  isLast?: boolean
}) {
  return (
    <div className={cn("relative pl-12 pb-12", isLast && "pb-0")}>
      {/* Dot */}
      <div className={cn(
        "absolute left-[-13px] top-1 w-6 h-6 rounded-full border-[5px] border-white shadow-md z-10 flex items-center justify-center",
        status === 'completed' && "bg-emerald-500",
        status === 'current' && "bg-amber-500",
        status === 'upcoming' && "bg-slate-200"
      )}>
        {status === 'completed' ? (
          <CheckCircle2 size={12} className="text-white" />
        ) : status === 'current' ? (
          <Circle size={8} fill="currentColor" className="text-white" />
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        <h4 className="font-bold text-xl text-[var(--text-primary)] leading-none">{title}</h4>
        <p className="text-base text-slate-400 font-medium leading-relaxed">{desc}</p>
        <div className={cn(
          "inline-flex self-start px-4 py-1.5 rounded-xl text-[11px] font-bold tracking-widest uppercase",
          status === 'completed' && "bg-blue-50 text-blue-600 border border-blue-100",
          status === 'current' && "bg-amber-50 text-amber-600 border border-amber-100",
          status === 'upcoming' && "bg-slate-100 text-slate-400 border border-slate-200"
        )}>
          {badge}
        </div>
      </div>
    </div>
  );
}

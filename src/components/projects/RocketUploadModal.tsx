import { useState, useRef } from 'react';
import { Rocket, X, Upload, CheckCircle2, FileText } from 'lucide-react';
import { Button } from '../ui/Button';
import { gsap } from '../../lib/gsapConfig.ts';
import { useGSAP } from '@gsap/react';
import { cn } from '../../lib/utils.ts';

interface RocketUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: (fileName: string) => void;
  currentFileName?: string;
}

export function RocketUploadModal({ isOpen, onClose, onUploadSuccess, currentFileName }: RocketUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const modalRef = useRef<HTMLDivElement>(null);
  const rocketRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (isOpen) {
      gsap.fromTo(modalRef.current, 
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' }
      );
    }
  }, { dependencies: [isOpen] });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = () => {
    if (!file && !currentFileName) return;
    
    setIsUploading(true);

    const tl = gsap.timeline({
      onComplete: () => {
        setTimeout(() => {
          onUploadSuccess(file?.name || 'Archivo_actualizado.pdf');
          resetAndClose();
        }, 2000);
      }
    });

    // 1. Hide current content
    tl.to(contentRef.current, { opacity: 0, y: -20, duration: 0.3 });
    
    // 2. Show rocket
    tl.set(rocketRef.current, { display: 'flex', opacity: 0, y: 50 });
    tl.to(rocketRef.current, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(2)' });
    
    // 3. Rocket rumble/vibration
    tl.to(rocketRef.current, { 
      x: 'random(-2, 2)', 
      repeat: 10, 
      duration: 0.05, 
      yoyo: true 
    });

    // 4. Launch!
    tl.to(rocketRef.current, { 
      y: -500, 
      opacity: 0, 
      scale: 0.5, 
      duration: 0.8, 
      ease: 'power4.in' 
    });

    // 5. Show success
    tl.set(successRef.current, { display: 'flex', opacity: 0, scale: 0.5 });
    tl.to(successRef.current, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' });
  };

  const resetAndClose = () => {
    onClose();
    // Small delay to allow modal close animation before resetting state
    setTimeout(() => {
      setFile(null);
      setIsUploading(false);
    }, 500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
        onClick={isUploading ? undefined : resetAndClose}
      />
      
      <div 
        ref={modalRef}
        className="relative w-full max-w-md bg-white rounded-[32px] shadow-2xl overflow-hidden"
      >
        <Button 
          variant="ghost"
          onClick={resetAndClose}
          disabled={isUploading}
          className="absolute top-6 right-6 p-2 h-auto w-auto rounded-full hover:bg-slate-100 transition-colors z-10 disabled:opacity-0 border-none shrink-0"
        >
          <X size={20} className="text-slate-400" />
        </Button>

        <div className="p-8 pt-12 min-h-[400px] flex flex-col items-center justify-center text-center">
          
          {/* Main Content */}
          <div ref={contentRef} className={cn("w-full flex flex-col items-center", isUploading && "pointer-events-none")}>
            <div className="w-20 h-20 bg-[var(--color-brand-50)] text-[var(--color-brand-500)] rounded-3xl flex items-center justify-center mb-6">
              <Upload size={40} />
            </div>
            
            <h2 className="text-2xl font-black text-[var(--text-primary)] mb-2">
              {currentFileName ? 'Reemplazar entrega' : 'Subir entregable'}
            </h2>
            <p className="text-sm text-slate-500 mb-8 max-w-[280px]">
              {currentFileName 
                ? `Estás reemplazando "${currentFileName}"` 
                : 'Arrastra tu archivo aquí o haz clic para buscar en tu equipo'}
            </p>

            <label className="w-full relative group cursor-pointer">
              <input 
                type="file" 
                className="hidden" 
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.zip"
              />
              <div className={cn(
                "w-full py-10 border-2 border-dashed rounded-2xl transition-all flex flex-col items-center justify-center gap-2",
                file 
                  ? "border-emerald-200 bg-emerald-50/50" 
                  : "border-slate-200 group-hover:border-[var(--color-brand-300)] group-hover:bg-slate-50"
              )}>
                {file ? (
                  <>
                    <FileText size={32} className="text-emerald-500" />
                    <span className="text-sm font-bold text-emerald-700 truncate max-w-[200px]">
                      {file.name}
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:text-[var(--color-brand-500)] group-hover:bg-white transition-all">
                      <Upload size={20} />
                    </div>
                    <span className="text-xs font-bold text-slate-400 group-hover:text-slate-600">
                      Seleccionar archivo
                    </span>
                  </>
                )}
              </div>
            </label>

            <Button 
              onClick={handleUpload}
              disabled={!file && !currentFileName}
              className={cn(
                "w-full mt-8 rounded-2xl h-14 font-bold text-white shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none border-none",
                file ? "bg-[var(--color-brand-500)] shadow-[var(--color-brand-200)] hover:brightness-110" : "bg-slate-800 hover:bg-slate-900"
              )}
            >
              {currentFileName ? 'Actualizar entrega' : 'Enviar ahora'}
            </Button>
          </div>

          {/* Rocket Animation Layer */}
          <div 
            ref={rocketRef} 
            className="absolute inset-0 flex flex-col items-center justify-center hidden bg-white pointer-events-none"
          >
            <div className="relative">
              <Rocket size={80} className="text-[var(--color-brand-500)] rotate-[-45deg]" />
              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-4 h-20 bg-gradient-to-t from-transparent via-orange-400 to-orange-200 blur-md opacity-50" />
            </div>
            <h3 className="mt-12 text-xl font-black text-[var(--text-primary)] tracking-tight">
              ¡Despegando entrega!
            </h3>
          </div>

          {/* Success Message */}
          <div 
            ref={successRef} 
            className="absolute inset-0 flex flex-col items-center justify-center hidden bg-white pointer-events-none"
          >
            <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-sm">
              <CheckCircle2 size={56} />
            </div>
            <h3 className="text-2xl font-black text-[var(--text-primary)]">¡Éxito total!</h3>
            <p className="text-sm text-slate-500 mt-2 font-medium">Tu archivo se ha subido correctamente</p>
          </div>

        </div>
      </div>
    </div>
  );
}

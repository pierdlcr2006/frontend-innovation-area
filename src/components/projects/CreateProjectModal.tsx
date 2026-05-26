import { useState } from 'react';
import { 
  Modal, 
  ModalContent, 
  ModalHeader, 
  ModalTitle, 
  ModalDescription 
} from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/Select';
import type { CreateProjectPayload } from '../../features/admin/types';

interface CreateProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (payload: CreateProjectPayload) => Promise<any>;
}

export function CreateProjectModal({ open, onOpenChange, onCreate }: CreateProjectModalProps) {
  const [name, setName] = useState('');
  const [executiveSummary, setExecutiveSummary] = useState('');
  const [innovationLineId, setInnovationLineId] = useState('SUSTAINABILITY');
  const [campusCode, setCampusCode] = useState('LIMA');
  const [careerCode, setCareerCode] = useState('Diseño y Desarrollo de Software');
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
 
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !executiveSummary || !innovationLineId || !campusCode || !careerCode) return;
    setIsPending(true);
    setError(null);
    try {
      await onCreate({
        name,
        description: executiveSummary,
        executiveSummary,
        innovationLineCode: innovationLineId,
        campusCode,
        careerCode,
        visibility: 'PUBLIC'
      });
      // Reset form
      setName('');
      setExecutiveSummary('');
      setInnovationLineId('SUSTAINABILITY');
      setCampusCode('LIMA');
      setCareerCode('Diseño y Desarrollo de Software');
      onOpenChange(false);
    } catch (err: any) {
      setError(err?.message || 'Error al crear el proyecto');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-xl p-6 bg-[var(--surface-base)] border border-[var(--border-default)] rounded-[var(--radius-xl)] shadow-[var(--shadow-modal)] focus:outline-none">
        <ModalHeader className="border-b border-[var(--border-subtle)] pb-4 mb-5">
          <ModalTitle className="text-xl font-black text-[var(--text-primary)] uppercase tracking-tight">Registrar Nuevo Proyecto</ModalTitle>
          <ModalDescription className="text-xs text-[var(--text-muted)] font-medium">Inicia un nuevo proyecto de innovación en la plataforma del CDI.</ModalDescription>
        </ModalHeader>

        {error && (
          <div className="bg-[var(--color-danger-bg)] border border-[var(--color-danger)] text-[var(--color-danger)] px-4 py-2.5 rounded-[var(--radius-md)] text-xs font-bold mb-4 animate-in fade-in slide-in-from-top-1">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">Nombre del Proyecto</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: EcoTech 2024 - Riego Inteligente"
              className="text-xs h-10 border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)]"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">Resumen Ejecutivo</label>
            <Textarea
              value={executiveSummary}
              onChange={(e) => setExecutiveSummary(e.target.value)}
              placeholder="Describe brevemente los objetivos y la solución del proyecto..."
              className="text-xs min-h-[90px] border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)] placeholder:text-[var(--text-muted)]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">Línea de Innovación</label>
              <Select value={innovationLineId} onValueChange={setInnovationLineId}>
                <SelectTrigger className="h-10 text-xs border-[var(--border-default)] bg-[var(--surface-base)]">
                  <SelectValue placeholder="Línea" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SUSTAINABILITY">Sostenibilidad</SelectItem>
                  <SelectItem value="INDUSTRY_4_0">Industria 4.0</SelectItem>
                  <SelectItem value="EDTECH">Tecnología Educativa</SelectItem>
                  <SelectItem value="ENTREPRENEURSHIP">Emprendimiento</SelectItem>
                  <SelectItem value="SOCIAL_INNOVATION">Innovación Social</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">Sede</label>
              <Select value={campusCode} onValueChange={setCampusCode}>
                <SelectTrigger className="h-10 text-xs border-[var(--border-default)] bg-[var(--surface-base)]">
                  <SelectValue placeholder="Sede" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LIMA">Lima</SelectItem>
                  <SelectItem value="AREQUIPA">Arequipa</SelectItem>
                  <SelectItem value="TRUJILLO">Trujillo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">Carrera Académica</label>
            <Select value={careerCode} onValueChange={setCareerCode}>
              <SelectTrigger className="h-10 text-xs border-[var(--border-default)] bg-[var(--surface-base)]">
                <SelectValue placeholder="Selecciona carrera" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Diseño y Desarrollo de Software">Diseño y Desarrollo de Software</SelectItem>
                <SelectItem value="Electricidad Industrial">Electricidad Industrial</SelectItem>
                <SelectItem value="Tecnología Agrícola">Tecnología Agrícola</SelectItem>
                <SelectItem value="Mecatrónica Industrial">Mecatrónica Industrial</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 justify-end pt-3 border-t border-[var(--border-subtle)]">
            <Button
              type="button"
              variant="outlined"
              onClick={() => onOpenChange(false)}
              className="h-9 px-4 text-xs font-bold"
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="navy"
              className="h-9 px-4 text-xs font-bold"
              disabled={isPending}
            >
              {isPending ? 'Registrando...' : 'Registrar Proyecto'}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
export default CreateProjectModal;

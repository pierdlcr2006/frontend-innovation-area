import { useEffect, useState } from 'react';
import { 
  Modal, 
  ModalContent, 
  ModalHeader, 
  ModalTitle, 
  ModalDescription 
} from '../ui/Modal';
import { Button } from '../ui/Button';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/Select';
import type { AdminProjectSummary, UpdateProjectPayload } from '../../features/admin/types';

interface EditProjectModalProps {
  open: boolean;
  project: AdminProjectSummary | null;
  onOpenChange: (open: boolean) => void;
  onUpdate: (projectId: string, payload: UpdateProjectPayload) => Promise<any>;
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function mapIdToCode(idOrCode: string | null | undefined): string {
  if (!idOrCode) return 'SUSTAINABILITY';
  const upper = idOrCode.trim().toUpperCase();
  if (upper.endsWith('000000000001') || upper === 'EDTECH') return 'EDTECH';
  if (upper.endsWith('000000000002') || upper === 'INDUSTRY_4_0') return 'INDUSTRY_4_0';
  if (upper.endsWith('000000000003') || upper === 'SUSTAINABILITY') return 'SUSTAINABILITY';
  if (upper.endsWith('000000000004') || upper === 'ENTREPRENEURSHIP') return 'ENTREPRENEURSHIP';
  if (upper.endsWith('000000000005') || upper === 'SOCIAL_INNOVATION') return 'SOCIAL_INNOVATION';
  return idOrCode;
}

function mapCareerCode(career: string | null | undefined): string {
  if (!career) return 'Diseño y Desarrollo de Software';
  const c = career.trim().toUpperCase();
  if (c.includes('SOFTWARE') || c.includes('DISEÑO') || c.includes('DISENO')) return 'Diseño y Desarrollo de Software';
  if (c.includes('ELECTRICIDAD')) return 'Electricidad Industrial';
  if (c.includes('AGRÍCOLA') || c.includes('AGRICOLA')) return 'Tecnología Agrícola';
  if (c.includes('MECATRÓNICA') || c.includes('MECATRONICA')) return 'Mecatrónica Industrial';
  return career;
}

function mapCampusCode(campus: string | null | undefined): string {
  if (!campus) return 'LIMA';
  const c = campus.trim().toUpperCase();
  if (c === 'LIMA') return 'LIMA';
  if (c === 'AREQUIPA') return 'AREQUIPA';
  if (c === 'TRUJILLO') return 'TRUJILLO';
  return campus;
}

export function EditProjectModal({ open, project, onOpenChange, onUpdate }: EditProjectModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [executiveSummary, setExecutiveSummary] = useState('');
  const [innovationLineId, setInnovationLineId] = useState('SUSTAINABILITY');
  const [campusCode, setCampusCode] = useState('LIMA');
  const [careerCode, setCareerCode] = useState('Diseño y Desarrollo de Software');
  const [startDate, setStartDate] = useState(getTodayDate);
  const [endDate, setEndDate] = useState(getTodayDate);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (project) {
      setName(project.name || '');
      setDescription(project.description || project.executiveSummary || '');
      setExecutiveSummary(project.executiveSummary || '');
      setInnovationLineId(mapIdToCode(project.innovationLineId));
      setCampusCode(mapCampusCode(project.campusCode));
      setCareerCode(mapCareerCode(project.careerCode));
      setStartDate(project.startDate ? project.startDate.slice(0, 10) : getTodayDate());
      setEndDate(project.endDate ? project.endDate.slice(0, 10) : getTodayDate());
      setError(null);
    }
  }, [project, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    if (!name || !description || !executiveSummary || !innovationLineId || !campusCode || !careerCode || !startDate || !endDate) return;
    
    if (new Date(endDate).getTime() < new Date(startDate).getTime()) {
      setError('La fecha de fin no puede ser anterior a la fecha de inicio.');
      return;
    }
    
    setIsPending(true);
    setError(null);
    try {
      await onUpdate(project.id, {
        name,
        description,
        executiveSummary,
        innovationLineCode: innovationLineId,
        campusCode,
        careerCode,
        startDate,
        endDate,
        visibility: project.visibility || 'PUBLIC'
      });
      onOpenChange(false);
    } catch (err: any) {
      setError(err?.message || 'Error al actualizar el proyecto');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-xl rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-6)] shadow-[var(--shadow-modal)] focus:outline-none">
        <ModalHeader data-modal-step className="mb-[var(--space-5)] border-b border-[var(--border-subtle)] pb-[var(--space-4)]">
          <ModalTitle className="text-[length:var(--text-xl)] font-black uppercase tracking-tight text-[var(--text-primary)]">Editar proyecto</ModalTitle>
          <ModalDescription className="text-[length:var(--text-xs)] font-medium text-[var(--text-muted)]">Modifica los detalles del proyecto de innovación seleccionado.</ModalDescription>
        </ModalHeader>

        {error && (
          <div data-modal-step>
            <FeedbackAlert type="error" message={error} className="mb-[var(--space-4)]" />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div data-modal-step className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">Nombre del Proyecto</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: EcoTech 2024 - Riego Inteligente"
              className="text-xs h-10 border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)]"
              required
            />
          </div>

          <div data-modal-step className="space-y-1">
            <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">Descripción</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe el alcance, contexto y necesidad que atiende el proyecto..."
              className="min-h-[80px] border-[var(--border-default)] bg-[var(--surface-base)] text-xs placeholder:text-[var(--text-muted)] focus:border-[var(--border-accent)]"
              required
            />
          </div>

          <div data-modal-step className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">Resumen Ejecutivo</label>
            <Textarea
              value={executiveSummary}
              onChange={(e) => setExecutiveSummary(e.target.value)}
              placeholder="Describe brevemente los objetivos y la solución del proyecto..."
              className="text-xs min-h-[90px] border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)] placeholder:text-[var(--text-muted)]"
              required
            />
          </div>

          <div data-modal-step className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div data-modal-step className="space-y-1">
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

            <div data-modal-step className="space-y-1">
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

          <div data-modal-step className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">Fecha de inicio</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-10 border-[var(--border-default)] bg-[var(--surface-base)] text-xs focus:border-[var(--border-accent)]"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">Fecha de fin</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                className="h-10 border-[var(--border-default)] bg-[var(--surface-base)] text-xs focus:border-[var(--border-accent)]"
                required
              />
            </div>
          </div>

          <div data-modal-step className="space-y-1">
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

          <div data-modal-step className="flex gap-2 justify-end pt-3 border-t border-[var(--border-subtle)]">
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
              className="h-9 border border-[var(--border-brand)] px-4 text-xs font-bold"
              disabled={isPending}
            >
              {isPending ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
export default EditProjectModal;

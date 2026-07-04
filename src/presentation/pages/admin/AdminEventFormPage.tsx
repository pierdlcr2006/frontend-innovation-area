import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, Plus } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Button } from '../../components/ui/Button';
import { CancelButton } from '../../components/ui/CancelButton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { Switch } from '../../components/ui/Switch';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { useAdminEvents } from '../../hooks/admin/useAdminEvents';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';

const EVENT_TYPE_OPTIONS = [
  { value: 'PITCH_COMPETITION', label: 'Pitch Competition' },
  { value: 'INNOVATION_CHALLENGE', label: 'Innovation Challenge' },
];

export function AdminEventFormPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(eventId);
  const events = useAdminEvents();

  const [type, setType] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(!isEdit);

  useEffect(() => {
    if (!isEdit || events.isLoading || hydrated) return;
    const event = events.events.find((item) => item.id === eventId);
    if (event) {
      setType(event.type);
      setName(event.name);
      setDescription(event.description ?? '');
      setActive(event.active);
      setHydrated(true);
    }
  }, [isEdit, events.isLoading, events.events, eventId, hydrated]);

  const typeError = submitted && !isEdit && !type.trim() ? 'Selecciona un tipo.' : '';
  const nameError = submitted && !name.trim() ? 'Ingresa un nombre.' : '';

  const handleSubmit = async (evt: FormEvent) => {
    evt.preventDefault();
    setSubmitted(true);
    setError(null);

    if (!name.trim() || (!isEdit && !type.trim())) return;

    try {
      if (isEdit) {
        await events.updateEvent(eventId!, { name: name.trim(), description: description.trim() || undefined, active });
        navigate('/admin/events', { state: { feedback: { type: 'success', message: 'Evento actualizado correctamente.' } } });
      } else {
        await events.createEvent({ type: type.trim().toUpperCase(), name: name.trim(), description: description.trim() });
        navigate('/admin/events', { state: { feedback: { type: 'success', message: 'Evento creado correctamente.' } } });
      }
    } catch (err) {
      const message = err instanceof ApiClientError && err.message
        ? err.message
        : translateApiError(err, isEdit ? 'No se pudo actualizar el evento. Intenta de nuevo.' : 'No se pudo crear el evento. Intenta de nuevo.');
      setError(message);
    }
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Creación de eventos', href: '/admin/events' },
        { label: isEdit ? 'Editar evento' : 'Crear evento', active: true },
      ]}
      className="pb-20"
    >
      {error && <FeedbackAlert type="error" message={error} onDismiss={() => setError(null)} />}

      <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-5)]">
        <Card className="space-y-[var(--space-4)]">
          <div>
            <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
              {isEdit ? 'Editar evento' : 'Crear evento de innovación'}
            </h2>
            {isEdit && (
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                El tipo no se puede modificar una vez creado el evento.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
            <div>
              <AdminSelectField
                label="Tipo"
                value={type}
                options={EVENT_TYPE_OPTIONS}
                onChange={setType}
                disabled={isEdit || !hydrated}
                placeholder="Selecciona un tipo"
                labelClassName="font-semibold"
                triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
              />
              {typeError && <p className="mt-1 text-[length:var(--text-xs)] font-bold text-[var(--color-danger)]">{typeError}</p>}
            </div>

            <Input
              label="Nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre del evento"
              error={nameError}
              disabled={!hydrated}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          {isEdit && (
            <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-4)] py-[var(--space-3)] shadow-[var(--shadow-xs)]">
              <div>
                <p className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Evento activo</p>
                <p className="text-xs text-[var(--text-muted)]">Los eventos inactivos no aceptan nuevas ediciones.</p>
              </div>
              <Switch checked={active} onChange={setActive} disabled={!hydrated} />
            </div>
          )}

          <Textarea
            label="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe el evento de innovación"
            disabled={!hydrated}
            labelClassName="font-semibold"
            className="min-h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] py-[var(--space-3)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
          />
        </Card>

        <div className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:items-center sm:justify-end">
          <CancelButton
            onClick={() => navigate('/admin/events')}
            disabled={events.isMutating}
            className="h-10 px-5 text-xs font-bold shadow-[var(--shadow-card)]"
          />
          <Button
            type="submit"
            variant="navy"
            disabled={events.isMutating || !hydrated}
            className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
          >
            {isEdit ? <Save size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
            {events.isMutating ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear evento'}
          </Button>
        </div>
      </form>
    </PageWrapper>
  );
}

export default AdminEventFormPage;

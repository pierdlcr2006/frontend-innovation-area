import { useEffect, useMemo, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { AdminTable } from '../../components/admin/AdminTable';
import { AdminFormModal } from '../../components/admin/AdminFormModal';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useAdminEvents } from '../../hooks/admin/useAdminEvents';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';
import type { InnovationEvent } from '@domain';
import type { CreateEventPayload, UpdateEventPayload } from '@application/dtos';

type EventStatusFilter = 'all' | 'active' | 'inactive';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

export function AdminEventsPage() {
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<InnovationEvent | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<EventStatusFilter>('active');
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const events = useAdminEvents();

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const filteredEvents = useMemo(() => {
    const term = search.trim().toLowerCase();
    const statusEvents = events.events.filter((event) => {
      if (statusFilter === 'active') return event.active;
      if (statusFilter === 'inactive') return !event.active;
      return true;
    });

    if (!term) return statusEvents;

    return statusEvents.filter((event) => (
      event.type.toLowerCase().includes(term)
      || event.name.toLowerCase().includes(term)
      || (event.description ?? '').toLowerCase().includes(term)
    ));
  }, [events.events, search, statusFilter]);

  const openCreateModal = () => {
    setSelectedEvent(null);
    setIsModalOpen(true);
  };

  const openEditModal = (event: InnovationEvent) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  };

  const closeModal = (open: boolean) => {
    setIsModalOpen(open);
    if (!open) setSelectedEvent(null);
  };

  const handleSubmit = async (payload: CreateEventPayload | UpdateEventPayload, eventId?: string) => {
    try {
      if (eventId) {
        const updated = await events.updateEvent(eventId, payload as UpdateEventPayload);
        setFeedback({ type: 'success', message: 'Evento actualizado correctamente.' });
        return updated;
      }
      const created = await events.createEvent(payload as CreateEventPayload);
      setFeedback({ type: 'success', message: 'Evento creado correctamente.' });
      return created;
    } catch (error) {
      closeModal(false);
      // Mostrar el mensaje real del backend (p. ej. valores válidos de `type`);
      // si no lo hay, caer al traductor genérico.
      const message = error instanceof ApiClientError && error.message
        ? error.message
        : translateApiError(error, eventId ? 'No se pudo actualizar el evento. Intenta de nuevo.' : 'No se pudo crear el evento. Intenta de nuevo.');
      setFeedback({ type: 'error', message });
      return null;
    }
  };

  return (
    <>
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Creación de eventos', active: true },
        ]}
        className="pb-20"
      >
        {feedback && (
          <FeedbackAlert
            type={feedback.type}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        )}

        <AdminToolbar
          search={{
            ariaLabel: 'Buscar eventos',
            value: search,
            placeholder: 'Buscar por tipo, nombre o descripción',
            onChange: setSearch,
          }}
          filters={[
            {
              ariaLabel: 'Filtrar eventos por estado',
              value: statusFilter,
              placeholder: 'Estado',
              options: [
                { value: 'all', label: 'Todos los estados' },
                { value: 'active', label: 'Activos' },
                { value: 'inactive', label: 'Inactivos' },
              ],
              onChange: (value) => setStatusFilter(value as EventStatusFilter),
            },
          ]}
          actionLabel="Crear evento"
          onAction={openCreateModal}
          actionDisabled={events.isMutating}
        />

        <AdminTable
          type="events"
          items={filteredEvents}
          isLoading={events.isLoading}
          isCompact={isNarrow}
          onEdit={openEditModal}
        />
      </PageWrapper>

      <AdminFormModal
        open={isModalOpen}
        onOpenChange={closeModal}
        type="event"
        initialData={selectedEvent}
        isSaving={events.isMutating}
        onSubmit={handleSubmit}
      />
    </>
  );
}

export default AdminEventsPage;

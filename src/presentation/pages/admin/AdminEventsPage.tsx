import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { AdminTable } from '../../components/admin/AdminTable';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useAdminEvents } from '../../hooks/admin/useAdminEvents';
import type { InnovationEvent } from '@domain';

type EventStatusFilter = 'all' | 'active' | 'inactive';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

export function AdminEventsPage() {
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<EventStatusFilter>('active');
  const [feedback, setFeedback] = useState<FeedbackState>(
    (location.state as { feedback?: FeedbackState })?.feedback ?? null
  );
  const events = useAdminEvents();

  useEffect(() => {
    if (location.state) {
      window.history.replaceState({}, '');
      events.reload();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const openEditPage = (event: InnovationEvent) => {
    navigate(`/admin/events/${event.id}/edit`);
  };

  return (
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
          placeholder: 'Buscar eventos',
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
        actionClassName="mentor-raised-action mentor-raised-action--navy"
        onAction={() => navigate('/admin/events/new')}
        actionDisabled={events.isMutating}
      />

      <AdminTable
        type="events"
        items={filteredEvents}
        isLoading={events.isLoading}
        isCompact={isNarrow}
        onEdit={openEditPage}
      />
    </PageWrapper>
  );
}

export default AdminEventsPage;

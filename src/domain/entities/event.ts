// Entidad de dominio: evento de innovación.
export type InnovationEvent = {
  id: string;
  type: string;
  name: string;
  description: string;
  active: boolean;
  createdBy?: string | null;
  updatedBy?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

// Entidad de dominio: edición de un evento de innovación.
export type EventEdition = {
  id: string;
  eventId: string;
  name: string;
  year: number;
  period: string;
  startDate: string;
  endDate: string;
  status: string;
  createdBy?: string | null;
  updatedBy?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

// Resumen del evento embebido en el listado global de ediciones.
export type EventEditionEvent = {
  id: string;
  type: string;
  name: string;
  active: boolean;
};

// Item del listado global de ediciones (GET /v1/event-editions), con su evento.
export type EventEditionListItem = {
  id: string;
  name: string;
  year: number;
  period: string;
  startDate: string;
  endDate: string;
  status: string;
  event: EventEditionEvent;
  createdBy?: string | null;
  updatedBy?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

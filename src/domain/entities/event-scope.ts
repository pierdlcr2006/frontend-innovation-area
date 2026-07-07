// Entidades de "alcance" de una edición de evento: convocatorias (calls) y
// retos (challenges). Definen cuándo y bajo qué reglas se reciben postulaciones.

export type EventScopeStatus = 'DRAFT' | 'OPEN' | 'CLOSED' | 'ARCHIVED';

export type EventCall = {
  id: string;
  editionId: string;
  title: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  status: string;
  rules?: string | null;
  requirements?: string | null;
  maxTeamSize?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type EventChallenge = {
  id: string;
  editionId: string;
  title: string;
  description?: string | null;
  problemStatement?: string | null;
  expectedOutcome?: string | null;
  sponsor?: string | null;
  innovationLineCode?: string | null;
  status: string;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type EventEditionSummary = {
  id: string;
  name: string;
  year: number;
  period: string;
  startDate?: string | null;
  endDate?: string | null;
  status: string;
  event: {
    id: string;
    type: string;
    name: string;
    active: boolean;
  };
};

export type EventCallSummary = EventCall & {
  edition?: EventEditionSummary | null;
};

export type EventChallengeSummary = EventChallenge & {
  edition?: EventEditionSummary | null;
};

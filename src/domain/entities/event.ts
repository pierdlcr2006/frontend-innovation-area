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

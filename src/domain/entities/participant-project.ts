// View models de proyectos del participante (mapeados desde DTOs por adapters).
export type ParticipantProjectCard = {
  id: string;
  title: string;
  code: string;
  image: string;
  progress: number;
  status: string;
  statusVariant: 'success' | 'warning' | 'info' | 'neutral';
  deadline: string;
  tasksCount: number;
  messagesCount: number;
  team: Array<{ name: string; avatar: string }>;
};

export type ParticipantDashboardProject = {
  id: string;
  title: string;
  stage: string;
  progress: number;
  phase: string;
  image: string;
  mentor: {
    name: string;
    avatar: string;
    online: boolean;
  };
};

// View model de la UI de logros/certificados del participante.
export type CertificateView = {
  id: string;
  title: string;
  issuedOn: string;
  code: string;
  recipientName: string;
  description: string;
  verified: boolean;
  imageKey?: string | null;
};

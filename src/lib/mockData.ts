/* src/lib/mockData.ts */
import type { Milestone } from '../components/projects/ProjectMilestoneTimeline';
import type { AccessRoleSummary, UserSummary } from '../features/admin/types';

export interface Deliverable {
  id: string;
  title: string;
  info: string;
  status: 'delivered' | 'pending' | 'upcoming';
}

export interface ScheduleMilestone {
  id: string;
  title: string;
  date: string;
  status: 'pending' | 'review' | 'completed' | 'delayed';
  description: string;
  evidence?: {
    type: 'pdf' | 'link' | 'github';
    url: string;
    name: string;
  };
  mentorFeedback?: {
    status: 'approved' | 'observed';
    comment: string;
    date: string;
  };
  comments: Array<{
    id: string;
    author: string;
    text: string;
    date: string;
    avatar?: string;
  }>;
}

export interface SchedulePhase {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  color: string;
  milestones: ScheduleMilestone[];
}

export interface DeliverableDetail extends Deliverable {
  description: string;
  steps: string[];
  submission?: {
    date: string;
    fileName: string;
    fileUrl: string;
    feedback?: string;
  };
  advisor: {
    name: string;
    role: string;
    avatar: string;
  };
}

export interface ProjectData {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  progress: number;
  milestones: Milestone[];
  deliverables: DeliverableDetail[];
  team: TeamMember[];
}

export interface Convocatoria {
  id: string;
  title: string;
  area: string;
  institution: string;
  status: 'abierta' | 'en revisión' | 'cerrada';
  closingDate: string;
  image: string;
  description: string;
  objectives: string[];
  vacancies: number;
  category: string;
}

export const MOCK_CONVOCATORIAS: Convocatoria[] = [
  {
    id: 'c1',
    title: 'Energía Renovable 2024',
    area: 'Sostenibilidad',
    institution: 'Tecsup',
    status: 'abierta',
    closingDate: '20 Abr',
    image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&auto=format&fit=crop',
    description: 'Desarrolla soluciones para la generación y gestión de energías renovables con equipos multidisciplinarios. Buscamos propuestas innovadoras que reduzcan el impacto ambiental y fomenten el uso eficiente de la energía en comunidades urbanas.',
    objectives: [
      'Reducir las emisiones de carbono en un 15% en zonas piloto.',
      'Diseñar sistemas de captación de energía solar de bajo costo.',
      'Fomentar la educación ambiental en las comunidades afectadas.'
    ],
    vacancies: 3,
    category: 'Sostenibilidad'
  },
  {
    id: 'c2',
    title: 'Salud Digital Perú',
    area: 'Salud & Tech',
    institution: 'Tecsup',
    status: 'en revisión',
    closingDate: '30 Abr',
    image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop',
    description: 'Proyecto enfocado en la telemedicina y el seguimiento de pacientes crónicos mediante apps móviles.',
    objectives: ['Optimizar tiempos de respuesta', 'Mejorar el seguimiento remoto'],
    vacancies: 2,
    category: 'Salud'
  },
  {
    id: 'c3',
    title: 'Robótica Educativa',
    area: 'Educación',
    institution: 'Tecsup',
    status: 'abierta',
    closingDate: '5 May',
    image: 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?w=800&auto=format&fit=crop',
    description: 'Creación de kits de robótica accesibles para colegios rurales.',
    objectives: ['Desarrollar hardware low-cost', 'Crear manuales didácticos'],
    vacancies: 5,
    category: 'Educación'
  }
];

export const MOCK_ADMIN_USERS_FALLBACK: UserSummary[] = [
  { id: 'usr-1', fullName: 'Javier Montenegro', institutionalEmail: 'j.montenegro@tecsup.edu.pe', userType: 'TEACHER', status: 'PENDING', roles: ['TEACHER'] },
  { id: 'usr-2', fullName: 'Mariana Rosales', institutionalEmail: 'mariana.rosales@tecsup.edu.pe', userType: 'STUDENT', status: 'PENDING', roles: ['STUDENT'] },
  { id: 'usr-3', fullName: 'Roberto Lizarzaburu', institutionalEmail: 'r.lizarzaburu@tecsup.edu.pe', userType: 'COORDINATOR', status: 'PENDING', roles: ['COORDINATOR'] },
  { id: 'usr-4', fullName: 'Ana García', institutionalEmail: 'ana.garcia@tecsup.edu.pe', userType: 'COORDINATOR', status: 'ACTIVE', roles: ['COORDINATOR'] },
  { id: 'usr-5', fullName: 'Administrador CDI', institutionalEmail: 'admin@tecsup.edu.pe', userType: 'ADMIN', status: 'ACTIVE', roles: ['ADMIN'] },
];

export const MOCK_ADMIN_ROLES_FALLBACK: AccessRoleSummary[] = [
  { code: 'ADMIN', name: 'Administrador', active: true, description: 'Acceso total a la configuración y auditoría' },
  { code: 'COORDINATOR', name: 'Coordinador', active: true, description: 'Gestión operativa de convocatorias y proyectos' },
  { code: 'TEACHER', name: 'Docente', active: true, description: 'Evaluación y asesoramiento técnico' },
  { code: 'STUDENT', name: 'Participante', active: true, description: 'Acceso a postulaciones y diario de proyectos' },
];

export const MOCK_ADMIN_ROLE_PERMISSIONS_COUNT_FALLBACK: Record<string, number> = {
  ADMIN: 24,
  COORDINATOR: 14,
  TEACHER: 8,
  STUDENT: 6,
};

export const MOCK_PROJECTS_DETAIL: Record<string, ProjectData> = {
  '1': {
    id: '1',
    title: 'EcoTech 2024',
    subtitle: 'Innovación Sostenible · Tecsup · Área de Innovación',
    image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=1600&auto=format&fit=crop',
    progress: 60,
    milestones: [
      { id: 'm1', label: 'Diagnóstico inicial', date: '12 Mar', status: 'completed' },
      { id: 'm2', label: 'Prototipo funcional', date: '28 Mar', status: 'completed' },
      { id: 'm3', label: 'Informe técnico', date: 'Vence 9 Abr', status: 'current' },
      { id: 'm4', label: 'Demo final', date: '25 Abr', status: 'upcoming' },
      { id: 'm5', label: 'Cierre y presentación', date: '5 May', status: 'upcoming' },
    ],
    deliverables: [
      { 
        id: 'd1', 
        title: 'Diagnóstico inicial', 
        info: 'PDF · Etapa 1 · Vencía 12 Mar', 
        status: 'delivered',
        description: 'El diagnóstico inicial debe identificar el problema, el contexto del proyecto y la justificación. Debe estar firmado por el líder del equipo.',
        steps: [
          'Identificar el problema a resolver',
          'Describir el contexto y antecedentes',
          'Justificar la relevancia del proyecto',
          'Firmar el documento como líder del equipo',
          'Subir el documento al sistema'
        ],
        submission: {
          date: '12 Mar · 18:45',
          fileName: 'Diagnóstico_inicial.pdf',
          fileUrl: '#'
        },
        advisor: {
          name: 'Dr. José Ramírez',
          role: 'Asesor asignado',
          avatar: 'https://i.pravatar.cc/150?u=mentor1'
        }
      },
      { 
        id: 'd2', 
        title: 'Prototipo funcional v1', 
        info: 'PDF · Etapa 1 · Vencía 28 Mar', 
        status: 'delivered',
        description: 'Presentación del primer prototipo funcional que resuelva el problema identificado en la fase de diagnóstico.',
        steps: [
          'Definir arquitectura técnica',
          'Desarrollar MVP funcional',
          'Realizar pruebas de usuario básicas',
          'Documentar limitaciones actuales'
        ],
        submission: {
          date: '28 Mar · 20:15',
          fileName: 'Prototipo_v1_Final.pdf',
          fileUrl: '#'
        },
        advisor: {
          name: 'Dr. José Ramírez',
          role: 'Asesor asignado',
          avatar: 'https://i.pravatar.cc/150?u=mentor1'
        }
      },
      { 
        id: 'd3', 
        title: 'Informe técnico - Etapa 2', 
        info: 'Documento · Pendiente · Vence 9 Abr', 
        status: 'pending',
        description: 'Detalle técnico profundo sobre los avances de la Etapa 2, incluyendo métricas de rendimiento y ajustes al plan original.',
        steps: [
          'Recopilar datos de rendimiento',
          'Actualizar cronograma de implementación',
          'Redactar conclusiones preliminares'
        ],
        advisor: {
          name: 'Dr. José Ramírez',
          role: 'Asesor asignado',
          avatar: 'https://i.pravatar.cc/150?u=mentor1'
        }
      },
    ],
    team: [
      { id: 'u1', name: 'Jair Román Mauricio', role: 'Líder de Proyecto', email: 'jair.roman@tecsup.edu.pe', avatar: 'https://i.pravatar.cc/150?u=jair', isLeader: true },
      { id: 'u2', name: 'Ana García', role: 'Desarrolladora Fullstack', email: 'ana.garcia@tecsup.edu.pe', avatar: 'https://i.pravatar.cc/150?u=ana' },
      { id: 'u3', name: 'Carlos Mendoza', role: 'Especialista en UI/UX', email: 'carlos.mendoza@tecsup.edu.pe', avatar: 'https://i.pravatar.cc/150?u=carlos' }
    ]
  },
  '2': {
    id: '2',
    title: 'SmartCity IoT',
    subtitle: 'Ciudades Inteligentes · Implementación de Sensores · Tecsup',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&auto=format&fit=crop',
    progress: 85,
    milestones: [
      { id: 'm1', label: 'Análisis de Red', date: '1 Mar', status: 'completed' },
      { id: 'm2', label: 'Instalación HW', date: '15 Mar', status: 'completed' },
      { id: 'm3', label: 'Pruebas Soft', date: 'Vence 10 Abr', status: 'current' },
      { id: 'm4', label: 'Optimización', date: '20 Abr', status: 'upcoming' },
      { id: 'm5', label: 'Entrega Final', date: '15 May', status: 'upcoming' },
    ],
    deliverables: [
      { 
        id: 'd1', 
        title: 'Plan de despliegue', 
        info: 'PDF · Fase 1 · Vencía 1 Mar', 
        status: 'delivered',
        description: 'Plan detallado.',
        steps: ['Paso 1'],
        advisor: { name: 'Dr. José Ramírez', role: 'Asesor', avatar: '' }
      },
    ],
    team: [
      { id: 'u1', name: 'Jair Román Mauricio', role: 'Líder de Proyecto', email: 'jair.roman@tecsup.edu.pe', avatar: 'https://i.pravatar.cc/150?u=jair', isLeader: true },
      { id: 'u4', name: 'Sofía López', role: 'Investigadora de Campo', email: 'sofia.lopez@tecsup.edu.pe', avatar: 'https://i.pravatar.cc/150?u=sofia' }
    ]
  }
};

export interface MyTeamProject {
  id: string;
  title: string;
  area: string;
  image: string;
}

export const MOCK_MY_TEAM_PROJECTS: MyTeamProject[] = [
  {
    id: 'tp1',
    title: 'Energía Renovable 2024',
    area: 'Sostenibilidad',
    image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&auto=format&fit=crop'
  },
  {
    id: 'tp2',
    title: 'Salud Digital Perú',
    area: 'Salud & Tech',
    image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop'
  },
  {
    id: 'tp3',
    title: 'Robótica Educativa',
    area: 'Educación',
    image: 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?w=800&auto=format&fit=crop'
  }
];
export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  avatar: string;
  isLeader?: boolean;
}

export const MOCK_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'u1',
    name: 'Jair Román Mauricio',
    role: 'Líder de Proyecto',
    email: 'jair.roman@tecsup.edu.pe',
    avatar: 'https://i.pravatar.cc/150?u=jair',
    isLeader: true
  },
  {
    id: 'u2',
    name: 'Ana García',
    role: 'Desarrolladora Fullstack',
    email: 'ana.garcia@tecsup.edu.pe',
    avatar: 'https://i.pravatar.cc/150?u=ana'
  },
  {
    id: 'u3',
    name: 'Carlos Mendoza',
    role: 'Especialista en UI/UX',
    email: 'carlos.mendoza@tecsup.edu.pe',
    avatar: 'https://i.pravatar.cc/150?u=carlos'
  },
  {
    id: 'u4',
    name: 'Sofía López',
    role: 'Investigadora de Campo',
    email: 'sofia.lopez@tecsup.edu.pe',
    avatar: 'https://i.pravatar.cc/150?u=sofia'
  }
];

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
}

export const MOCK_PROJECT_CHATS: Record<string, ChatMessage[]> = {
  'tp1': [
    {
      id: 'm1',
      senderId: 'u2',
      senderName: 'Ana García',
      senderAvatar: 'https://i.pravatar.cc/150?u=ana',
      content: 'Hola equipo de Energía Renovable, ¿cómo van con los avances del prototipo?',
      timestamp: '10:30 AM'
    },
    {
      id: 'm2',
      senderId: 'u3',
      senderName: 'Carlos Mendoza',
      senderAvatar: 'https://i.pravatar.cc/150?u=carlos',
      content: 'Ya terminé las vistas principales en Figma. Se las comparto ahora mismo.',
      timestamp: '10:32 AM'
    },
    {
      id: 'm3',
      senderId: 'u1',
      senderName: 'Jair Román Mauricio',
      senderAvatar: 'https://i.pravatar.cc/150?u=jair',
      content: 'Excelente Carlos. Ana, ¿podemos empezar con la integración mañana?',
      timestamp: '10:35 AM'
    }
  ],
  'tp2': [
    {
      id: 'm1',
      senderId: 'u4',
      senderName: 'Sofía López',
      senderAvatar: 'https://i.pravatar.cc/150?u=sofia',
      content: 'Hola equipo de Salud Digital, ¿ya revisaron el informe de telemedicina?',
      timestamp: '09:15 AM'
    },
    {
      id: 'm2',
      senderId: 'u1',
      senderName: 'Jair Román Mauricio',
      senderAvatar: 'https://i.pravatar.cc/150?u=jair',
      content: 'Hola Sofía, lo estoy revisando justo ahora. Muy completo.',
      timestamp: '09:20 AM'
    }
  ],
  'tp3': [
    {
      id: 'm1',
      senderId: 'u2',
      senderName: 'Ana García',
      senderAvatar: 'https://i.pravatar.cc/150?u=ana',
      content: '¿Cuándo llegan los kits de robótica?',
      timestamp: '11:00 AM'
    },
    {
      id: 'm2',
      senderId: 'u3',
      senderName: 'Carlos Mendoza',
      senderAvatar: 'https://i.pravatar.cc/150?u=carlos',
      content: 'Deberían llegar el próximo lunes según el proveedor.',
      timestamp: '11:05 AM'
    }
  ]
};

export const MOCK_ADVISOR_CHATS: Record<string, ChatMessage[]> = {
  'tp1': [
    {
      id: 'ma1',
      senderId: 'mentor1',
      senderName: 'Dr. José Ramírez',
      senderAvatar: 'https://i.pravatar.cc/150?u=mentor1',
      content: 'Hola Jair, he revisado tu propuesta de Energía Renovable. Tenemos que ajustar el presupuesto.',
      timestamp: 'Ayer, 04:20 PM'
    },
    {
      id: 'ma2',
      senderId: 'u1',
      senderName: 'Jair Román Mauricio',
      senderAvatar: 'https://i.pravatar.cc/150?u=jair',
      content: 'Entendido Dr. Ramírez. ¿Podemos agendar una reunión para mañana?',
      timestamp: 'Ayer, 04:35 PM'
    }
  ],
  'tp2': [
    {
      id: 'ma3',
      senderId: 'mentor2',
      senderName: 'Dra. Elena Vizcarra',
      senderAvatar: 'https://i.pravatar.cc/150?u=mentor2',
      content: 'Jair, el avance de Salud Digital es impresionante. Sigan así.',
      timestamp: 'Hoy, 09:00 AM'
    }
  ],
  'tp3': [
    {
      id: 'ma4',
      senderId: 'mentor3',
      senderName: 'Ing. Roberto Gómez',
      senderAvatar: 'https://i.pravatar.cc/150?u=mentor3',
      content: '¿Cómo van con el kit de robótica? Avísame si necesitas ayuda con el ensamblaje.',
      timestamp: 'Hace 2 horas'
    }
  ]
};

export const MOCK_CHAT_MESSAGES: ChatMessage[] = MOCK_PROJECT_CHATS['tp1'];

export interface TeamFile {
  id: string;
  name: string;
  type: 'folder' | 'pdf' | 'doc' | 'xls' | 'img';
  size?: string;
  updatedAt: string;
  color?: string;
  children?: TeamFile[];
}

export const MOCK_PROJECT_FILES: Record<string, TeamFile[]> = {
  'tp1': [
    {
      id: 'f1',
      name: 'Documentación General',
      type: 'folder',
      updatedAt: 'Hace 2 días',
      children: [
        { id: 'f1-1', name: 'Plan_de_Proyecto.pdf', type: 'pdf', size: '2.4 MB', updatedAt: 'Hace 5 horas' },
        { id: 'f1-2', name: 'Requerimientos.doc', type: 'doc', size: '1.2 MB', updatedAt: 'Ayer' }
      ]
    },
    {
      id: 'f2',
      name: 'Diseños UI/UX',
      type: 'folder',
      updatedAt: 'Ayer',
      children: [
        { id: 'f2-1', name: 'Mockups_v1.img', type: 'img', size: '5.8 MB', updatedAt: 'Hace 1 hora' }
      ]
    },
    {
      id: 'f3',
      name: 'Presupuesto_Anual.xls',
      type: 'xls',
      size: '850 KB',
      updatedAt: 'Hace 3 días'
    }
  ],
  'tp2': [
    {
      id: 'f4',
      name: 'Informes Médicos',
      type: 'folder',
      updatedAt: 'Hoy',
      children: [
        { id: 'f4-1', name: 'Reporte_Pacientes.pdf', type: 'pdf', size: '1.5 MB', updatedAt: 'Hace 2 horas' }
      ]
    },
    {
      id: 'f5',
      name: 'Protocolos_Seguridad.doc',
      type: 'doc',
      size: '450 KB',
      updatedAt: 'Hace 1 semana'
    }
  ],
  'tp3': [
    {
      id: 'f6',
      name: 'Manuales de Kits',
      type: 'folder',
      updatedAt: 'Ayer',
      children: [
        { id: 'f6-1', name: 'Guía_Armado.pdf', type: 'pdf', size: '10.2 MB', updatedAt: 'Hace 3 horas' }
      ]
    },
    {
      id: 'f7',
      name: 'Inventario_Sensores.xls',
      type: 'xls',
      size: '120 KB',
      updatedAt: 'Hoy'
    }
  ]
};

export interface SessionActa {
  id: string;
  projectId: string;
  title: string;
  date: string;
  time: string;
  type: 'virtual' | 'presencial';
  link?: string;
  location?: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  acta?: {
    summary: string;
    attendance: { name: string; attended: boolean; avatar?: string; role?: string }[];
    agreements: { id: string; task: string; dueDate: string; status: 'pending' | 'completed' }[];
    mentorFeedback: string;
  };
}

export const MOCK_SESSIONS_AND_ACTAS: SessionActa[] = [
  {
    id: 's1',
    projectId: 'tp1',
    title: 'Revisión de Arquitectura - Etapa 1',
    date: '2024-04-10',
    time: '14:30 - 15:30',
    type: 'virtual',
    link: 'https://meet.google.com/abc-defg-hij',
    status: 'upcoming'
  },
  {
    id: 's2',
    projectId: 'tp1',
    title: 'Feedback de Prototipo Funcional',
    date: '2024-03-28',
    time: '10:00 - 11:30',
    type: 'presencial',
    location: 'Laboratorio de Innovación - Lab 402',
    status: 'completed',
    acta: {
      summary: "Durante esta sesión de seguimiento técnico, se realizó una revisión exhaustiva del primer prototipo funcional de los paneles solares inteligentes. El equipo presentó los avances en el sistema de orientación automatizado y la integración de los sensores de luminosidad. Se observó un desempeño satisfactorio en la captura de energía durante las horas pico, superando las expectativas iniciales en un 15%. Sin embargo, se detectaron ruidos significativos en la señal del sensor de posición durante condiciones de baja iluminación, lo cual podría afectar la precisión a largo plazo. Se discutió la necesidad de implementar filtros digitales y optimizar el consumo energético del microcontrolador en modo reposo. Además, se revisó la documentación técnica y se validó que el cronograma de entregas se mantiene según lo planificado para la siguiente fase de pruebas en campo.",
      attendance: [
        { name: 'Jair Román Mauricio', attended: true, avatar: 'https://i.pravatar.cc/150?u=jair', role: 'Líder' },
        { name: 'Ana García', attended: true, avatar: 'https://i.pravatar.cc/150?u=ana', role: 'Desarrolladora' },
        { name: 'Carlos Mendoza', attended: false, avatar: 'https://i.pravatar.cc/150?u=carlos', role: 'Hardware' },
        { name: 'Dr. José Ramírez', attended: true, avatar: 'https://i.pravatar.cc/150?u=academic_senior', role: 'Asesor' }
      ],
      agreements: [
        { id: 'a1', task: 'Implementar filtro de paso bajo en el sensor', dueDate: '05 Abr', status: 'pending' },
        { id: 'a2', task: 'Actualizar diagrama de flujo de datos', dueDate: '02 Abr', status: 'completed' }
      ],
      mentorFeedback: 'Buen avance técnico. Prioricen la estabilidad de la lectura antes de pasar a la integración con la nube.'
    }
  },
  {
    id: 's3',
    projectId: 'tp2',
    title: 'Planificación de Telemedicina',
    date: '2024-04-15',
    time: '09:00 - 10:00',
    type: 'virtual',
    link: 'https://meet.google.com/xyz-qwert-yui',
    status: 'upcoming'
  }
];

export interface MentorMessage {
  id: string;
  sender: string;
  date: string;
  text: string;
  avatar: string;
}

export const MOCK_PROJECT_MENTOR_MESSAGES: Record<string, MentorMessage[]> = {
  'tp1': [
    { 
      id: 'm1', 
      sender: 'Dr. José Ramírez', 
      date: '1 Abr', 
      text: '"Buen avance. Refuerza la metodología en el informe de Etapa 2 antes de entregarlo."',
      avatar: 'https://i.pravatar.cc/150?u=academic_senior'
    },
    { 
      id: 'm2', 
      sender: 'Dr. José Ramírez', 
      date: '28 Mar', 
      text: '"El prototipo se ve prometedor. Agreguen métricas de rendimiento en la sección técnica."',
      avatar: 'https://i.pravatar.cc/150?u=academic_senior'
    }
  ],
  'tp2': [
    { 
      id: 'm3', 
      sender: 'Dra. Elena Vizcarra', 
      date: '2 Abr', 
      text: '"Excelente trabajo en la integración de la API de salud. Sigan con la validación de datos."',
      avatar: 'https://i.pravatar.cc/150?u=mentor2'
    }
  ],
  'tp3': [
    { 
      id: 'm4', 
      sender: 'Ing. Roberto Gómez', 
      date: 'Hace 3 días', 
      text: '"Revisen el ensamblaje de los motores, parece haber una pequeña holgura."',
      avatar: 'https://i.pravatar.cc/150?u=mentor3'
    }
  ]
};

export interface RubricCriterion {
  id: string;
  criterion: string;
  levels: {
    excellent: number;
    good: number;
    needsImprovement: number;
    unacceptable: number;
  };
  score: number;
  feedback?: string;
}

export interface Evaluation {
  id: number;
  milestone: string;
  score: number;
  date: string;
  status: 'Aprobado' | 'En revisión' | 'Rechazado';
  feedback: string;
  mentor: {
    name: string;
    avatar: string;
  };
  rubric: RubricCriterion[];
}

export const MOCK_EVALUATIONS: Evaluation[] = [
  { 
    id: 1, 
    milestone: 'Propuesta Inicial', 
    score: 19.5, 
    date: '15 ENE 2024', 
    status: 'Aprobado', 
    feedback: 'Excelente planteamiento del problema. Se recomienda profundizar en el análisis de competidores directos.', 
    mentor: {
      name: 'Dr. Ramírez',
      avatar: 'https://i.pravatar.cc/150?u=academic_senior'
    },
    rubric: [
      { id: 'r1', criterion: 'Establece adecuadamente el tema a analizar.', levels: { excellent: 2, good: 1.5, needsImprovement: 1, unacceptable: 0.5 }, score: 2 },
      { id: 'r2', criterion: 'Describe adecuadamente las ideas principales o resumen.', levels: { excellent: 3, good: 2, needsImprovement: 1, unacceptable: 0.5 }, score: 3 },
      { id: 'r3', criterion: 'Analiza la intención del autor, calidad de texto y destinatario.', levels: { excellent: 3, good: 2, needsImprovement: 1, unacceptable: 0.5 }, score: 3 },
      { id: 'r4', criterion: 'Otorga un juicio de valor u opinión central.', levels: { excellent: 3, good: 2, needsImprovement: 1, unacceptable: 0.5 }, score: 3 },
      { id: 'r5', criterion: 'Argumenta en base a sus experiencia y referencia de otras fuentes.', levels: { excellent: 3, good: 2, needsImprovement: 1, unacceptable: 0.5 }, score: 3 },
      { id: 'r6', criterion: 'Relaciona el tema con aspectos de la realidad.', levels: { excellent: 3, good: 2, needsImprovement: 1, unacceptable: 0.5 }, score: 3 },
      { id: 'r7', criterion: 'Respeta las reglas ortográficas.', levels: { excellent: 3, good: 2, needsImprovement: 1, unacceptable: 0.5 }, score: 2.5 },
    ]
  },
  { 
    id: 2, 
    milestone: 'Prototipado Alfa', 
    score: 17.8, 
    date: '12 FEB 2024', 
    status: 'Aprobado', 
    feedback: 'La arquitectura técnica es robusta, pero la interfaz de usuario necesita iteración en accesibilidad.', 
    mentor: {
      name: 'Ing. Morales',
      avatar: 'https://i.pravatar.cc/150?u=mentor3'
    },
    rubric: [
      { id: 'r1', criterion: 'Funcionalidad del prototipo', levels: { excellent: 5, good: 4, needsImprovement: 3, unacceptable: 1 }, score: 4.5 },
      { id: 'r2', criterion: 'Diseño de Interfaz (UI)', levels: { excellent: 5, good: 4, needsImprovement: 2, unacceptable: 0 }, score: 3.5 },
      { id: 'r3', criterion: 'Experiencia de Usuario (UX)', levels: { excellent: 5, good: 4, needsImprovement: 3, unacceptable: 1 }, score: 4.8 },
      { id: 'r4', criterion: 'Documentación técnica', levels: { excellent: 5, good: 3, needsImprovement: 2, unacceptable: 0 }, score: 5 },
    ]
  },
  { 
    id: 3, 
    milestone: 'Validación Técnica', 
    score: 18.2, 
    date: '05 MAR 2024', 
    status: 'Aprobado', 
    feedback: 'Resultados de pruebas contundentes. Gran trabajo en la optimización de recursos.', 
    mentor: {
      name: 'Dra. Solís',
      avatar: 'https://i.pravatar.cc/150?u=mentor2'
    },
    rubric: [
      { id: 'r1', criterion: 'Pruebas de estrés', levels: { excellent: 10, good: 8, needsImprovement: 5, unacceptable: 2 }, score: 9 },
      { id: 'r2', criterion: 'Optimización de código', levels: { excellent: 10, good: 7, needsImprovement: 4, unacceptable: 0 }, score: 9.2 },
    ]
  },
];

export const MOCK_CRONOGRAMA: SchedulePhase[] = [
  {
    id: 'p1',
    title: 'Investigación y Empatía',
    startDate: '2024-03-01',
    endDate: '2024-03-15',
    color: '#1e3a8a',
    milestones: [
      {
        id: 'm1',
        title: 'Mapa de Empatía',
        date: '2024-03-05',
        status: 'completed',
        description: 'Identificación de los dolores y necesidades del usuario final.',
        evidence: { type: 'pdf', name: 'mapa_empatia_v1.pdf', url: '#' },
        mentorFeedback: { status: 'approved', comment: 'Excelente profundidad en las entrevistas.', date: '2024-03-06' },
        comments: []
      },
      {
        id: 'm2',
        title: 'Definición del Problema',
        date: '2024-03-12',
        status: 'completed',
        description: 'Redacción final del Point of View (POV).',
        comments: []
      }
    ]
  },
  {
    id: 'p2',
    title: 'Ideación y Prototipado',
    startDate: '2024-03-16',
    endDate: '2024-04-10',
    color: '#0ea5e9',
    milestones: [
      {
        id: 'm3',
        title: 'Brainstorming de Soluciones',
        date: '2024-03-25',
        status: 'completed',
        description: 'Matriz de priorización de ideas.',
        comments: [
          { id: 'c1', author: 'Jair Román', text: 'He subido la matriz actualizada.', date: '2024-03-24' }
        ]
      },
      {
        id: 'm4',
        title: 'Prototipo de Baja Fidelidad',
        date: '2024-04-05',
        status: 'review',
        description: 'Wireframes básicos en Figma.',
        evidence: { type: 'link', name: 'Figma Project', url: 'https://figma.com/...' },
        comments: []
      }
    ]
  },
  {
    id: 'p3',
    title: 'Validación y Ajustes',
    startDate: '2024-04-11',
    endDate: '2024-04-30',
    color: '#10b981',
    milestones: [
      {
        id: 'm5',
        title: 'Testeo con Usuarios',
        date: '2024-04-20',
        status: 'pending',
        description: 'Entrevistas de validación con el prototipo funcional.',
        comments: []
      },
      {
        id: 'm6',
        title: 'Presentación Final',
        date: '2024-04-28',
        status: 'pending',
        description: 'Pitch final ante el comité de innovación.',
        comments: []
      }
    ]
  }
];

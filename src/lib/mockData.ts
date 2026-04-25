/* src/lib/mockData.ts */
import type { Milestone } from '../components/projects/ProjectMilestoneTimeline';

export interface Deliverable {
  id: string;
  title: string;
  info: string;
  status: 'delivered' | 'pending' | 'upcoming';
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
    ]
  }
};

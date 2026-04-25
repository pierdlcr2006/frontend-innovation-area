/* src/lib/mockData.ts */
import type { Milestone } from '../components/projects/ProjectMilestoneTimeline';
import type { Deliverable } from '../components/projects/ProjectDeliverablesList';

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
  // ... rest of projects
};

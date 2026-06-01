import type { KanbanBoard, KanbanLabel } from '@domain/entities/kanban';

export const KANBAN_LABELS: Record<string, KanbanLabel> = {
  frontend: { id: 'l1', name: 'Frontend', color: 'var(--color-info)', bgColor: 'var(--color-info-bg)' },
  backend: { id: 'l2', name: 'Backend', color: 'var(--color-warning)', bgColor: 'var(--color-warning-bg)' },
  design: { id: 'l3', name: 'Diseño', color: 'var(--color-success)', bgColor: 'var(--color-success-bg)' },
  bug: { id: 'l4', name: 'Bug', color: 'var(--color-danger)', bgColor: 'var(--color-danger-bg)' },
  urgent: { id: 'l5', name: 'Urgente', color: 'var(--text-inverse)', bgColor: 'var(--color-danger)' },
};

export const MOCK_KANBAN_BOARD: KanbanBoard = {
  id: 'board-1',
  title: 'Desarrollo MVP',
  projectId: 'tp1',
  isFavorite: true,
  lists: [
    // ... lists content kept
    {
      id: 'list-1',
      title: 'Backlog',
      cards: [
        {
          id: 'card-1',
          title: 'Definir arquitectura de base de datos',
          description: 'Necesitamos definir el esquema para los usuarios y proyectos.',
          labels: [KANBAN_LABELS.backend],
          checklists: [],
          comments: [],
          attachments: [],
          members: ['u2']
        },
        {
          id: 'card-2',
          title: 'Diseñar logo final',
          labels: [KANBAN_LABELS.design],
          checklists: [],
          comments: [],
          attachments: [],
          members: ['u3']
        }
      ]
    },
    {
      id: 'list-2',
      title: 'En Progreso',
      cards: [
        {
          id: 'card-3',
          title: 'Implementar Kanban Drag & Drop',
          description: 'Usar @hello-pangea/dnd para mover tarjetas.',
          labels: [KANBAN_LABELS.frontend, KANBAN_LABELS.urgent],
          dueDate: '2026-04-30',
          checklists: [
            {
              id: 'cl-1',
              title: 'Tareas principales',
              items: [
                { id: 'cli-1', text: 'Instalar librería', isCompleted: true },
                { id: 'cli-2', text: 'Crear componentes UI', isCompleted: true },
                { id: 'cli-3', text: 'Lógica de reordenamiento', isCompleted: false },
              ]
            }
          ],
          comments: [
            {
              id: 'com-1',
              authorId: 'u1',
              authorName: 'Jair Román',
              authorAvatar: 'https://i.pravatar.cc/150?u=jair',
              text: 'Asegúrate de que funcione bien en móvil.',
              createdAt: 'Hace 2 horas'
            }
          ],
          attachments: [
            {
              id: 'att-1',
              name: 'mockup-trello.png',
              url: 'https://images.unsplash.com/photo-1542626991-cbc4e32524cc?w=400',
              type: 'image',
              createdAt: 'Ayer'
            }
          ],
          members: ['u1', 'u2']
        }
      ]
    },
    {
      id: 'list-3',
      title: 'Revisión',
      cards: [
        {
          id: 'card-4',
          title: 'Corregir bug de login',
          labels: [KANBAN_LABELS.bug],
          checklists: [],
          comments: [],
          attachments: [],
          members: []
        }
      ]
    },
    {
      id: 'list-4',
      title: 'Hecho',
      cards: [
        {
          id: 'card-5',
          title: 'Configurar entorno inicial',
          labels: [],
          isCompleted: true,
          checklists: [],
          comments: [],
          attachments: [],
          members: ['u1']
        }
      ]
    }
  ]
};

export const MOCK_KANBAN_BOARDS: KanbanBoard[] = [
  MOCK_KANBAN_BOARD,
  {
    id: 'board-2',
    title: 'Marketing & Lanzamiento',
    projectId: 'tp1',
    isFavorite: false,
    lists: [
      {
        id: 'list-5',
        title: 'Ideas',
        cards: [
          {
            id: 'card-6',
            title: 'Campañas de Ads',
            description: 'Definir el presupuesto para FB e IG Ads.',
            labels: [KANBAN_LABELS.design],
            checklists: [],
            comments: [],
            attachments: [],
            members: ['u1']
          }
        ]
      }
    ]
  },
  {
    id: 'board-3',
    title: 'Investigación de Usuarios',
    projectId: 'tp2',
    isFavorite: true,
    lists: []
  },
  {
    id: 'board-4',
    title: 'Planificación de Robótica',
    projectId: 'tp3',
    isFavorite: false,
    lists: []
  }
];

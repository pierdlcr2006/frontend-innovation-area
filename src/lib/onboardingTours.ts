import type { Step } from 'react-joyride';

export type OnboardingTourKey = 'admin.users' | 'admin.access';

export type OnboardingTourDefinition = {
  key: OnboardingTourKey;
  routes: string[];
  steps: Step[];
};

export const onboardingTours: Record<OnboardingTourKey, OnboardingTourDefinition> = {
  'admin.users': {
    key: 'admin.users',
    routes: ['/admin/users'],
    steps: [
      {
        id: 'admin-users-search',
        target: '[data-tour="admin.users.search"]',
        title: 'Búsqueda rápida',
        content: 'Ubica usuarios por nombre o correo antes de editar permisos, estado o datos personales.',
        placement: 'bottom',
        skipBeacon: true,
        spotlightPadding: 8,
        spotlightRadius: 18,
      },
      {
        id: 'admin-users-filters',
        target: '[data-tour="admin.users.filters"]',
        title: 'Filtros clave',
        content: 'Segmenta por tipo y estado para revisar solo las cuentas que requieren atención.',
        placement: 'bottom',
        skipBeacon: true,
        spotlightPadding: 8,
        spotlightRadius: 18,
      },
      {
        id: 'admin-users-table',
        target: '[data-tour="admin.users.table"]',
        title: 'Directorio activo',
        content: 'La tabla concentra identidad, correo, tipo, estado y roles para decisiones rápidas.',
        placement: 'top',
        skipBeacon: true,
        spotlightPadding: 10,
        spotlightRadius: 20,
      },
      {
        id: 'admin-users-actions',
        target: '[data-tour="admin.users.row-actions"]',
        title: 'Acciones directas',
        content: 'Desde cada fila puedes ver detalle, editar datos o suspender temporalmente accesos.',
        placement: 'left',
        skipBeacon: true,
        spotlightPadding: 8,
        spotlightRadius: 999,
      },
      {
        id: 'admin-users-create',
        target: '[data-tour="admin.users.create"]',
        title: 'Nuevo acceso',
        content: 'Crea cuentas institucionales y asigna su rol desde el flujo principal del módulo.',
        placement: 'left',
        skipBeacon: true,
        spotlightPadding: 8,
        spotlightRadius: 999,
      },
      {
        id: 'admin-users-form-identity',
        target: '[data-tour="admin.users.form.identity"]',
        title: 'Datos base',
        content: 'Completa identidad y correos; estos datos alimentan el directorio y las comunicaciones.',
        placement: 'right',
        skipBeacon: true,
        targetWaitTimeout: 6000,
        spotlightPadding: 8,
        spotlightRadius: 18,
      },
      {
        id: 'admin-users-form-access',
        target: '[data-tour="admin.users.form.access"]',
        title: 'Contexto institucional',
        content: 'Define sede, carrera, tipo y estado para que la cuenta herede reglas correctas.',
        placement: 'right',
        skipBeacon: true,
        targetWaitTimeout: 6000,
        spotlightPadding: 8,
        spotlightRadius: 18,
      },
      {
        id: 'admin-users-form-roles',
        target: '[data-tour="admin.users.form.roles"]',
        title: 'Roles asignados',
        content: 'Selecciona los permisos funcionales que tendrá el usuario dentro de la plataforma.',
        placement: 'top',
        skipBeacon: true,
        targetWaitTimeout: 6000,
        spotlightPadding: 8,
        spotlightRadius: 18,
      },
      {
        id: 'admin-users-form-submit',
        target: '[data-tour="admin.users.form.submit"]',
        title: 'Confirmar registro',
        content: 'Revisa el formulario y guarda solo cuando la asignación institucional esté completa.',
        placement: 'top',
        skipBeacon: true,
        targetWaitTimeout: 6000,
        spotlightPadding: 8,
        spotlightRadius: 18,
      },
    ],
  },
  'admin.access': {
    key: 'admin.access',
    routes: ['/admin/access'],
    steps: [
      {
        id: 'admin-access-matrix',
        target: '[data-tour="admin.access.matrix"]',
        title: 'Matriz central',
        content: 'Aquí se cruzan permisos y roles para controlar qué puede hacer cada perfil.',
        placement: 'top',
        skipBeacon: true,
        targetWaitTimeout: 6000,
        spotlightPadding: 10,
        spotlightRadius: 20,
      },
      {
        id: 'admin-access-toggles',
        target: '[data-tour="admin.access.toggles"]',
        title: 'Activar permisos',
        content: 'Marca o desmarca permisos específicos; los cambios quedan pendientes hasta guardar.',
        placement: 'left',
        skipBeacon: true,
        targetWaitTimeout: 6000,
        spotlightPadding: 10,
        spotlightRadius: 999,
      },
      {
        id: 'admin-access-save',
        target: '[data-tour="admin.access.save"]',
        title: 'Guardar cambios',
        content: 'Este botón confirma todos los permisos modificados en los roles activos.',
        placement: 'left',
        skipBeacon: true,
        spotlightPadding: 8,
        spotlightRadius: 999,
      },
      {
        id: 'admin-access-roles',
        target: '[data-tour="admin.access.roles"]',
        title: 'Roles activos',
        content: 'Cada columna representa un rol institucional y su alcance dentro de la plataforma.',
        placement: 'bottom',
        skipBeacon: true,
        targetWaitTimeout: 6000,
        spotlightPadding: 8,
        spotlightRadius: 16,
      },
      {
        id: 'admin-access-filters',
        target: '[data-tour="admin.access.filters"]',
        title: 'Filtrar permisos',
        content: 'Reduce la matriz por búsqueda o categoría cuando necesites auditar un módulo concreto.',
        placement: 'bottom',
        skipBeacon: true,
        spotlightPadding: 8,
        spotlightRadius: 18,
      },
    ],
  },
};

export function getOnboardingTourByPath(pathname: string) {
  const normalizedPath = pathname.replace(/\/$/, '');

  return Object.values(onboardingTours).find((tour) =>
    tour.routes.some((route) => normalizedPath === route || normalizedPath.startsWith(`${route}/`))
  );
}

# Conexion Backend - Participante / Proyectos

## Alcance

Rama de trabajo: `feature/participante-proyectos`.

Este documento cubre unicamente la conexion del modulo de proyectos para el perfil participante. Quedan fuera de este alcance:

- Admin Projects.
- Teams & Collaboration.
- User Management.
- Chats, archivos de equipo y miembros de equipo como modulo independiente.

## Fuentes Revisadas

- Swagger: `Innovation Projects` en `/api/v3/api-docs/innovation-projects`.
- Controladores backend en modo lectura, especialmente anotaciones `@PreAuthorize`.
- Migraciones de permisos `V11__seed_projects_catalog_permissions.sql`.
- Skills aplicadas:
  - `react-data-fetching`: capa de datos aislada, evitar waterfalls y manejar estados de carga/error.
  - `react-best-practices`: memoizacion de adaptadores y dependencias primitivas.
  - `RESPONSIVE-DESIGN`: no alterar layouts responsivos existentes.
  - `CDI-CORE`: respetar estructura feature-based y tokens del sistema.

## Permisos Del Participante

El rol participante corresponde a `STUDENT`. Segun las migraciones del backend, `STUDENT` tiene permisos de proyectos como:

- `PROJECT_READ`
- `PROJECT_CREATE`
- `PROJECT_UPDATE`
- `PROJECT_SUBMIT`
- `PROJECT_DOCUMENT_MANAGE`
- `PROJECT_COMMENT_CREATE`
- `PROJECT_TIMELINE_READ`

En esta primera conexion se usan solo operaciones de lectura. Las mutaciones quedan para una siguiente fase.

## Endpoints Consumidos Ahora

### Buscar proyectos del participante

```http
GET /api/v1/projects?memberId={currentUserId}&page=0&size=20&sort=updatedAt,desc
```

Permiso requerido: `PROJECT_READ`.

Uso frontend:

- `ParticipantDashboard`
- `ProjectsPage`
- `CronogramaPage`

Regla de seguridad frontend:

- Para participante se consulta primero con `memberId=currentUserId`.
- Si no devuelve contenido, se hace fallback a `ownerId=currentUserId`.
- No se hace una busqueda global sin filtro de usuario para vistas de participante.

### Obtener detalle de proyecto

```http
GET /api/v1/projects/{projectId}
```

Permiso requerido: `PROJECT_READ`.

Uso frontend:

- `ProjectDetailPage`
- `DeliverableDetailPage`
- `CronogramaPage`

Campos usados:

- `name`, `status`, `campusCode`, `careerCode`, `innovationLineId`
- `members`
- `stages`
- `createdAt`, `updatedAt`

## Archivos Frontend De Conexion

```txt
src/features/participant/api/projectsApi.ts
src/features/participant/hooks/useParticipantProjects.ts
src/features/participant/hooks/useParticipantProject.ts
src/features/participant/lib/projectAdapters.ts
src/features/participant/types.ts
```

### Responsabilidades

- `projectsApi.ts`: funciones HTTP puras usando `apiRequest`.
- `useParticipantProjects.ts`: carga paginada de proyectos del participante.
- `useParticipantProject.ts`: carga de detalle por `projectId`.
- `projectAdapters.ts`: adapta DTOs del backend a las formas visuales ya existentes.
- `types.ts`: contratos TypeScript del modulo Innovation Projects.

## Paginas Conectadas

- `ParticipantDashboard`: proyecto activo real desde `/v1/projects`.
- `ProjectsPage`: listado real de proyectos desde `/v1/projects`.
- `ProjectDetailPage`: detalle real desde `/v1/projects/{projectId}`.
- `DeliverableDetailPage`: entregables derivados de `stages`.
- `CronogramaPage`: cronograma derivado de `stages`.

## Decisiones De Implementacion

- No se agrego TanStack Query para evitar una dependencia nueva en esta rama.
- Se mantuvo el patron local actual con hooks, `AbortController`, estados `isLoading/error` y adaptadores memoizados.
- Se conserva `apiRequest` como cliente central para Bearer token, envelope `ApiResponse` y errores.
- Los entregables del participante se derivan de `ProjectResponse.stages`, porque Swagger no expone aun un endpoint dedicado de entregables.
- Los nombres de miembros se muestran con datos disponibles en el token para el usuario actual y con identificador abreviado para otros miembros, porque el endpoint de proyectos devuelve `userId` pero no perfil completo.

## Fuera De Esta Primera Fase

- Crear proyecto.
- Actualizar proyecto.
- Cambiar estado.
- Subir documentos.
- Comentarios/chat.
- Gestion de miembros.
- KPIs y evaluaciones.
- Conexion de admin.
- Modulo Teams & Collaboration.

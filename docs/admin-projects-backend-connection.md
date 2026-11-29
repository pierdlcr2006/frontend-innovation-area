# Integración Frontend-Backend: Admin Projects Management (Innovation Projects)

Este documento detalla el mapeo técnico, el flujo de datos y los componentes del frontend que integran y consumen los endpoints del módulo de **Innovation Projects** para el perfil de **ADMIN** (Administrador / Coordinador).

---

## 1. Mapeo de Endpoints de Innovation Projects (ADMIN)

El frontend del CDI implementa llamadas directas a los endpoints de la API REST del backend con un mecanismo transparente de **Simulación Local (Mock Fallback)**. Si no hay una sesión activa (`accessToken` nulo) o el servidor backend se encuentra offline, el sistema conmuta automáticamente a un simulador de memoria local reactivo para garantizar la continuidad del desarrollo e interacción visual.

### `GET /v1/projects` (Search and filter projects globally)
*   **Propósito:** Buscar y filtrar proyectos a nivel global por término de texto, estado operacional, línea de innovación, sede o carrera académica.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `searchProjects(accessToken, params, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> `useAdminProjects(filters)`: Gestiona la carga de la página activa de proyectos, controlando los estados `isLoading` y `error`.
*   **Componentes de UI:**
    *   `src/features/admin/pages/AdminProjectsPage.tsx`: Orquesta la vista principal.
    *   `src/components/projects/AdminProjectsFilters.tsx`: Recibe los filtros de búsqueda y ejecuta el callback de cambio en tiempo real.
    *   `src/components/projects/AdminProjectsList.tsx`: Renderiza la tabla estructurada en desktop o las tarjetas colapsadas en pantallas táctiles y móviles, gestionando la paginación.

### `GET /v1/projects/{projectId}` (Get project details by id)
*   **Propósito:** Recuperar la ficha técnica completa del proyecto seleccionado, incluyendo la descripción, equipo de trabajo e hitos planificados.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `getProjectById(accessToken, projectId, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `selectProject(projectId)`: Consulta el detalle del proyecto de forma asíncrona previo a la apertura del modal.
*   **Componentes de UI:**
    *   `src/features/admin/pages/AdminProjectsPage.tsx`: Invoca el método al hacer clic sobre una fila o tarjeta de la lista.
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Visualiza los datos del proyecto seleccionado a través de sus distintas pestañas.

### `PATCH /v1/projects/{projectId}/status` (Change operational project status)
*   **Propósito:** Cambiar el estado operacional del proyecto de innovación (Borrador, En revisión, Aprobado, En curso, Pausado, Finalizado).
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `changeProjectStatus(accessToken, projectId, status)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `changeStatus(projectId, status)`: Envía la actualización de estado y actualiza sincrónicamente el elemento modificado tanto en el listado general como en el detalle del modal.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Selector de estado (`select`) ubicado en la cabecera del modal para interactividad directa del administrador.

### `GET /v1/projects/{projectId}/stages` (List roadmap stages)
*   **Propósito:** Listar los hitos estructurados y fases programadas dentro del roadmap de trabajo del proyecto.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `listProjectStages(accessToken, projectId, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `fetchStages(projectId)`: Consulta la colección de etapas del proyecto.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Almacena las etapas en el estado local `stages` al abrir la pestaña de "Roadmap".

### `POST /v1/projects/{projectId}/stages` (Create/Add roadmap stage)
*   **Propósito:** Crear e incorporar una nueva etapa o hito con descripción y orden específico al roadmap operacional del proyecto.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `addProjectStage(accessToken, projectId, payload)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `addStage(projectId, name, description, orderIndex)`: Registra la nueva etapa en el backend y la inserta ordenadamente en el estado del proyecto abierto.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Formulario de registro rápido en la pestaña de "Roadmap".

### `GET /v1/projects/{projectId}/documents` (List project deliverables/documents)
*   **Propósito:** Listar los entregables y evidencias en formato de archivos/documentos cargados por el equipo estudiantil.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `listProjectDocuments(accessToken, projectId, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `fetchDocuments(projectId)`: Carga el listado de documentos asociados al proyecto.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Llena el listado `documents` de la pestaña de "Evaluación".

### `POST /v1/projects/{projectId}/evaluations` (Register grading and feedback)
*   **Propósito:** Evaluar el proyecto o entregable específico mediante una rúbrica, asignando un puntaje vigesimal y retroalimentación de mejora.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `evaluateProject(accessToken, projectId, payload)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `evaluate(projectId, score, feedback)`: Envía la rúbrica registrada al servidor y actualiza la lista local de evaluaciones.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Formulario interactivo con range-slider (0-20) y campo de texto para feedback en la pestaña de "Evaluación".

### `GET /v1/projects/{projectId}/evaluations` (List evaluations history)
*   **Propósito:** Listar el historial de calificaciones y actas registradas para el proyecto de innovación.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `listProjectEvaluations(accessToken, projectId, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `fetchEvaluations(projectId)`: Recupera la historia de calificaciones asociadas.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Renderiza las tarjetas de retroalimentación histórica en la pestaña de "Evaluación".

### `GET /v1/projects/{projectId}/members` (List project team members)
*   **Propósito:** Obtener la nómina detallada de los alumnos y asesores que forman parte de la ejecución del proyecto.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `listProjectMembers(accessToken, projectId, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `listProjectMembers(accessToken, projectId, signal)` en el API Client (inyectado al cargar el detalle inicial).
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Renderiza las filas de integrantes del equipo en la pestaña de "Ficha y KPIs".

### `GET /v1/projects/{projectId}/comments` (List discussion comments)
*   **Propósito:** Listar los comentarios y notas de asesoría registrados en el muro de discusión del proyecto.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `listProjectComments(accessToken, projectId, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/api/projectsApi.ts` -> Invocado bajo demanda al cargar la pestaña.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Renderiza la burbuja de mensajes en la pestaña de "Comentarios".

### `POST /v1/projects/{projectId}/comments` (Add feedback comment)
*   **Propósito:** Registrar una sugerencia, consulta o instrucción en el muro colaborativo del proyecto.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `addProjectComment(accessToken, projectId, payload)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `addComment(projectId, content)`: Inserta el comentario en el servidor y lo agrega dinámicamente al feed visual.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Formulario de envío rápido con botón e ícono Send.

### `GET /v1/projects/{projectId}/timeline` (List audit timeline logs)
*   **Propósito:** Recuperar el historial detallado de hitos del sistema, cambios de estado y acciones de auditoría del proyecto.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `listProjectTimeline(accessToken, projectId, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `fetchTimeline(projectId)`: Recupera la bitácora de eventos.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Dibuja la línea de tiempo vertical de la pestaña "Bitácora".

### `GET /v1/projects/{projectId}/kpis` (List project KPI goals)
*   **Propósito:** Obtener las métricas cuantitativas e indicadores clave registrados en el proyecto de innovación.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `listProjectKpis(accessToken, projectId, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `fetchKpis(projectId)`: Carga los KPIs vigentes del proyecto.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Genera las barras de progreso métrico (current vs target) en la pestaña "Ficha y KPIs".

### `POST /v1/projects/{projectId}/kpis` (Record project KPI metric)
*   **Propósito:** Registrar un nuevo KPI o actualizar las metas y valores actuales del indicador en el proyecto.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `recordProjectKpi(accessToken, projectId, payload)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `recordKpi(projectId, name, targetValue, currentValue)`: Registra la meta en el backend y añade la métrica al estado local del modal.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Formulario para registrar indicadores en la pestaña "Ficha y KPIs".

### `POST /v1/projects` (Create project)
*   **Propósito:** Registrar y crear un nuevo proyecto de innovación en el sistema, inicializando sus miembros con el creador y una etapa de inicio.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `createProject(accessToken, payload)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `createProject(payload)`: Llama al API client y añade el nuevo proyecto a la lista general con la mutación de estado reactiva correspondiente.
*   **Componentes de UI:**
    *   `src/components/projects/CreateProjectModal.tsx`: Modal flotante con formulario para configurar nombre, resumen ejecutivo, línea de innovación, sede y carrera.
    *   `src/features/admin/pages/AdminProjectsPage.tsx`: Botón "Nuevo Proyecto" que activa el modal de creación.

### `DELETE /v1/projects/{projectId}` (Delete project)
*   **Propósito:** Realizar una baja lógica o eliminación de un proyecto de innovación del sistema.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `deleteProject(accessToken, projectId)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `deleteProject(projectId)`: Elimina el proyecto en memoria/backend y lo retira de la lista local de proyectos.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectsList.tsx`: Botón de papelera (`Trash2`) integrado en cada fila de la tabla o tarjeta compacta, con ventana de confirmación nativa.

### `PUT /v1/projects/{projectId}/mentor` (Assign/Change project advisor)
*   **Propósito:** Asignar o reasignar el asesor principal (mentor) de un proyecto de innovación.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `assignProjectMentor(accessToken, projectId, mentorUserId)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `assignMentor(projectId, mentorUserId)`: Envía la reasignación al servidor y actualiza la lista de miembros del proyecto seleccionado en el modal.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Selector desplegable de Asesor en la pestaña "Ficha y KPIs" para cambiar el docente asignado.

### `POST /v1/projects/{projectId}/members` (Add project team member)
*   **Propósito:** Añadir un nuevo miembro (estudiante/docente) al equipo del proyecto.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `addProjectMember(accessToken, projectId, payload)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `addMember(projectId, fullName, email, role)`: Envía el nuevo integrante al backend y actualiza reactivamente la tabla de integrantes.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Formulario en línea de registro rápido de integrantes (Nombre Completo, Correo y Rol) dentro de la pestaña "Ficha y KPIs".

### `DELETE /v1/projects/{projectId}/members/{userId}` (Remove project team member)
*   **Propósito:** Remover a un integrante específico del equipo de trabajo del proyecto.
*   **Consumidor API:** `src/features/admin/api/projectsApi.ts` -> `removeProjectMember(accessToken, projectId, userId)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminProjects.ts` -> Función `removeMember(projectId, userId)`: Ejecuta la eliminación y actualiza reactivamente la nómina en la pestaña.
*   **Componentes de UI:**
    *   `src/components/projects/AdminProjectDetailModal.tsx`: Botones de eliminación (`Trash2`) al costado de cada miembro en la tabla de la pestaña "Ficha y KPIs".

---

## 2. Modales y Pestañas Canva-Style

La interfaz de detalle adopta un diseño **Canva-Style** moderno y unificado bajo un único modal interactivo `<AdminProjectDetailModal />` con 5 pestañas temáticas de navegación rápida:

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  Proyecto de Riego Inteligente IoT (Sostenibilidad)              [X]         │
│  ID: proj-101                                     Estado: [ En curso ]       │
├──────────────────────────────────────────────────────────────────────────────┤
│  [ Ficha y KPIs ]  [ Roadmap ]  [ Evaluación ]  [ Comentarios ]  [ Bitácora ]│
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  [ Ficha y KPIs ]: Muestra integrantes del equipo, sede y la gestión         │
│                    e ingreso interactivo de métricas KPI.                     │
│  [ Roadmap ]:      Línea de tiempo vertical de fases del cronograma y        │
│                    formulario para registrar nuevos hitos.                   │
│  [ Evaluación ]:   Lista de evidencias pdf/zip de alumnos, range-slider      │
│                    para calificar (0-20) e histórico de retroalimentación.   │
│  [ Comentarios ]:  Muro de discusión del proyecto para enviar feedback.      │
│  [ Bitácora ]:     Eventos históricos de auditoría y registros del sistema.  │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Archivos Frontend de Conexión

```txt
src/features/admin/types.ts
src/features/admin/api/projectsApi.ts
src/features/admin/hooks/useAdminProjects.ts
src/features/admin/pages/AdminProjectsPage.tsx
src/components/projects/AdminProjectsFilters.tsx
src/components/projects/AdminProjectsList.tsx
src/components/projects/AdminProjectDetailModal.tsx
```

---

## 4. Decisiones de Implementación y Buenas Prácticas

1.  **Redundancia de Peticiones Evitada (No-Waterfalls):**
    *   El hook `useAdminProjects.ts` sólo realiza consultas iniciales ligeras de listado general (`searchProjects`).
    *   Los subconjuntos específicos de datos de las pestañas del modal (KPIs, Roadmap, Evaluación, Comentarios, Auditoría) no se consultan todos a la vez. En su lugar, se cargan **bajo demanda** y de forma diferida mediante un `useEffect` sensible a la pestaña seleccionada (`activeTab`), reduciendo el consumo de red del cliente.
2.  **Cancelación Segura de Consultas en Vuelo:**
    *   Tanto el hook de carga de proyectos como el componente de navegación de la barra de búsqueda implementan `AbortController` (pasado mediante el prop `signal` de `apiRequest`). Si el usuario cambia de página o sigue digitando en la barra de búsqueda antes de terminar la petición anterior, la llamada antigua se cancela para evitar inconsistencias de pintado y carreras de datos.
3.  **Seguridad y Sesiones:**
    *   El token de autenticación se extrae de manera reactiva desde el almacén de sesión de Zustand (`useAuthStore`). Si la sesión se expira o se cierra, el API client automáticamente interrumpe la carga directa al backend e inicia en modo local de simulación para impedir caídas de ejecución.
4.  **Cumplimiento de Design Tokens:**
    *   Nigún componente de este módulo utiliza colores hexadecimales hardcodeados ni clases nativas de color de Tailwind. Se adhiere al 100% a las variables definidas en `tokens.css` utilizando selectores tipo `bg-[var(--surface-base)]`, `border-[var(--border-default)]` y tipografías `font-[var(--font-display)]`.

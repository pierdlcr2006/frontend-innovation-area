# Plataforma CDI de Tecsup · Frontend

Aplicación web para gestionar proyectos de innovación en Tecsup, sede Lima (Santa Anita). Reúne convocatorias, postulaciones, seguimiento de proyectos, asesorías y evaluación en interfaces adaptadas a cada perfil.

[Capturas](#capturas) · [Flujo principal](#flujo-principal) · [Perfiles](#perfiles) · [Desarrollo local](#desarrollo-local) · [Pruebas](#pruebas) · [Arquitectura](#arquitectura) · [Repositorio del backend](https://github.com/pierdlcr2006/backend-innovation-area-tesis)

## Capturas

Las pantallas muestran registros de demostración.

### Estudiante · Diarios de progreso

![Diarios de progreso con tableros organizados por estado](docs/capturas/diarios-de-progreso.jpg)

### Docente · Evaluación de entregables

![Vista docente de evaluación de un entregable con criterios de rúbrica](docs/capturas/evaluacion-docente.jpg)

### Administración · Reportes

![Panel con filtros, gráficos de postulaciones y exportación de reportes](docs/capturas/reportes.jpg)

## Flujo principal

1. **Publicación.** Innovación habilita una convocatoria con sus bases y plazos.
2. **Postulación.** El estudiante registra su propuesta y adjunta los documentos solicitados.
3. **Revisión y formalización.** Innovación revisa la propuesta y convierte la postulación aceptada en un proyecto vinculado al expediente original.
4. **Ejecución.** El equipo consulta el cronograma, organiza tareas en los diarios de progreso y entrega evidencias.
5. **Evaluación.** El docente revisa los entregables con rúbricas y registra acuerdos en las sesiones de asesoría. El estudiante consulta sus calificaciones y retroalimentación.

## Perfiles

| Perfil | Funciones principales |
| --- | --- |
| Estudiante | Consulta convocatorias, presenta propuestas, sigue hitos y entregables, y revisa calificaciones. |
| Docente | Acompaña proyectos, gestiona asesorías y actas, y evalúa entregables con rúbricas. |
| Administrador de Innovación | Gestiona eventos y convocatorias, revisa postulaciones y formaliza proyectos. |
| Administrador | Gestiona usuarios, roles y permisos de la plataforma. |

## Navegación por perfil

| Perfil | Rutas representativas |
| --- | --- |
| Estudiante | `/convocatorias`, `/postulaciones`, `/projects`, `/seguimiento/diarios`, `/trayectoria` |
| Docente | `/teacher/projects`, `/teacher/deliverables`, `/teacher/sessions` |
| Administrador de Innovación | `/admin/events/editions`, `/admin/postulaciones`, `/admin/projects` |
| Administrador | `/admin/users`, `/admin/roles`, `/admin/access` |

La app autentica al usuario antes de mostrar las rutas protegidas y ajusta la navegación al perfil de su cuenta.

## Desarrollo local

Requisitos: Node.js compatible con Vite 8, pnpm y [el backend](https://github.com/pierdlcr2006/backend-innovation-area-tesis) disponible en el puerto 8080.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Abre [localhost:5173](http://localhost:5173). En desarrollo, Vite redirige las solicitudes de `/api` al backend local.

### Configuración

El archivo `.env.development` usa `VITE_API_URL=/api`. El proxy está en [vite.config.ts](vite.config.ts). Para iniciar sesión en local, usa una cuenta activa del backend con el perfil que quieras revisar.

| Comando | Descripción |
| --- | --- |
| `pnpm build` | Comprueba tipos y genera el paquete de producción. |
| `pnpm lint` | Ejecuta ESLint. |
| `pnpm test` | Ejecuta las pruebas de Vitest. |
| `pnpm test:e2e` | Ejecuta las pruebas de Playwright. |

## Pruebas

- **Vitest.** Usa `pnpm test` para ejecutar las pruebas unitarias del código.
- **Playwright.** La [configuración](playwright.config.ts) inicia Vite en el puerto 5181 y ejecuta los escenarios de escritorio y móvil. Si tienes Chromium instalado en otra ruta, define `PW_CHROMIUM_PATH` con la ruta a su ejecutable.

```bash
pnpm test:e2e --project=desktop
pnpm test:e2e --project=mobile
```

## Arquitectura

La interfaz usa React, TypeScript y Vite. El código se organiza en cuatro capas:

- **Presentación** reúne páginas, componentes, hooks y estilos.
- **Aplicación** define casos de uso y contratos de repositorio.
- **Dominio** contiene las entidades y los objetos de valor.
- **Infraestructura** implementa el acceso HTTP, el estado global y la composición de dependencias.

## Guías de integración

| Flujo | Guía |
| --- | --- |
| Formalización y seguimiento administrativo | [Gestión de proyectos](docs/admin-project-flow.md) |
| Seguimiento desde la cuenta del estudiante | [Proyectos del participante](docs/participant-projects-backend-connection.md) |
| Entregables, sesiones y asesorías | [Mentoría docente](docs/teacher-mentoring.md) |
| Usuarios, roles y permisos | [Gestión de accesos](docs/access-management-frontend.md) |

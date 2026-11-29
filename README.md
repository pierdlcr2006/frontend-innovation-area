# Plataforma CDI de Tecsup · Frontend

Aplicación web para gestionar proyectos de innovación en Tecsup, sede Lima (Santa Anita). Reúne convocatorias, postulaciones, seguimiento de proyectos, asesorías y evaluación en interfaces adaptadas a cada perfil.

[Capturas](#capturas) · [Perfiles](#perfiles) · [Desarrollo local](#desarrollo-local) · [Arquitectura](#arquitectura) · [Repositorio del backend](https://github.com/pierdlcr2006/backend-innovation-area-tesis)

## Capturas

Las pantallas muestran registros de demostración.

### Estudiante · Diarios de progreso

![Diarios de progreso con tableros organizados por estado](docs/capturas/diarios-de-progreso.jpg)

### Docente · Evaluación de entregables

![Vista docente de evaluación de un entregable con criterios de rúbrica](docs/capturas/evaluacion-docente.jpg)

### Administración · Reportes

![Panel con filtros, gráficos de postulaciones y exportación de reportes](docs/capturas/reportes.jpg)

## Perfiles

| Perfil | Funciones principales |
| --- | --- |
| Estudiante | Consulta convocatorias, presenta propuestas, sigue hitos y entregables, y revisa calificaciones. |
| Docente | Acompaña proyectos, gestiona asesorías y actas, y evalúa entregables con rúbricas. |
| Administrador de Innovación | Gestiona eventos y convocatorias, revisa postulaciones y formaliza proyectos. |
| Administrador | Gestiona usuarios, roles y permisos de la plataforma. |

## Desarrollo local

Requisitos: Node.js compatible con Vite 8, pnpm y [el backend](https://github.com/pierdlcr2006/backend-innovation-area-tesis) disponible en el puerto 8080.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Abre [localhost:5173](http://localhost:5173). En desarrollo, Vite redirige las solicitudes de `/api` al backend local.

| Comando | Descripción |
| --- | --- |
| `pnpm build` | Comprueba tipos y genera el paquete de producción. |
| `pnpm lint` | Ejecuta ESLint. |
| `pnpm test` | Ejecuta las pruebas de Vitest. |
| `pnpm test:e2e` | Ejecuta las pruebas de Playwright. |

## Arquitectura

La interfaz usa React, TypeScript y Vite. El código se organiza en cuatro capas:

- **Presentación** reúne páginas, componentes, hooks y estilos.
- **Aplicación** define casos de uso y contratos de repositorio.
- **Dominio** contiene las entidades y los objetos de valor.
- **Infraestructura** implementa el acceso HTTP, el estado global y la composición de dependencias.

Consulta la documentación de [gestión de proyectos](docs/admin-project-flow.md), [mentoría docente](docs/teacher-mentoring.md) y [gestión de accesos](docs/access-management-frontend.md).

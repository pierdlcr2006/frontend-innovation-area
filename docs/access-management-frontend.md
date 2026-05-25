# Access Management: roles y permisos frontend-backend

## Fuente del contrato

- README backend: `backend-innovation-area-tesis/README.md`, seccion RBAC.
- Swagger UI: `http://localhost:8080/api/swagger-ui/index.html?urls.primaryName=Auth+%26+Access+Management#/`
- Server base: `/api`
- Cliente Vite: `VITE_API_URL=/api` con proxy local hacia `http://localhost:8080`

## Endpoints consumidos

| Accion | Metodo | Ruta | Permiso esperado |
| --- | --- | --- | --- |
| Listar roles activos | `GET` | `/v1/access/roles` | `ROLE_READ` |
| Obtener rol con permisos | `GET` | `/v1/access/roles/{roleCode}` | `ROLE_READ` |
| Listar permisos activos | `GET` | `/v1/access/permissions` | `ROLE_READ` |
| Reemplazar permisos del rol | `PUT` | `/v1/access/roles/{roleCode}/permissions` | `ROLE_ASSIGN` |

## Modelo aplicado

- Los roles son agrupadores RBAC.
- Los permisos son capacidades finas agrupadas por `module`.
- El formulario de usuarios asigna roles a personas.
- La vista `Roles y permisos` controla que permisos tiene cada rol.
- `SUPER_ADMIN` se muestra en modo consulta: el backend no permite modificar sus permisos desde la API.

## Archivos frontend

- `src/features/admin/api/usersApi.ts`: cliente tipado para endpoints de Access Management.
- `src/features/admin/hooks/useAccessManagement.ts`: carga roles y permisos en paralelo, selecciona rol y sincroniza permisos.
- `src/features/admin/pages/AdminAccessPage.tsx`: vista admin para revisar y actualizar matriz RBAC del rol seleccionado.
- `src/components/admin/AdminPermissionsMatrix.tsx`: permisos agrupados por modulo con seleccion multiple.
- `src/components/layout/Sidebar.tsx`: navegación admin con dropdown de roles activos desde backend.
- `src/App.tsx`: ruta protegida `/admin/access`.

## Patrones aplicados

- Las llamadas pasan por `apiRequest`, con `Authorization: Bearer <token>` y errores normalizados.
- Roles y permisos se cargan con `Promise.all` para evitar waterfalls.
- Las solicitudes de lectura usan `AbortController` para cancelar al desmontar.
- La UI habilita lectura con `ROLE_READ` y guardado con `ROLE_ASSIGN`.
- El guardado usa el contrato del backend: reemplazo total de permisos con `{ permissions: string[] }`.

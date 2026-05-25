# User Management: conexion frontend-backend

## Fuente del contrato

- Swagger UI: `http://localhost:8080/api/swagger-ui/index.html?urls.primaryName=User+Management#/`
- Swagger UI Access: `http://localhost:8080/api/swagger-ui/index.html?urls.primaryName=Auth+%26+Access+Management#/`
- OpenAPI JSON: `http://localhost:8080/api/v3/api-docs/user-management`
- Server base: `/api`
- Cliente Vite: `VITE_API_URL=/api` con proxy local hacia `http://localhost:8080`
- README backend: `backend-innovation-area-tesis/README.md`, seccion RBAC.

## Contrato RBAC relevante

El backend define roles como agrupadores de permisos y permite que un usuario tenga mas de un rol mediante la tabla `auth.user_roles`.

Roles semilla documentados:

```text
SUPER_ADMIN
INNOVATION_ADMIN
INNOVATION_COORDINATOR
TEACHER
STUDENT
GUEST
```

El frontend no hardcodea este catalogo en el formulario. La lista visible de roles se obtiene desde `GET /v1/access/roles` y las asignaciones de cada usuario se sincronizan con los endpoints de User Roles.

## Endpoints consumidos

| Accion | Metodo | Ruta | Permiso esperado |
| --- | --- | --- | --- |
| Buscar usuarios paginados | `GET` | `/v1/users` | `USER_READ` |
| Obtener usuario por id | `GET` | `/v1/users/{userId}` | `USER_READ` |
| Crear usuario institucional | `POST` | `/v1/users` | `USER_CREATE` |
| Actualizar usuario institucional | `PUT` | `/v1/users/{userId}` | `USER_UPDATE` |
| Cambiar estado | `PATCH` | `/v1/users/{userId}/status` | `USER_UPDATE` o `USER_DISABLE` |
| Listar roles activos | `GET` | `/v1/access/roles` | `ROLE_READ` |
| Listar roles del usuario | `GET` | `/v1/users/{userId}/roles` | `USER_READ` o `ROLE_READ` |
| Asignar rol | `POST` | `/v1/users/{userId}/roles` | `ROLE_ASSIGN` |
| Remover rol | `DELETE` | `/v1/users/{userId}/roles/{roleCode}` | `ROLE_ASSIGN` |

## Archivos frontend

- `src/features/admin/api/usersApi.ts`: cliente tipado para el contrato User Management.
- `src/features/admin/hooks/useAdminUsers.ts`: orquesta filtros, busqueda diferida, catalogo de roles, cancelacion con `AbortController`, permisos y mutaciones.
- `src/features/admin/pages/AdminUsersPage.tsx`: vista ADM-03 con filtros, tabla/card responsive, paginacion y modal de usuario.
- `src/components/admin/AdminUserRolePicker.tsx`: selector multirol alimentado por `GET /v1/access/roles`.
- `src/features/admin/pages/AdminDashboardPage.tsx`: dashboard de entrada para perfil administrador.
- `src/components/layout/Sidebar.tsx`: sidebar por perfil; admin solo muestra `Dashboard` y `Gestion de usuarios`.
- `src/components/auth/RoleDashboard.tsx`: decide el dashboard segun roles de la sesion.
- `src/components/auth/RoleGuard.tsx`: protege vistas por perfil.
- `src/lib/roles.ts`: constantes de roles/permisos y resolucion de perfil.

## Patrones aplicados

- Todas las llamadas pasan por `apiRequest`, que agrega `Authorization: Bearer <token>` y normaliza errores del envelope del backend.
- La busqueda usa `useDeferredValue` para evitar consultar en cada pulsacion inmediata.
- La lista se cancela con `AbortController` cuando cambian filtros o se desmonta la vista.
- Las acciones de UI se habilitan desde los permisos del JWT: `USER_READ`, `USER_CREATE`, `USER_UPDATE`, `USER_DISABLE`, `ROLE_READ` y `ROLE_ASSIGN`.
- Los campos opcionales vacios se omiten antes de enviar el payload para evitar validaciones innecesarias en backend.
- El frontend usa `/api/v1/...`; no llama directo a `localhost:8080`, asi se evita CORS en desarrollo.
- El formulario no permite campus libres: usa los codigos soportados por backend (`LIMA`, `AREQUIPA`, `TRUJILLO`, `CENTRO`) para evitar `USER_INVALID_CAMPUS`.
- El tipo de usuario (`userType`) y los roles RBAC se tratan como conceptos distintos: `userType` controla campos contextuales del usuario; los roles se asignan con el catalogo activo del backend.
- El alta de usuario crea primero el registro institucional con `POST /v1/users` y luego sincroniza todos los roles seleccionados con `POST /v1/users/{userId}/roles`.
- La edicion de usuario actualiza primero los datos institucionales con `PUT /v1/users/{userId}` y despues calcula diferencias entre roles actuales y roles seleccionados: asigna los nuevos y remueve los desmarcados.
- El formulario soporta multiples roles por usuario y ya no usa un `ROLE_CODE` libre ni un unico `initialRoleCode` hardcodeado.

## Nota de alcance

No se modifico codigo del backend. Solo se inspecciono el contrato Swagger y los controladores/DTOs para alinear el consumo desde frontend.

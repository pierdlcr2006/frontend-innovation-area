# Integración Frontend-Backend: Access Management (RBAC)

Este documento detalla el mapeo técnico, el flujo de llamadas y los archivos del frontend que interactúan con el backend para la gestión de Roles y Permisos (RBAC) en el sistema del Centro de Desarrollo de Innovación (CDI).

---

## 1. Mapeo de Endpoints de Access Management

### `GET /v1/access/roles` (List active roles)
*   **Propósito:** Recuperar el listado completo de los roles de seguridad configurados en el sistema (semillas y roles personalizados).
*   **Consumidor API:** `src/features/admin/api/usersApi.ts` -> `listAccessRoles(accessToken, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAccessManagement.ts` -> Orquesta la carga de roles en la pantalla de gestión de permisos.
    *   `src/features/admin/hooks/useAdminUsers.ts` -> Carga el listado de roles para alimentar los filtros de búsqueda de usuarios y las opciones del modal de usuario.
*   **Componentes de UI:**
    *   `src/components/layout/Sidebar.tsx` -> `useEffect` / dropdown: Carga dinámicamente los roles activos para poblar el submenú "Roles y permisos" en el menú de navegación lateral.
    *   `src/features/admin/pages/AdminDashboardPage.tsx` -> `loadDashboardData(signal)`: Muestra la lista de roles activos y sus permisos en la **Bitácora de Auditoría** y en las tarjetas de operaciones rápidas.
    *   `src/components/admin/AdminUserFormModal.tsx` -> `<AdminUserRolePicker />`: Despliega los roles disponibles para asignar al usuario en creación o edición.

### `GET /v1/access/roles/{roleCode}` (Get role with assigned permissions)
*   **Propósito:** Consultar el detalle de un rol específico, incluyendo el listado de códigos de permisos asociados.
*   **Consumidor API:** `src/features/admin/api/usersApi.ts` -> `getAccessRole(accessToken, roleCode, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAccessManagement.ts` -> Función `selectRole(roleCode)`: Carga el rol seleccionado y puebla el estado `selectedPermissionCodes` con los permisos actuales del rol.
*   **Componentes de UI:**
    *   `src/features/admin/pages/AdminAccessPage.tsx`: Dispara la carga cuando cambia el parámetro de ruta `/admin/access/:roleCode` y renderiza el formulario para editar la matriz de permisos.
    *   `src/features/admin/pages/AdminDashboardPage.tsx`: Carga en paralelo los detalles de cada rol para calcular el conteo cuantitativo de permisos asociados en el dashboard.

### `GET /v1/access/permissions` (List active permissions catalog)
*   **Propósito:** Listar el catálogo total de permisos finos (capacidades de seguridad) definidos en el sistema de seguridad.
*   **Consumidor API:** `src/features/admin/api/usersApi.ts` -> `listAccessPermissions(accessToken, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAccessManagement.ts` -> Carga y almacena en el estado `permissions` el listado de todas las capacidades disponibles del sistema.
*   **Componentes de UI:**
    *   `src/features/admin/pages/AdminAccessPage.tsx`: Renderiza la matriz completa de permisos agrupada por módulos mediante el componente `<AdminPermissionsMatrix />`.

### `PUT /v1/access/roles/{roleCode}/permissions` (Replace assigned permissions for a role)
*   **Propósito:** Reemplazar de forma atómica el arreglo de permisos asignados a un rol de seguridad específico.
*   **Consumidor API:** `src/features/admin/api/usersApi.ts` -> `updateRolePermissions(accessToken, roleCode, permissionCodes)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAccessManagement.ts` -> Función `saveSelectedRole()`: Envía los códigos de permisos desmarcados y marcados en la UI al servidor para guardar los cambios definitivos.
*   **Componentes de UI:**
    *   `src/features/admin/pages/AdminAccessPage.tsx` -> Botón "Guardar permisos": Dispara el envío del formulario y bloquea los controles mientras la operación asíncrona se encuentra en proceso (`isSaving`).

---

## 2. Flujo de Carga Paralela de Roles y Permisos (Evitación de Waterfalls)

Para garantizar un rendimiento y velocidad de respuesta óptimos (alineado a las mejores prácticas de Vercel), la vista de matriz de roles y permisos del frontend utiliza la ejecución en paralelo de promesas:

```typescript
// src/features/admin/hooks/useAccessManagement.ts
const loadInitialData = async (signal?: AbortSignal) => {
  setIsLoading(true);
  try {
    // Carga paralela sin bloquear hilos de red
    const [rolesList, permissionsList] = await Promise.all([
      listAccessRoles(accessToken, signal),
      listAccessPermissions(accessToken, signal)
    ]);
    
    setRoles(rolesList);
    setPermissions(permissionsList);
  } catch (error) {
    console.error("Error al cargar configuración RBAC", error);
  } finally {
    setIsLoading(false);
  }
};
```

---

## 3. Manejo de Permisos finos en la UI

Las capacidades visuales interactivas y botones de guardado se controlan según el listado de permisos del JWT del usuario que ha iniciado sesión (`session.user.permissions`):
*   **Lectura (`ROLE_READ`):** Permite ver la pantalla de Roles y Permisos, listar los roles y consultar sus detalles.
*   **Modificación (`ROLE_ASSIGN`):** Habilita las casillas interactivas en la matriz `<AdminPermissionsMatrix />` y el botón "Guardar permisos". En caso de no contar con este permiso, la vista se despliega en modo de solo lectura mostrando una advertencia informativa.

# Integración Frontend-Backend: User Management, Profiles, and Roles

Este documento detalla el mapeo técnico, flujo de datos y los archivos del frontend que consumen y gestionan los servicios del backend para la administración de usuarios, perfiles personales y la asignación de roles.

---

## 1. Mapeo de Endpoints de User Management

### `GET /v1/users` (Search users with pagination)
*   **Propósito:** Buscar, filtrar y listar de manera paginada el directorio de usuarios institucionales.
*   **Consumidor API:** `src/features/admin/api/usersApi.ts` -> `searchUsers(accessToken, params, signal)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminUsers.ts` -> `useAdminUsers(filters)`: Orquesta la búsqueda paginada y reactiva en la vista de administración general de usuarios.
    *   `src/features/admin/pages/AdminDashboardPage.tsx` -> `loadDashboardData(signal)`: Realiza la consulta directa del listado completo de usuarios en la inicialización del dashboard.
*   **Componentes de UI:**
    *   `src/features/admin/pages/AdminUsersPage.tsx`: Renderiza el listado principal de administración a través de `<AdminUsersList />`.
    *   `src/features/admin/pages/AdminDashboardPage.tsx`: Muestra el resumen cuantitativo de usuarios activos y deshabilitados, distribuyéndolos en las pestañas "Usuarios Activos" y "Usuarios Deshabilitados".

### `GET /v1/users/{userId}` (Get user by id)
*   **Propósito:** Consultar la información detallada e institucional de un usuario particular mediante su identificador.
*   **Consumidor API:** `src/features/admin/api/usersApi.ts` -> `getUser(accessToken, userId)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminUsers.ts` -> Función `selectUser(userId)`: Carga los datos detallados en el estado local `selectedUser` cuando un administrador selecciona un registro.
*   **Componentes de UI:**
    *   `src/features/admin/pages/AdminUsersPage.tsx` -> Handler `openEditModal(user)`: Gatilla la consulta del endpoint previo a la apertura del formulario de edición.
    *   `src/components/admin/AdminUserFormModal.tsx`: Visualiza los campos institucionales del usuario cargado.

### `PATCH /v1/users/{userId}/status` (Change user status)
*   **Propósito:** Activar, desactivar o suspender temporalmente el acceso de un usuario.
*   **Consumidor API:** `src/features/admin/api/usersApi.ts` -> `changeUserStatus(accessToken, userId, status)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminUsers.ts` -> Función `changeStatus(userId, status)`: Ejecuta la mutación del estado en el backend y refresca la lista.
*   **Componentes de UI:**
    *   `src/features/admin/pages/AdminUsersPage.tsx` -> Handler `handleStatusChange(userId, status)`: Acción ejecutada al hacer clic sobre el botón "Desactivar/Activar" en la tabla de usuarios.
    *   `src/features/admin/pages/AdminDashboardPage.tsx` -> Handler `handleStatusChange(userId, nextStatus)`: Acción rápida en el panel "Resumen de Usuarios" para conmutar estados en vivo.

### `POST /v1/users` (Create institutional user)
*   **Propósito:** Registrar un nuevo usuario institucional en la plataforma (Estudiante, Docente, Coordinador, etc.).
*   **Consumidor API:** `src/features/admin/api/usersApi.ts` -> `createUser(accessToken, payload)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminUsers.ts` -> Función `createUser(payload)`: Ejecuta el registro y añade el nuevo usuario a la lista local.
*   **Componentes de UI:**
    *   `src/features/admin/pages/AdminUsersPage.tsx` -> Handler `handleSubmit(...)`: Disparador ejecutado al rellenar el formulario de creación dentro de `<AdminUserFormModal />`.

### `PUT /v1/users/{userId}` (Update institutional user)
*   **Propósito:** Actualizar la información personal e institucional (Nombres, Apellidos, Campus, Carrera) de un usuario en el directorio.
*   **Consumidor API:** `src/features/admin/api/usersApi.ts` -> `updateUser(accessToken, userId, payload)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminUsers.ts` -> Función `updateUser(userId, payload)`: Envía el cuerpo de cambios de la ficha de usuario y refresca el estado.
*   **Componentes de UI:**
    *   `src/features/admin/pages/AdminUsersPage.tsx` -> Handler `handleSubmit(...)`: Disparador del formulario de edición dentro de `<AdminUserFormModal />`.

---

## 2. Mapeo de Endpoints de User Profile

### `GET /v1/users/me/profile` (Get current institutional profile)
*   **Propósito:** Obtener la información completa del perfil del usuario autenticado (datos institucionales y de contacto).
*   **Consumidor API:** `src/features/profile/api/profileApi.ts` -> `fetchProfile(accessToken)`
*   **Hook/Control de Estado:**
    *   `src/features/profile/hooks/useUserProfile.ts` -> Carga el perfil actual del usuario autenticado y maneja los estados de guardado (`isSaving`, `isLoading`).
*   **Componentes de UI:**
    *   `src/features/profile/pages/UserProfilePage.tsx`: Mapea los datos del perfil actual (Nombres, Apellidos, Correo personal, Teléfono, Campus, Carrera, Área) al formulario de edición y a los avatares.

### `PUT /v1/users/me/profile` (Update current institutional profile)
*   **Propósito:** Actualizar la información editable del perfil personal del usuario autenticado (típicamente Teléfono, Correo Personal, Foto).
*   **Consumidor API:** `src/features/profile/api/profileApi.ts` -> `updateProfile(accessToken, payload)`
*   **Hook/Control de Estado:**
    *   `src/features/profile/hooks/useUserProfile.ts` -> Función `saveProfile(payload)`: Envía la carga útil con las modificaciones hechas por el usuario y actualiza la sesión activa.
*   **Componentes de UI:**
    *   `src/features/profile/pages/UserProfilePage.tsx`: Disparador al hacer clic en "Guardar Cambios".

---

## 3. Mapeo de Endpoints de User Roles

### `POST /v1/users/{userId}/roles` (Assign role to user)
*   **Propósito:** Asignar un rol de seguridad del sistema a un usuario.
*   **Consumidor API:** `src/features/admin/api/usersApi.ts` -> `assignUserRole(accessToken, userId, roleCode)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminUsers.ts` -> Función `syncRoles(userId, currentRoles, selectedRoles)`: Calcula la diferencia de roles agregados y ejecuta este endpoint para cada nuevo rol seleccionado.
*   **Componentes de UI:**
    *   `src/components/admin/AdminUserFormModal.tsx`: Controlado mediante el selector de roles `<AdminUserRolePicker />`.

### `DELETE /v1/users/{userId}/roles/{roleCode}` (Remove role from user)
*   **Propósito:** Remover un rol previamente asignado a un usuario del directorio.
*   **Consumidor API:** `src/features/admin/api/usersApi.ts` -> `removeUserRole(accessToken, userId, roleCode)`
*   **Hook/Control de Estado:**
    *   `src/features/admin/hooks/useAdminUsers.ts` -> Función `syncRoles(userId, currentRoles, selectedRoles)`: Identifica los roles desmarcados por el administrador y realiza la petición DELETE para removerlos.
*   **Componentes de UI:**
    *   `src/components/admin/AdminUserFormModal.tsx`: Controlado dinámicamente mediante la deselección en `<AdminUserRolePicker />`.

### `GET /v1/users/{userId}/roles` (List user roles)
*   **Propósito:** Listar los roles de seguridad de un usuario específico.
*   **Nota de Implementación:** Las llamadas a este endpoint se minimizan dado que el backend entrega el listado de roles del usuario directamente dentro de los payloads de `GET /v1/users` y `GET /v1/users/{userId}` (dentro del arreglo `roles`), evitando waterfalls de red.

---

## 4. Endpoints de Sesión e Identidad Alternativos

### `GET /v1/auth/me` (Get current user profile / credentials)
*   **Propósito:** Consultar las credenciales básicas, identificador y permisos JWT del usuario con la sesión activa.
*   **Consumidor API:** `src/features/auth/api/authApi.ts` -> `getCurrentUser(accessToken)`
*   **Hook/Control de Estado:**
    *   `src/store/useAuthStore.ts` -> Estado global de autenticación que almacena la información básica de sesión (`session`).
*   **Componentes de UI:**
    *   `src/components/layout/Topbar.tsx`: Obtiene las iniciales y correo institucional del usuario autenticado para renderizar el menú desplegable de perfil.
    *   `src/components/layout/Sidebar.tsx`: Evalúa los roles del usuario de la sesión para renderizar el menú lateral correcto (Administrador vs Participante).

/**
 * errorMessages.ts
 * 
 * Traduce errores de la API (ApiClientError) a mensajes comprensibles
 * en español para el usuario final.
 * 
 * La estrategia de resolución es:
 *   1. Buscar por `error.code` (código semántico del backend)
 *   2. Buscar por `error.status` (código HTTP)
 *   3. Analizar `error.message` en busca de palabras clave conocidas
 *   4. Fallback al mensaje por defecto del dominio
 */

import { ApiClientError } from './errors';

// ── Tipos ──────────────────────────────────────────────────────────────────

type ApiErrorInput = ApiClientError | Error | unknown;

// ── Mapas de traducción ────────────────────────────────────────────────────

/**
 * Códigos semánticos que puede devolver el backend.
 * Añadir aquí nuevos códigos a medida que se descubran.
 */
const CODE_MESSAGES: Record<string, string> = {
  // Conflictos de unicidad
  DUPLICATE_CODE:            'El código ya está registrado. Elige un código diferente.',
  DUPLICATE_KEY:             'Ya existe un registro con esos datos. Revisa los campos únicos.',
  ALREADY_EXISTS:            'El registro ya existe en el sistema.',
  CONFLICT:                  'Conflicto de datos: otro registro usa la misma información.',

  // Validaciones
  VALIDATION_ERROR:          'Algunos campos no son válidos. Revisa el formulario.',
  INVALID_FIELD:             'Un campo tiene un valor inválido.',
  MISSING_REQUIRED_FIELD:    'Hay campos obligatorios sin completar.',
  INVALID_DATE_RANGE:        'La fecha de fin debe ser posterior a la fecha de inicio.',

  // Autenticación / autorización
  UNAUTHORIZED:              'Tu sesión ha expirado. Inicia sesión de nuevo.',
  FORBIDDEN:                 'No tienes permisos para realizar esta acción.',
  TOKEN_EXPIRED:             'Tu sesión ha expirado. Inicia sesión de nuevo.',

  // Recursos
  NOT_FOUND:                 'El registro no fue encontrado.',
  RESOURCE_NOT_FOUND:        'El recurso solicitado no existe.',

  // Servidor
  INTERNAL_SERVER_ERROR:     'Ocurrió un error en el servidor. Intenta de nuevo.',
  SERVICE_UNAVAILABLE:       'El servicio no está disponible temporalmente.',
};

/**
 * Mensajes por código HTTP cuando el backend no devuelve un código semántico.
 */
const STATUS_MESSAGES: Record<number, string> = {
  400: 'Los datos enviados no son válidos. Revisa el formulario.',
  401: 'Tu sesión ha expirado. Inicia sesión de nuevo.',
  403: 'No tienes permisos para realizar esta acción.',
  404: 'El registro no fue encontrado.',
  409: 'Ya existe un registro con ese código o nombre. Elige valores únicos.',
  422: 'No se pudo procesar la solicitud. Verifica los datos ingresados.',
  429: 'Demasiadas solicitudes. Espera unos segundos e intenta de nuevo.',
  500: 'Error interno del servidor. Intenta de nuevo en un momento.',
  502: 'El servidor no está disponible. Intenta de nuevo.',
  503: 'Servicio no disponible temporalmente.',
};

/**
 * Palabras clave en el mensaje del servidor que indican un tipo de error específico.
 * Se compara en lowercase.
 */
const KEYWORD_MESSAGES: Array<{ keywords: string[]; message: string }> = [
  {
    keywords: ['duplicate', 'already exists', 'ya existe', 'duplicado', 'code already', 'código ya'],
    message: 'El código ya está registrado. Elige un código diferente.',
  },
  {
    keywords: ['not found', 'no encontrado', 'no existe'],
    message: 'El registro no fue encontrado.',
  },
  {
    keywords: ['unauthorized', 'unauthenticated', 'no autorizado', 'sesión'],
    message: 'Tu sesión ha expirado. Inicia sesión de nuevo.',
  },
  {
    keywords: ['forbidden', 'permission', 'permiso', 'acceso'],
    message: 'No tienes permisos para realizar esta acción.',
  },
  {
    keywords: ['validation', 'invalid', 'inválido', 'requerido', 'required'],
    message: 'Algunos datos no son válidos. Revisa el formulario.',
  },
];

// ── Función principal ──────────────────────────────────────────────────────

/**
 * Traduce un error de la API a un mensaje legible en español.
 * 
 * @param error - El error capturado (ApiClientError u otro).
 * @param fallback - Mensaje por defecto si no se encuentra traducción.
 */
export function translateApiError(
  error: ApiErrorInput,
  fallback = 'Ocurrió un error inesperado. Intenta de nuevo.'
): string {
  if (!(error instanceof ApiClientError)) {
    // Si no es un error de API, devolver mensaje genérico o del propio error
    if (error instanceof Error && error.message) {
      return fallback;
    }
    return fallback;
  }

  // 1. Buscar por código semántico del backend
  if (error.code) {
    const codeMsg = CODE_MESSAGES[error.code.toUpperCase()];
    if (codeMsg) return codeMsg;
  }

  // 2. Buscar por código HTTP
  const statusMsg = STATUS_MESSAGES[error.status];

  // 3. Analizar el mensaje del servidor por palabras clave
  const rawMessage = (error.message ?? '').toLowerCase();
  for (const { keywords, message } of KEYWORD_MESSAGES) {
    if (keywords.some((kw) => rawMessage.includes(kw))) {
      return message;
    }
  }

  // 4. Si encontramos mensaje por HTTP status, usarlo
  if (statusMsg) return statusMsg;

  // 5. Fallback
  return fallback;
}

/**
 * Traduce un error específicamente para el dominio de Líneas de Innovación.
 */
export function translateInnovationLineError(error: ApiErrorInput): string {
  if (error instanceof ApiClientError) {
    if (
      error.status === 409 ||
      error.code?.toUpperCase().includes('DUPLICATE') ||
      error.code?.toUpperCase().includes('EXISTS') ||
      error.code?.toUpperCase().includes('CONFLICT')
    ) {
      return 'El código de la línea ya existe. Usa un código único para cada línea.';
    }
    if (error.status === 400 || error.status === 422) {
      return 'Los datos ingresados no son válidos. Revisa el código, nombre y descripción.';
    }
  }
  return translateApiError(error, 'No se pudo crear la línea de innovación. Intenta de nuevo.');
}

/**
 * Traduce un error específicamente para el dominio de Roles institucionales.
 */
export function translateRoleError(error: ApiErrorInput, action: 'create' | 'update' = 'create'): string {
  if (error instanceof ApiClientError) {
    if (
      error.status === 409 ||
      error.code?.toUpperCase().includes('DUPLICATE') ||
      error.code?.toUpperCase().includes('EXISTS') ||
      error.code?.toUpperCase().includes('CONFLICT')
    ) {
      return 'El código del rol ya existe. Usa un código único.';
    }
    if (error.status === 400 || error.status === 422) {
      return 'Los datos ingresados no son válidos. Revisa el código, nombre y permisos.';
    }
    if (error.status === 403) {
      return 'No tienes permisos para gestionar roles institucionales.';
    }
    if (action === 'update') {
      return 'No se pudo actualizar el rol. Verifica los datos e intenta de nuevo.';
    }
  }
  return translateApiError(
    error,
    action === 'create'
      ? 'No se pudo crear el rol. Intenta de nuevo.'
      : 'No se pudo actualizar el rol. Intenta de nuevo.'
  );
}

/**
 * Traduce un error específicamente para la importación masiva de usuarios.
 */
export function translateUserImportError(error: ApiErrorInput, action: 'validate' | 'confirm' | 'template' = 'validate'): string {
  if (error instanceof ApiClientError) {
    if (error.code === 'USER_IMPORT_HAS_ERRORS') {
      return 'No puedes confirmar la importación porque el archivo tiene filas inválidas. Corrígelas y vuelve a validar.';
    }
    if (error.code === 'USER_IMPORT_NO_VALID_ROWS') {
      return 'El archivo no tiene filas válidas para importar.';
    }
    if (error.code === 'USER_IMPORT_TOO_MANY_ROWS') {
      return 'El archivo supera el máximo de filas permitidas por importación.';
    }
    if (error.status === 400 || error.status === 422) {
      return action === 'validate'
        ? 'El archivo no tiene el formato esperado. Descarga la plantilla e intenta de nuevo.'
        : 'No se pudo procesar la solicitud. Revisa el estado de la importación.';
    }
    if (error.status === 403) {
      return 'No tienes permisos para gestionar la importación masiva de usuarios.';
    }
    if (error.status === 413) {
      return 'El archivo excede el tamaño máximo permitido.';
    }
  }
  return translateApiError(
    error,
    action === 'validate'
      ? 'No se pudo validar el archivo. Intenta de nuevo.'
      : action === 'confirm'
        ? 'No se pudo confirmar la importación. Intenta de nuevo.'
        : 'No se pudo descargar la plantilla. Intenta de nuevo.'
  );
}

/**
 * Traduce un error específicamente para el dominio de Usuarios.
 */
export function translateUserError(error: ApiErrorInput, action: 'create' | 'update' | 'status' | 'role' = 'create'): string {
  if (error instanceof ApiClientError) {
    // Email duplicado
    if (
      error.status === 409 ||
      error.code?.toUpperCase().includes('DUPLICATE') ||
      error.code?.toUpperCase().includes('EXISTS')
    ) {
      if (action === 'create') return 'El correo institucional ya está registrado. Verifica los datos del usuario.';
      return 'Ya existe un usuario con esos datos. Verifica la información ingresada.';
    }
    // Rol no disponible
    if (error.code?.toUpperCase().includes('ROLE') || error.code?.toUpperCase().includes('PERMISSION')) {
      return 'No se pudo asignar el rol seleccionado. Verifica que el rol esté activo.';
    }
    if (error.status === 400 || error.status === 422) {
      return 'Algunos campos del usuario no son válidos. Revisa el formulario.';
    }
    if (error.status === 403) {
      return 'No tienes permisos para realizar esta acción sobre el usuario.';
    }
    if (action === 'status') {
      return 'No se pudo cambiar el estado del usuario. Intenta de nuevo.';
    }
    if (action === 'update') {
      return 'No se pudo actualizar el usuario. Verifica los datos e intenta de nuevo.';
    }
  }
  return translateApiError(
    error,
    action === 'create'
      ? 'No se pudo crear el usuario. Intenta de nuevo.'
      : 'No se pudo actualizar el usuario. Intenta de nuevo.'
  );
}

/**
 * Traduce un error específicamente para el dominio de Teams.
 */
export function translateTeamError(error: ApiErrorInput, action: 'create' | 'update' | 'delete' | 'project' = 'create'): string {
  if (error instanceof ApiClientError) {
    if (
      action === 'project' &&
      (
        error.code?.toUpperCase().includes('TEAM_PROJECT_ALREADY_LINKED') ||
        error.message.toLowerCase().includes('already linked')
      )
    ) {
      return 'Ese proyecto ya está asignado al team. La relación se mantuvo activa.';
    }
    if (
      error.status === 409 ||
      error.code?.toUpperCase().includes('DUPLICATE') ||
      error.code?.toUpperCase().includes('EXISTS')
    ) {
      return 'Ya existe un team con ese nombre en la sede seleccionada.';
    }
    if (error.status === 400 || error.status === 422) {
      return 'Los datos del team no son válidos. Revisa el formulario.';
    }
    if (error.status === 403) {
      return 'No tienes permisos para gestionar teams.';
    }
    if (action === 'delete') {
      return 'No se pudo eliminar el team. Es posible que tenga dependencias activas.';
    }
    if (action === 'project') {
      return 'No se pudo asignar el proyecto al team. Verifica que ambos estén activos.';
    }
    if (action === 'update') {
      return 'No se pudo actualizar el team. Verifica los datos e intenta de nuevo.';
    }
  }
  return translateApiError(
    error,
    action === 'create'
      ? 'No se pudo crear el team. Intenta de nuevo.'
      : 'No se pudo completar la operación en el team. Intenta de nuevo.'
  );
}

/**
 * Traduce un error específicamente para el dominio de Proyectos.
 */
export function translateProjectError(error: ApiErrorInput, action: 'create' | 'update' | 'delete' | 'status' = 'create'): string {
  if (error instanceof ApiClientError) {
    if (
      error.status === 409 ||
      error.code?.toUpperCase().includes('DUPLICATE') ||
      error.code?.toUpperCase().includes('EXISTS')
    ) {
      return 'Ya existe un proyecto con ese nombre en la línea seleccionada.';
    }
    if (error.status === 400 || error.status === 422) {
      if (action === 'create' || action === 'update') {
        return 'Los datos del proyecto no son válidos. Revisa el formulario (fechas, línea de innovación, sede).';
      }
      return 'El estado seleccionado no es válido para este proyecto.';
    }
    if (error.status === 403) {
      return 'No tienes permisos para gestionar proyectos.';
    }
    if (action === 'delete') {
      return 'No se pudo eliminar el proyecto. Es posible que tenga entregas o miembros activos.';
    }
    if (action === 'status') {
      return 'No se pudo cambiar el estado del proyecto. Intenta de nuevo.';
    }
    if (action === 'update') {
      return 'No se pudo actualizar el proyecto. Verifica los datos e intenta de nuevo.';
    }
  }
  return translateApiError(
    error,
    action === 'create'
      ? 'No se pudo registrar el proyecto. Intenta de nuevo.'
      : 'No se pudo completar la operación en el proyecto. Intenta de nuevo.'
  );
}

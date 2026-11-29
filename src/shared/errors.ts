// Error transversal de cliente HTTP. Vive en shared (capa hoja) para que tanto
// infraestructura (al lanzarlo) como presentación (al traducirlo) puedan usarlo
// sin acoplar capas.
export class ApiClientError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly path?: string;

  constructor(message: string, status: number, code?: string, path?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.path = path;
  }
}

// Barrel público de la capa de dominio: entidades y value objects (+ el envelope
// de paginación compartido). Los puertos (interfaces de repositorio) viven en
// `@application/ports` y los DTOs de comando/consulta en `@application/dtos`.
export type { PageResponse } from '../shared/pagination';
export type * from './entities';
export type * from './value-objects';

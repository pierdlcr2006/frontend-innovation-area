# Flujos de mentoría docente

## Proyectos, asignaciones y mensajes

- Mis proyectos asesorados consulta un listado paginado con búsqueda y estado. Las tarjetas muestran equipo, avance, fecha de entrega y último feedback, con estados vacíos explícitos y una acción de seguimiento alineada.
- El seguimiento abre una página propia con mentores, hitos y feedback. Los enlaces que apuntan a registros concretos conservan el contexto.
- Asignaciones permite buscar y filtrar invitaciones. El detalle presenta la portada, el resumen, las fechas y el estado. Las acciones disponibles dependen del estado de la invitación.
- Mensajes integra el selector de proyecto, su portada, el historial y el compositor en la página.

## Entregables y evaluación

- El listado muestra las revisiones y los estados por proyecto. Evaluar abre una vista con rúbrica, comentarios y acceso al archivo de la revisión actual.
- Los archivos DOCX se pueden previsualizar en el modal y descargar. El aviso de formato o lectura conserva el flujo de evaluación manual.
- Revisar con IA pide sugerencias al backend para cada criterio. La respuesta distingue evidencias y próximos pasos. Los límites de embeddings y generación se presentan según el código de error del servidor. La decisión de evaluación se registra mediante el formulario docente.

## Sesiones y actas

- Listado aplica búsqueda con debounce, estado y fechas mediante consultas al servidor. Agenda semanal ocupa el ancho disponible y Agendar sesión activa la elección de una fecha y hora de Lima.
- Cerrar con acta abre una página con asistentes, desarrollo, acuerdos, compromisos y una fecha opcional de seguimiento. Tras guardar o cancelar se vuelve a la vista de origen.
- Ver acta muestra una vista de documento para DOCX y PDF compatibles. Cuando falta el adjunto, el modal informa de ello y muestra el acta registrada en el formulario si existe. Los adjuntos se descargan mediante la API autenticada.
- Los consumos de servidor pasan por casos de uso, puertos y repositorios. El backend debe incluir la migración Flyway V50 y los contratos actualizados de mentoría docente.

## Verificación

- `pnpm run build` y `pnpm test`.
- `pnpm run test:e2e e2e/teacher.spec.ts` en escritorio y móvil. Incluye filtros, agenda semanal, validación del acta, payload de cierre y consulta posterior.
- Verificación local con API y almacenamiento reales de la descarga del acta, el DOCX dentro del modal y el aviso cuando falta el archivo.

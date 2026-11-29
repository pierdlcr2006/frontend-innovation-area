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

## Mi informe

- Las sesiones por semana y las horas por proyecto se calculan con las sesiones propias en el rango inclusivo UTC. Las sesiones canceladas se excluyen y el cálculo de horas suma la duración registrada de las sesiones cerradas.
- El avance de hitos muestra el estado actual de los proyectos asesorados. La línea de tiempo usa los próximos cinco hitos del dashboard y enlaza al seguimiento de cada hito. Ambas gráficas mantienen el contexto actual al cambiar el rango histórico.
- La descarga PDF y Excel utiliza el contrato autenticado del informe de carga e incluye los totales y las cuatro gráficas. En Excel, cada gráfica tiene su propia hoja con los datos en celdas.

## Proyectos referidos

- La bandeja filtra los referidos propios por título, convocatoria y estado. Consume todas las páginas de la consulta autenticada antes de aplicar esos filtros y muestra diez resultados por página.
- El detalle consulta el registro autorizado y muestra la observación, solución y nombres de documentos adjuntos.
- Referir proyecto usa las ediciones abiertas de Pitch Competition y el formulario compartido de postulación. El primer estudiante seleccionado será el postulante y el docente queda registrado como referente. El documento inicial debe ser PDF o DOCX de hasta 10 MB.
- En el detalle del referido se puede abrir una vista previa autenticada de adjuntos PDF o DOCX. El diagnóstico con IA se solicita por archivo y muestra un veredicto orientativo, su justificación y acciones sugeridas. El estado oficial de la postulación se sigue mostrando por separado.
- Los hallazgos de IA incluyen gravedad, evidencia textual y una corrección sugerida. El visor de DOCX resalta las coincidencias en la vista previa. En PDF, los colores y fragmentos se muestran en la lista de hallazgos. El adjunto original no se modifica.

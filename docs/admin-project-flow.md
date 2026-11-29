# Gestión de proyectos

- **Proyectos** registra y administra el expediente institucional. Desde el detalle se puede abrir Asignación de proyectos con una búsqueda por el nombre del proyecto.
- **Asignación de proyectos** vincula equipos con el mecanismo existente y permite invitar a un docente activo. El directorio usa los filtros `roleCode=TEACHER` y `status=ACTIVE` de `GET /v1/users`. La vista exige `PROJECT_MEMBER_MANAGE` para mostrar la acción. El envío usa `PUT /v1/projects/{id}/mentor` y el backend deja la invitación en `PENDING` hasta que el docente responde en Asignaciones.
- **Hojas de ruta** abre el proyecto seleccionado desde Asignación de proyectos. Los hitos se guardan en el proyecto y se consultan desde los seguimientos de docente y participante.
- **Documentos** abre el proyecto seleccionado desde Asignación de proyectos. Los seguimientos consultan sus documentos independientes mediante `GET /v1/projects/{id}/documents`. El backend aplica `PROJECT_READ` y la política de acceso al proyecto. Los archivos con `feedbackId` se consultan en el feedback correspondiente.

Desde el detalle de una postulación aceptada, **Convertir en proyecto** abre el formulario con los datos de la propuesta. Al confirmar, el backend registra el borrador y su vínculo con la postulación. **Ver proyecto vinculado** abre ese mismo expediente si se consulta más adelante.

Verificación con Playwright en escritorio y móvil usando respuestas simuladas del backend para el listado de docentes, el envío de la invitación, la navegación a Documentos y su consulta desde el seguimiento docente.

En **Documentos**, el visor permanece abierto al plegar la biblioteca derecha. La búsqueda y el archivo seleccionado se conservan al desplegarla. Los PDF, DOCX y las imágenes admiten vista previa. Para otros formatos se puede abrir o descargar el original.

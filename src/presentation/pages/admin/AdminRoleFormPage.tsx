import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, Plus } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminPermissionPicker } from '../../components/admin/AdminPermissionPicker';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Button } from '../../components/ui/Button';
import { CancelButton } from '../../components/ui/CancelButton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useAdminRoles } from '../../hooks/admin/useAdminRoles';
import { translateRoleError } from '@shared/errorMessages';

function optionalText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function AdminRoleFormPage() {
  const { roleCode } = useParams<{ roleCode: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(roleCode);
  const roles = useAdminRoles();

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [permissionCodes, setPermissionCodes] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingRole, setIsLoadingRole] = useState(isEdit);

  useEffect(() => {
    if (!roleCode) return;
    let cancelled = false;
    setIsLoadingRole(true);
    roles.selectRole(roleCode).then((detail) => {
      if (cancelled || !detail) return;
      setCode(detail.code);
      setName(detail.name);
      setDescription(detail.description ?? '');
      setPermissionCodes(detail.permissions.map((permission) => permission.code));
      setIsLoadingRole(false);
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleCode]);

  const roleBeingEdited = isEdit ? code.trim().toUpperCase() : '';
  const fixedPermissions = roleBeingEdited === 'ADMIN' || roleBeingEdited === 'GUEST';
  const editablePermissions = roleBeingEdited === 'INNOVATION_ADMIN'
    ? roles.permissions.filter(({ code }) => !code.startsWith('USER_') && !code.startsWith('ROLE_'))
    : roles.permissions;
  const permissionHelp = roleBeingEdited === 'ADMIN' ? 'Los permisos de Administrador están protegidos.'
    : roleBeingEdited === 'GUEST' ? 'Invitado solo tiene acceso al catálogo de convocatorias.' : undefined;

  const codeError = submitted && !isEdit && !code.trim() ? 'Ingresa un código.' : '';
  const nameError = submitted && !name.trim() ? 'Ingresa un nombre.' : '';
  const permissionsError = submitted && !fixedPermissions && permissionCodes.length === 0 ? 'Selecciona al menos un permiso.' : '';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setError(null);

    if (isEdit) {
      if (!name.trim() || (!fixedPermissions && permissionCodes.length === 0)) return;
      try {
        await roles.updateRole(roleCode!, { name: name.trim(), description: optionalText(description) });
        if (!fixedPermissions) {
          await roles.updateRolePermissions(roleCode!, permissionCodes);
        }
        navigate('/admin/roles', { state: { feedback: { type: 'success', message: 'Rol actualizado correctamente.' } } });
      } catch (err) {
        setError(translateRoleError(err, 'update'));
      }
      return;
    }

    if (!code.trim() || !name.trim() || permissionCodes.length === 0) return;
    try {
      await roles.createRole({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        description: optionalText(description),
        permissions: permissionCodes,
      });
      navigate('/admin/roles', { state: { feedback: { type: 'success', message: 'Rol creado correctamente.' } } });
    } catch (err) {
      setError(translateRoleError(err, 'create'));
    }
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Roles', href: '/admin/roles' },
        { label: isEdit ? 'Editar rol' : 'Crear rol', active: true },
      ]}
      className="pb-20"
    >
      {error && (
        <FeedbackAlert type="error" message={error} onDismiss={() => setError(null)} />
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-5)]">
        <Card className="space-y-[var(--space-4)]">
          <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
            {isEdit ? 'Editar rol' : 'Crear rol institucional'}
          </h2>

          <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 lg:grid-cols-3">
            <Input
              label="Código"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ej: PROJECT_REVIEWER"
              error={codeError}
              disabled={isEdit || isLoadingRole}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)] disabled:bg-[var(--surface-subtle)] disabled:text-[var(--text-muted)]"
            />
            <div className="sm:col-span-1 lg:col-span-2">
              <Input
                label="Nombre"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nombre visible del rol"
                error={nameError}
                disabled={isLoadingRole}
                labelClassName="font-semibold"
                className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
              />
            </div>
          </div>

          <Textarea
            label="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe el propósito funcional del rol"
            disabled={isLoadingRole}
            labelClassName="font-semibold"
            className="min-h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] py-[var(--space-3)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
          />
        </Card>

        <AdminPermissionPicker
          permissions={editablePermissions}
          selectedCodes={permissionCodes}
          isLoading={roles.isLoadingPermissions || isLoadingRole}
          disabled={roles.isMutating || fixedPermissions}
          error={roles.permissionsError ?? (permissionsError || permissionHelp)}
          onChange={setPermissionCodes}
        />

        <div className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:items-center sm:justify-end">
          <CancelButton
            onClick={() => navigate('/admin/roles')}
            disabled={roles.isMutating}
            className="h-10 px-5 text-xs font-bold shadow-[var(--shadow-card)]"
          />
          <Button
            type="submit"
            variant="navy"
            disabled={roles.isMutating || isLoadingRole}
            className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
          >
            {isEdit ? <Save size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
            {roles.isMutating ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear rol'}
          </Button>
        </div>
      </form>
    </PageWrapper>
  );
}

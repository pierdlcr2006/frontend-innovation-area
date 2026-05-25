import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import type { UserDetail } from '../../features/admin/types';

interface AdminUserRolesEditorProps {
  user: UserDetail;
  canAssignRole: boolean;
  isSaving: boolean;
  onAssignRole: (userId: string, roleCode: string) => Promise<unknown>;
  onRemoveRole: (userId: string, roleCode: string) => Promise<unknown>;
}

export function AdminUserRolesEditor({ user, canAssignRole, isSaving, onAssignRole, onRemoveRole }: AdminUserRolesEditorProps) {
  const [roleCode, setRoleCode] = useState('');

  const handleAssign = async () => {
    await onAssignRole(user.id, roleCode);
    setRoleCode('');
  };

  return (
    <div className="mt-[var(--space-5)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] p-[var(--space-4)]">
      <p className="text-[var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">Roles</p>
      <div className="mt-[var(--space-3)] flex flex-wrap gap-[var(--space-2)]">
        {user.roles.map((role) => (
          <Button
            key={role.code}
            type="button"
            variant="outlined"
            size="sm"
            disabled={!canAssignRole || isSaving}
            onClick={() => onRemoveRole(user.id, role.code)}
          >
            {role.code}<X size={14} aria-hidden="true" />
          </Button>
        ))}
      </div>
      <div className="mt-[var(--space-4)] flex flex-col gap-[var(--space-3)] sm:flex-row">
        <Input value={roleCode} onChange={(event) => setRoleCode(event.target.value.toUpperCase())} placeholder="ROLE_CODE" disabled={!canAssignRole} />
        <Button type="button" variant="navy" disabled={!canAssignRole || !roleCode || isSaving} onClick={handleAssign}>
          <Plus size={16} aria-hidden="true" /> Asignar
        </Button>
      </div>
    </div>
  );
}

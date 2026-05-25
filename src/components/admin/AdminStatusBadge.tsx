import { Badge } from '../ui/Badge';
import type { UserStatus, UserType } from '../../features/admin/types';

const statusVariant: Record<UserStatus, 'success' | 'warning' | 'danger' | 'neutral'> = {
  ACTIVE: 'success',
  INACTIVE: 'neutral',
  DISABLED: 'danger',
  PENDING: 'warning',
};

export function AdminStatusBadge({ status }: { status: UserStatus }) {
  return <Badge variant={statusVariant[status] ?? 'neutral'}>{status}</Badge>;
}

export function AdminUserTypeBadge({ userType }: { userType: UserType }) {
  return <Badge variant={userType === 'ADMIN' ? 'role' : 'neutral'}>{userType}</Badge>;
}

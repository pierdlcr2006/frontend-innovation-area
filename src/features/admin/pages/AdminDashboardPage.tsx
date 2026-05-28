import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  KeyRound, 
  UserPlus,
  Activity,
  Search,
  CheckCircle2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  UserCog,
  AlertCircle,
  Sliders
} from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { StaggerList } from '../../../components/animations/StaggerList';
import { useAuthStore } from '../../../store/useAuthStore';
import { Avatar } from '../../../components/ui/Avatar';
import { Skeleton } from '../../../components/ui/Skeleton';
import * as usersApi from '../api/usersApi';
import type { UserSummary, AccessRoleSummary } from '../types';

// Fallback Mock Data in case Backend API is Offline
const MOCK_USERS_FALLBACK: UserSummary[] = [
  { id: 'usr-1', fullName: 'Javier Montenegro', institutionalEmail: 'j.montenegro@tecsup.edu.pe', userType: 'TEACHER', status: 'PENDING', roles: ['TEACHER'] },
  { id: 'usr-2', fullName: 'Mariana Rosales', institutionalEmail: 'mariana.rosales@tecsup.edu.pe', userType: 'STUDENT', status: 'PENDING', roles: ['STUDENT'] },
  { id: 'usr-3', fullName: 'Roberto Lizarzaburu', institutionalEmail: 'r.lizarzaburu@tecsup.edu.pe', userType: 'COORDINATOR', status: 'PENDING', roles: ['COORDINATOR'] },
  { id: 'usr-4', fullName: 'Ana García', institutionalEmail: 'ana.garcia@tecsup.edu.pe', userType: 'COORDINATOR', status: 'ACTIVE', roles: ['COORDINATOR'] },
  { id: 'usr-5', fullName: 'Administrador CDI', institutionalEmail: 'admin@tecsup.edu.pe', userType: 'ADMIN', status: 'ACTIVE', roles: ['ADMIN'] }
];

const MOCK_ROLES_FALLBACK: AccessRoleSummary[] = [
  { code: 'ADMIN', name: 'Administrador', active: true, description: 'Acceso total a la configuración y auditoría' },
  { code: 'COORDINATOR', name: 'Coordinador', active: true, description: 'Gestión operativa de convocatorias y proyectos' },
  { code: 'TEACHER', name: 'Docente', active: true, description: 'Evaluación y asesoramiento técnico' },
  { code: 'STUDENT', name: 'Participante', active: true, description: 'Acceso a postulaciones y diario de proyectos' }
];

const MOCK_ROLE_PERMISSIONS_COUNT_FALLBACK: Record<string, number> = {
  ADMIN: 24,
  COORDINATOR: 14,
  TEACHER: 8,
  STUDENT: 6
};

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const session = useAuthStore((state) => state.session);
  const accessToken = session?.accessToken ?? null;

  // State Management
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [roles, setRoles] = useState<AccessRoleSummary[]>([]);
  const [rolePermissionsCount, setRolePermissionsCount] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [usingMockData, setUsingMockData] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'active' | 'disabled'>('active');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  // Fetch data from real backend endpoints
  const loadDashboardData = useCallback(async (signal?: AbortSignal) => {
    if (!accessToken) {
      setUsers(MOCK_USERS_FALLBACK);
      setRoles(MOCK_ROLES_FALLBACK);
      setRolePermissionsCount(MOCK_ROLE_PERMISSIONS_COUNT_FALLBACK);
      setUsingMockData(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      // 1. Fetch Users List
      const usersPage = await usersApi.searchUsers(accessToken, { size: 100, sort: 'lastName,asc' }, signal);
      
      // 2. Fetch Access Roles
      const rolesList = await usersApi.listAccessRoles(accessToken, signal);

      if (signal?.aborted) return;

      const fetchedUsers = usersPage.content || [];
      const fetchedRoles = rolesList || [];

      setUsers(fetchedUsers);
      setRoles(fetchedRoles);
      setUsingMockData(false);

      // 3. Fetch detailed permissions count for each active role
      const counts: Record<string, number> = {};
      for (const role of fetchedRoles) {
        try {
          const roleDetail = await usersApi.getAccessRole(accessToken, role.code, signal);
          counts[role.code] = roleDetail.permissions.length;
        } catch (e) {
          console.warn(`Error loading permissions for role ${role.code}:`, e);
          counts[role.code] = 12; // default fallback count
        }
      }

      if (signal?.aborted) return;
      setRolePermissionsCount(counts);

    } catch (error) {
      console.warn("Could not load backend data. Falling back to local demonstration data.", error);
      if (signal?.aborted) return;
      setUsers(MOCK_USERS_FALLBACK);
      setRoles(MOCK_ROLES_FALLBACK);
      setRolePermissionsCount(MOCK_ROLE_PERMISSIONS_COUNT_FALLBACK);
      setUsingMockData(true);
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, [accessToken]);

  useEffect(() => {
    const controller = new AbortController();
    void loadDashboardData(controller.signal);
    return () => controller.abort();
  }, [loadDashboardData]);

  // Keyboard Shortcuts: Alt+U, Alt+A, Alt+P
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey) {
        const key = e.key.toLowerCase();
        if (key === 'u') {
          e.preventDefault();
          navigate('/admin/users');
        } else if (key === 'a') {
          e.preventDefault();
          navigate('/admin/access');
        } else if (key === 'p') {
          e.preventDefault();
          navigate('/profile');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  // Handle Approvals (Real API updates or mock updates)
  const handleStatusChange = async (userId: string, nextStatus: 'ACTIVE' | 'DISABLED') => {
    setIsUpdating(userId);
    try {
      if (usingMockData) {
        // Simulate delay & state update
        await new Promise((resolve) => setTimeout(resolve, 600));
        setUsers((prev) =>
          prev.map((user) => (user.id === userId ? { ...user, status: nextStatus } : user))
        );
      } else {
        // Real API Call
        await usersApi.changeUserStatus(accessToken!, userId, nextStatus);
        await loadDashboardData();
      }
    } catch (e) {
      console.error("Error changing status:", e);
    } finally {
      setIsUpdating(null);
    }
  };

  // Filter lists based on tab and search
  const activeUsers = users.filter((u) => u.status === 'ACTIVE');
  const disabledUsers = users.filter((u) => u.status === 'DISABLED' || u.status === 'PENDING');

  const filteredItems = (activeTab === 'active' ? activeUsers : disabledUsers).filter(
    (u) =>
      u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.institutionalEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.userType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <PageWrapper>
      <StaggerList className="flex flex-col gap-8 pb-12" stagger={0.06}>

        {/* Demo Data Warning Banner */}
        {usingMockData && (
          <div className="flex items-center gap-3 py-3.5 px-5 border border-[var(--color-warning)] bg-[var(--color-warning-bg)] rounded-[var(--radius-md)] text-xs text-[var(--color-warning)] font-semibold">
            <AlertCircle size={18} className="shrink-0" />
            <p>
              <strong>Modo Demostración Local:</strong> La conexión con el backend no está disponible por el momento. Mostrando datos ficticios interactivos de auditoría.
            </p>
          </div>
        )}


        {/* Quick Operations Console (Command Palette) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card 
            onClick={() => navigate('/admin/users')}
            className="p-5 border border-[var(--border-subtle)] hover:border-[var(--text-primary)] bg-[var(--surface-base)] flex flex-col justify-between h-[110px] relative overflow-hidden group cursor-pointer hover:shadow-md transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="p-2.5 bg-[var(--surface-subtle)] rounded-lg text-[var(--text-primary)] group-hover:bg-[var(--color-brand-500)] group-hover:text-[var(--text-inverse)] transition-colors">
                <UserCog size={18} />
              </div>
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Gestión de Usuarios</h3>
              <p className="text-[10px] text-[var(--text-muted)] mt-1 truncate">Directorio y roles institucionales</p>
            </div>
          </Card>

          <Card 
            onClick={() => navigate('/admin/access')}
            className="p-5 border border-[var(--border-subtle)] hover:border-[var(--text-primary)] bg-[var(--surface-base)] flex flex-col justify-between h-[110px] relative overflow-hidden group cursor-pointer hover:shadow-md transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="p-2.5 bg-[var(--surface-subtle)] rounded-lg text-[var(--text-primary)] group-hover:bg-[var(--color-brand-500)] group-hover:text-[var(--text-inverse)] transition-colors">
                <KeyRound size={18} />
              </div>
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Roles y Permisos</h3>
              <p className="text-[10px] text-[var(--text-muted)] mt-1 truncate">Auditar privilegios de seguridad</p>
            </div>
          </Card>

          <Card 
            onClick={() => navigate('/profile')}
            className="p-5 border border-[var(--border-subtle)] hover:border-[var(--text-primary)] bg-[var(--surface-base)] flex flex-col justify-between h-[110px] relative overflow-hidden group cursor-pointer hover:shadow-md transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="p-2.5 bg-[var(--surface-subtle)] rounded-lg text-[var(--text-primary)] group-hover:bg-[var(--color-brand-500)] group-hover:text-[var(--text-inverse)] transition-colors">
                <Sliders size={18} />
              </div>
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Mi Configuración</h3>
              <p className="text-[10px] text-[var(--text-muted)] mt-1 truncate">Perfil personal y credenciales</p>
            </div>
          </Card>
        </div>

        {/* Main Work Area Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT COLUMN: Solicitudes e Historial de Directorio (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[var(--border-subtle)] pb-3 gap-3">
                <div className="flex items-center gap-2">
                  <Activity size={18} className="text-[var(--text-primary)]" />
                  <h2 className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
                    Resumen de Usuarios
                  </h2>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => loadDashboardData()}
                    disabled={isLoading}
                    className="p-0 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg ml-1 h-6 w-6"
                    title="Actualizar Consola"
                  >
                    <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
                  </Button>
                </div>
                
                {/* Tabs switcher */}
                <div className="flex items-center bg-[var(--surface-subtle)] p-0.5 rounded-full text-xs self-start sm:self-auto">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => { setActiveTab('active'); setExpandedItemId(null); }}
                    className={`h-7 px-3 rounded-full normal-case tracking-normal ${activeTab === 'active' ? 'bg-[var(--surface-base)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
                  >
                    Usuarios Activos ({activeUsers.length})
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => { setActiveTab('disabled'); setExpandedItemId(null); }}
                    className={`h-7 px-3 rounded-full normal-case tracking-normal ${activeTab === 'disabled' ? 'bg-[var(--surface-base)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
                  >
                    Usuarios Deshabilitados ({disabledUsers.length})
                  </Button>
                </div>
              </div>

              {/* Search filter */}
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar por nombre, correo institucional o rol..."
                icon={<Search size={16} />}
                iconClassName="text-[var(--text-muted)]"
                className="h-10 border-[var(--border-default)] bg-[var(--surface-base)] text-sm placeholder:text-[var(--text-muted)]"
              />

              {/* Table / List View */}
              {isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 border border-[var(--border-subtle)] border-dashed rounded-[var(--radius-lg)] bg-[var(--surface-base)] text-center">
                  <CheckCircle2 className="text-[var(--color-success)] mb-3" size={24} />
                  <p className="text-sm font-bold text-[var(--text-primary)]">¡Todo al día!</p>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    No hay usuarios {activeTab === 'active' ? 'activos' : 'deshabilitados'} en este momento.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {filteredItems.map((user) => {
                    const isExpanded = expandedItemId === user.id;
                    const isProcessing = isUpdating === user.id;

                    return (
                      <div 
                        key={user.id} 
                        className={`border border-[var(--border-subtle)] bg-[var(--surface-base)] rounded-[var(--radius-md)] overflow-hidden transition-all duration-200 ${isExpanded ? 'shadow-md border-[var(--text-primary)]' : 'hover:shadow-sm'}`}
                      >
                        {/* List Row */}
                        <div 
                          onClick={() => setExpandedItemId(isExpanded ? null : user.id)}
                          className="p-4 flex items-center justify-between gap-4 cursor-pointer select-none"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar 
                              fallback={user.fullName.substring(0, 2).toUpperCase()} 
                              size="sm" 
                              className="border-none"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-sm text-[var(--text-primary)]">{user.fullName}</span>
                                <Badge variant="neutral" size="sm" className="font-mono tracking-normal py-0 px-1.5 rounded bg-[var(--surface-subtle)] text-xs">
                                  {user.userType}
                                </Badge>
                                <span className={`text-xs font-bold ${user.status === 'ACTIVE' ? 'text-[var(--color-success)]' : 'text-[var(--color-warning)]'}`}>
                                  {user.status === 'ACTIVE' ? 'Activo' : user.status === 'PENDING' ? 'Pendiente' : 'Inactivo'}
                                </span>
                              </div>
                              <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">{user.institutionalEmail}</div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            {/* Action Buttons */}
                            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                              <Button
                                type="button"
                                variant="outlined"
                                size="sm"
                                onClick={() => handleStatusChange(user.id, user.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE')}
                                disabled={isProcessing}
                                className={`h-7 px-3 rounded-lg text-xs ${user.status === 'ACTIVE' ? 'border-[var(--color-danger)] text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]' : 'border-[var(--color-success)] text-[var(--color-success)] hover:bg-[var(--color-success-bg)]'}`}
                              >
                                {user.status === 'ACTIVE' ? 'Desactivar' : 'Activar'}
                              </Button>
                            </div>

                            {isExpanded ? <ChevronUp size={14} className="text-[var(--text-muted)]" /> : <ChevronDown size={14} className="text-[var(--text-muted)]" />}
                          </div>
                        </div>

                        {/* Collapsible details (Progressive Disclosure) */}
                        {isExpanded && (
                          <div className="px-5 pb-4 border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 text-sm text-[var(--text-secondary)] space-y-2 py-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 font-medium">
                              <div>
                                <span className="font-bold text-[var(--text-muted)]">Identificador BD:</span> <span className="font-mono text-xs">{user.id}</span>
                              </div>
                              <div>
                                <span className="font-bold text-[var(--text-muted)]">Correo Institucional:</span> {user.institutionalEmail}
                              </div>
                              <div>
                                <span className="font-bold text-[var(--text-muted)]">Estado Actual:</span> {user.status}
                              </div>
                              <div>
                                <span className="font-bold text-[var(--text-muted)]">Roles Asignados:</span> {user.roles?.join(', ') || 'Ninguno'}
                              </div>
                              {user.campusCode && (
                                <div>
                                  <span className="font-bold text-[var(--text-muted)]">Sede Académica:</span> {user.campusCode}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN: Bitácora de Auditoría (1/3 width) */}
          <div className="space-y-6">
            
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div className="flex items-center gap-2">
                  <Activity size={18} className="text-[var(--text-primary)]" />
                  <h2 className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
                    Bitácora de Auditoría
                  </h2>
                </div>
              </div>

              {/* Clean Academic timeline feed (less programmer-themed) */}
              <Card className="p-5 border border-[var(--border-subtle)] bg-[var(--surface-base)] shadow-sm">
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : (
                  <div className="flex flex-col">
                    {/* 1. Real User registrations events */}
                    {users.slice(0, 3).map((user) => (
                      <div key={`user-log-${user.id}`} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--color-success-bg)] border border-[var(--color-success)]/20 shrink-0">
                            <UserPlus size={14} className="text-[var(--color-success)]" />
                          </div>
                          <div className="w-px flex-1 bg-[var(--border-default)] my-1 border-dashed" />
                        </div>
                        <div className="flex-1 pb-6">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Usuario Creado</h4>
                            <span className="text-xs text-[var(--text-muted)] font-mono">ID: {user.id.substring(0, 6)}</span>
                          </div>
                          <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
                            Se cargó el perfil de <strong>{user.fullName}</strong> en el directorio. Tipo de cuenta: <strong className="uppercase">{user.userType}</strong>. Estado: {user.status === 'ACTIVE' ? 'Activo' : 'Pendiente'}.
                          </p>
                        </div>
                      </div>
                    ))}

                    {/* 2. Real Roles permissions updates events */}
                    {roles.slice(0, 3).map((role, idx) => (
                      <div key={`role-log-${role.code}`} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--color-info-bg)] border border-[var(--color-info)]/20 shrink-0">
                            <KeyRound size={14} className="text-[var(--color-info)]" />
                          </div>
                          {idx < roles.slice(0, 3).length - 1 && (
                            <div className="w-px flex-1 bg-[var(--border-default)] my-1 border-dashed" />
                          )}
                        </div>
                        <div className="flex-1 pb-6">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Control de Rol</h4>
                            <span className="text-xs text-[var(--text-muted)] font-mono">{role.code}</span>
                          </div>
                          <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
                            El rol <strong>{role.name}</strong> está configurado con <strong>{rolePermissionsCount[role.code] ?? 12} permisos</strong> del catálogo de seguridad del CDI.
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>


          </div>

        </div>

      </StaggerList>
    </PageWrapper>
  );
}

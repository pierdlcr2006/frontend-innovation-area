import React from 'react';
import { 
  Users, 
  MapPin, 
  Activity, 
  Plus, 
  TrendingUp, 
  Trash2
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import type { 
  AdminProjectDetail, 
  ProjectKpi 
} from '../../features/admin/types';

interface ProjectFichaTabProps {
  project: AdminProjectDetail;
  kpis: ProjectKpi[];
  mentorPending: boolean;
  memberPending: boolean;
  kpiPending: boolean;
  memberName: string;
  setMemberName: (val: string) => void;
  memberEmail: string;
  setMemberEmail: (val: string) => void;
  memberRole: string;
  setMemberRole: (val: string) => void;
  kpiName: string;
  setKpiName: (val: string) => void;
  kpiTarget: string;
  setKpiTarget: (val: string) => void;
  kpiCurrent: string;
  setKpiCurrent: (val: string) => void;
  handleAssignMentor: (mentorUserId: string) => Promise<void>;
  handleRemoveMember: (userId: string) => Promise<void>;
  handleAddMember: (e: React.FormEvent) => Promise<void>;
  handleAddKpi: (e: React.FormEvent) => Promise<void>;
}

export function ProjectFichaTab({
  project,
  kpis,
  mentorPending,
  memberPending,
  kpiPending,
  memberName,
  setMemberName,
  memberEmail,
  setMemberEmail,
  memberRole,
  setMemberRole,
  kpiName,
  setKpiName,
  kpiTarget,
  setKpiTarget,
  kpiCurrent,
  setKpiCurrent,
  handleAssignMentor,
  handleRemoveMember,
  handleAddMember,
  handleAddKpi
}: ProjectFichaTabProps) {
  const currentMentor = project.members.find(m => m.role === 'Asesor' || m.role === 'Mentor');
  const creatorMember = project.members.find(m => m.userId === project.createdBy);
  const creatorName = creatorMember 
    ? creatorMember.fullName 
    : (project.createdBy 
      ? (project.createdBy.length > 15 
        ? project.createdBy.slice(0, 8) + '...' + project.createdBy.slice(-4) 
        : project.createdBy) 
      : 'Sistema');

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-3 duration-300">
      {/* Row 1: General Info Card */}
      <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-6 space-y-5">
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2.5 flex items-center gap-1.5">
          <Activity size={14} /> Información General
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 text-xs">
          <div>
            <p className="font-bold text-[var(--text-muted)] uppercase tracking-wider text-[10px]">Sede Académica</p>
            <p className="text-[var(--text-secondary)] font-medium mt-1.5 flex items-center gap-1">
              <MapPin size={12} /> {project.campusCode || 'LIMA'}
            </p>
          </div>
          <div>
            <p className="font-bold text-[var(--text-muted)] uppercase tracking-wider text-[10px]">Creado por</p>
            <p className="text-[var(--text-secondary)] font-medium mt-1.5 font-mono text-[10px] bg-[var(--surface-base)] border border-[var(--border-default)] px-1.5 py-0.5 rounded w-fit truncate max-w-full" title={project.createdBy || 'Sistema'}>
              {creatorName}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="font-bold text-[var(--text-muted)] uppercase tracking-wider text-[10px]">Carrera</p>
            <p className="text-[var(--text-secondary)] font-medium mt-1.5">{project.careerCode || 'No asignada'}</p>
          </div>
          
          <div className="sm:col-span-2 pt-4 border-t border-[var(--border-subtle)] sm:border-t-0 md:pt-0">
            <p className="font-bold text-[var(--text-muted)] uppercase tracking-wider text-[10px] mb-1.5">Asesor / Mentor Asignado</p>
            <select
              value={currentMentor?.userId || 'none'}
              onChange={(e) => handleAssignMentor(e.target.value)}
              disabled={mentorPending}
              className="h-9 w-full px-3 text-xs font-semibold rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)] focus:outline-none focus:border-[var(--border-accent)] cursor-pointer disabled:opacity-50"
            >
              <option value="none">Sin asesor asignado</option>
              <option value="mentor-1">Dr. José Ramírez</option>
              <option value="mentor-2">Ing. Ana María Rojas</option>
            </select>
          </div>

          <div className="col-span-full pt-4 border-t border-[var(--border-subtle)]">
            <p className="font-bold text-[var(--text-muted)] uppercase tracking-wider text-[10px]">Resumen Ejecutivo</p>
            <p className="text-[var(--text-secondary)] font-medium mt-2 leading-relaxed bg-[var(--surface-base)] border border-[var(--border-subtle)] rounded-[var(--radius-md)] p-4 select-text">
              {project.description || 'Sin resumen ejecutivo registrado.'}
            </p>
          </div>
        </div>
      </div>

      {/* Row 2: Members Card */}
      <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-6 space-y-5">
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2.5 flex items-center gap-1.5">
          <Users size={14} /> Integrantes del Equipo
        </h3>
        <div className="divide-y divide-[var(--border-subtle)] max-h-[300px] overflow-y-auto pr-1">
          {project.members && project.members.length > 0 ? (
            project.members.map((member) => (
              <div key={member.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0">
                <div>
                  <p className="text-xs font-black text-[var(--text-primary)]">{member.fullName}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">{member.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={member.active ? 'success' : 'neutral'} className="text-[9px] font-bold">
                    {member.role}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(member.userId || member.id)}
                    disabled={memberPending}
                    className="p-1.5 text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)] rounded transition-all disabled:opacity-50"
                    title="Remover integrante"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-[var(--text-muted)] italic py-2">Sin integrantes registrados.</p>
          )}
        </div>

        {/* Form to Add Member */}
        <form onSubmit={handleAddMember} className="mt-6 pt-6 border-t border-[var(--border-subtle)] space-y-4">
          <h4 className="text-[10px] font-black uppercase tracking-wider text-[var(--text-primary)]">Añadir Integrante</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">Nombre Completo</label>
              <Input
                placeholder="Ej: Juan Pérez"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                className="text-xs h-9 border-[var(--border-default)] bg-[var(--surface-base)]"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">Correo Electrónico</label>
              <Input
                type="email"
                placeholder="ejemplo@tecsup.edu.pe"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                className="text-xs h-9 border-[var(--border-default)] bg-[var(--surface-base)]"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">Rol en el Proyecto</label>
              <select
                value={memberRole}
                onChange={(e) => setMemberRole(e.target.value)}
                className="h-9 w-full px-2 text-xs font-semibold rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-accent)] cursor-pointer"
              >
                <option value="Integrante">Integrante</option>
                <option value="Co-líder">Co-líder</option>
                <option value="Líder de Proyecto">Líder de Proyecto</option>
              </select>
            </div>
            <Button type="submit" variant="navy" size="sm" className="h-9 text-xs w-full" disabled={memberPending}>
              Añadir Miembro
            </Button>
          </div>
        </form>
      </div>

      {/* KPIs Management Card */}
      <div className="bg-[var(--surface-subtle)]/40 border border-[var(--border-subtle)] rounded-[var(--radius-lg)] p-5 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2 flex items-center gap-1.5">
          <TrendingUp size={14} /> Indicadores Clave de Rendimiento (KPIs)
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* KPI List */}
          <div className="space-y-3">
            {kpis && kpis.length > 0 ? (
              kpis.map((kpi) => {
                const percent = Math.min(Math.round((kpi.currentValue / kpi.targetValue) * 100), 100);
                return (
                  <div key={kpi.id} className="bg-[var(--surface-base)] border border-[var(--border-default)] rounded-[var(--radius-md)] p-3 space-y-2">
                    <div className="flex justify-between items-start text-xs">
                      <p className="font-black text-[var(--text-primary)]">{kpi.name}</p>
                      <span className="font-mono font-bold text-[var(--color-brand-700)] bg-[var(--color-brand-100)] px-1.5 py-0.5 rounded text-[10px]">
                        {kpi.currentValue} / {kpi.targetValue}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 w-full bg-[var(--surface-subtle)] rounded-full overflow-hidden">
                        <div className="h-full bg-[var(--color-brand-500)] rounded-full transition-all duration-300" style={{ width: `${percent}%` }} />
                      </div>
                      <div className="flex justify-between text-[9px] text-[var(--text-muted)]">
                        <span>Progreso: {percent}%</span>
                        <span>Registrado por {kpi.recordedByName}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-[var(--text-muted)] italic py-2">Sin métricas KPI asignadas.</p>
            )}
          </div>

          {/* Record KPI Form */}
          <form onSubmit={handleAddKpi} className="bg-[var(--surface-base)] border border-[var(--border-default)] rounded-[var(--radius-md)] p-4 space-y-3">
            <h4 className="text-[11px] font-black uppercase tracking-wider text-[var(--text-primary)] mb-1">Registrar nueva métrica</h4>
            <Input
              placeholder="Nombre del indicador (ej: Ahorro de agua)"
              value={kpiName}
              onChange={(e) => setKpiName(e.target.value)}
              className="text-xs h-9 border-[var(--border-default)]"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                step="any"
                placeholder="Meta (Valor target)"
                value={kpiTarget}
                onChange={(e) => setKpiTarget(e.target.value)}
                className="text-xs h-9 border-[var(--border-default)]"
                required
              />
              <Input
                type="number"
                step="any"
                placeholder="Valor actual"
                value={kpiCurrent}
                onChange={(e) => setKpiCurrent(e.target.value)}
                className="text-xs h-9 border-[var(--border-default)]"
                required
              />
            </div>
            <Button type="submit" variant="navy" size="sm" disabled={kpiPending} className="w-full text-xs gap-1.5 mt-1">
              <Plus size={14} /> Registrar Indicador
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

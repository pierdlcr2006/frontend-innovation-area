import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Minus, Plus } from 'lucide-react';
import type { AdminProjectStage } from '@domain';
import { Button } from '@presentation/components/ui/Button';
import { Card } from '@presentation/components/ui/Card';
import { buildRoadmapCalendar, formatRoadmapDay, formatRoadmapMonth, todayInLima } from './roadmap-calendar';
import './admin-roadmap.css';

type Props = {
  stages: AdminProjectStage[];
  projectStartDate?: string | null;
  projectEndDate?: string | null;
  cover: string;
  onOpenFollowUp: (stageId: string) => void;
};

const weekWidths = [52, 148, 200, 264];

export function AdminGanttChart({ stages, projectStartDate, projectEndDate, cover, onOpenFollowUp }: Props) {
  const today = todayInLima();
  const { entries, first, last, weeks } = useMemo(
    () => buildRoadmapCalendar(stages, projectStartDate, projectEndDate, today),
    [stages, projectStartDate, projectEndDate, today],
  );
  const [selectedId, setSelectedId] = useState<string>();
  const [zoom, setZoom] = useState(0);
  const [position, setPosition] = useState({ offset: 0, visible: 1 });
  const viewport = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const length = last - first + 1;
  const percent = (day: number) => (day - first) / length * 100;
  const chosen = entries.find(({ stage }) => stage.id === selectedId)
    ?? entries.find(({ daysLate }) => daysLate > 0)
    ?? entries.find(({ stage }) => !stage.completed)
    ?? entries[0];
  const completed = entries.filter(({ stage }) => stage.completed).length;
  const progress = Math.round(completed / (entries.length || 1) * 100);
  const months: { label: string; start: number; size: number }[] = [];
  for (let day = first; day <= last; day++) {
    const label = formatRoadmapMonth(day);
    const previous = months.at(-1);
    if (previous?.label === label) previous.size++;
    else months.push({ label, start: day, size: 1 });
  }

  function updatePosition() {
    const el = viewport.current;
    if (!el) return;
    setPosition({ offset: el.scrollLeft / (el.scrollWidth || 1), visible: el.clientWidth / (el.scrollWidth || 1) });
  }

  useEffect(() => {
    const el = viewport.current;
    const content = plot.current;
    if (!el || !content) return;
    const observer = new ResizeObserver(updatePosition);
    observer.observe(el);
    observer.observe(content);
    updatePosition();
    return () => observer.disconnect();
  }, []);

  const scroll = (direction: number) => {
    const el = viewport.current;
    if (el) el.scrollBy({ left: direction * el.scrollWidth / weeks });
  };

  function goToMonth(day: number) {
    const el = viewport.current;
    if (el) el.scrollLeft = percent(day) / 100 * el.scrollWidth;
  }

  return (
    <>
      <Card className="roadmap-overview grid items-center gap-3 border border-[var(--border-default)] p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
        <div className="text-sm">
          <strong className="block">Vista general</strong>
          <span className="text-[var(--text-secondary)]">{formatRoadmapDay(first)} – {formatRoadmapDay(last, true)}</span>
        </div>
        <div className="roadmap-mini relative min-w-0">
          {entries.map(({ stage, start, end, daysLate }, index) => start !== null && end !== null && end >= start && (
            <span key={stage.id} data-status={stage.completed ? 'done' : daysLate ? 'late' : 'planned'}
              style={{ left: `${percent(start)}%`, width: `${(end - start + 1) / length * 100}%`, top: `${5 + index % 3 * 9}px` }} />
          ))}
          <div className="roadmap-mini-window" style={{ left: `${position.offset * 100}%`, width: `${position.visible * 100}%` }} />
          <input type="range" min={0} max={1000} aria-label="Mover ventana del cronograma"
            disabled={position.visible >= 0.999}
            value={Math.round(position.offset / Math.max(0.0001, 1 - position.visible) * 1000)}
            onChange={(event) => {
              const el = viewport.current;
              if (el) el.scrollLeft = Number(event.target.value) / 1000 * (el.scrollWidth - el.clientWidth);
            }} />
        </div>
        <div className="flex flex-wrap justify-end gap-1">
          <Button type="button" size="sm" variant="ghost" aria-label="Semana anterior" className="px-2" onClick={() => scroll(-1)} disabled={position.offset === 0}><ChevronLeft size={17} /></Button>
          <Button type="button" size="sm" variant="ghost" aria-label="Semana siguiente" className="px-2" onClick={() => scroll(1)} disabled={position.offset + position.visible >= 0.999}><ChevronRight size={17} /></Button>
          <Button type="button" size="sm" variant="navy" aria-label="Alejar cronograma" className="px-2" disabled={zoom === 0} onClick={() => setZoom(zoom - 1)}><Minus size={16} /></Button>
          <Button type="button" size="sm" variant="navy" aria-label="Acercar cronograma" className="px-2" disabled={zoom === weekWidths.length - 1} onClick={() => setZoom(zoom + 1)}><Plus size={16} /></Button>
        </div>
        <div role="group" aria-label="Meses del cronograma" className="flex flex-wrap gap-1.5 sm:col-span-3">
          {months.map(({ label, start }) => (
            <Button key={start} type="button" size="sm" variant="ghost"
              className="h-8 border border-[var(--border-default)] px-3 text-xs capitalize tracking-normal"
              onClick={() => goToMonth(start)}>
              {label}
            </Button>
          ))}
        </div>
      </Card>

      <Card data-tour="admin.roadmap.gantt-chart" className="min-w-0 overflow-hidden border border-[var(--border-default)] p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <CalendarDays size={19} aria-hidden="true" />
            <h2 className="font-bold">Cronograma del proyecto</h2>
            <span className="text-sm text-[var(--text-secondary)]">{weeks} {weeks === 1 ? 'semana' : 'semanas'}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>Avance por hitos <strong>{progress}%</strong> · {completed} de {entries.length}</span>
            <progress className="roadmap-progress w-24" max="100" value={progress} aria-label="Avance por hitos" />
          </div>
        </div>

        <div ref={viewport} onScroll={updatePosition} tabIndex={0} role="region" aria-label="Cronograma desplazable" className="overflow-x-auto">
          <div ref={plot} className="roadmap-plot" style={{ minWidth: zoom === 0 ? weeks * weekWidths[zoom] : `max(${weeks * weekWidths[zoom]}px, ${100 + zoom * 35}%)` }}>
            <div className="roadmap-months flex">
              {months.map(({ label, size }) => <div key={label} style={{ flex: size }} className="min-w-0 truncate text-center capitalize" title={label}>{size >= 7 ? label : label.slice(0, 3)}</div>)}
            </div>
            <div className="flex">
              {Array.from({ length: weeks }, (_, i) => {
                const day = first + i * 7;
                return <div className="roadmap-week min-w-0 flex-1 truncate px-1 text-center" title={`${formatRoadmapDay(day)} – ${formatRoadmapDay(day + 6)}`} key={day}><strong>Sem. {i + 1}</strong><br />{formatRoadmapDay(day)} – {formatRoadmapDay(day + 6)}</div>;
              })}
            </div>

            <div className="roadmap-lanes relative" style={{ backgroundSize: `${200 / weeks}% 100%` }}>
              {today >= first && today <= last && (
                <span className="roadmap-today" style={{ left: `${percent(today + 0.5)}%` }}><span>Hoy · {formatRoadmapDay(today)}</span></span>
              )}
              {entries.map(({ stage, start, end, daysLate }) => {
                const dated = start !== null && end !== null && end >= start;
                const selected = chosen?.stage.id === stage.id;
                return (
                  <div className="roadmap-lane relative" key={stage.id}>
                    <Button
                      type="button" variant="navy" size="sm" aria-pressed={selected} title={stage.name}
                      aria-label={`${stage.name}, ${stage.completed ? 'Completado' : daysLate ? 'Vencido' : 'Pendiente'}`}
                      className="roadmap-band normal-case tracking-normal"
                      data-status={stage.completed ? 'done' : daysLate ? 'late' : 'planned'}
                      data-dated={dated}
                      style={dated ? { left: `${percent(start)}%`, width: `calc(${(end - start + 1) / length * 100}% - 4px)` } : undefined}
                      onClick={() => setSelectedId(stage.id)}
                    >
                      {stage.completed ? <Check size={15} aria-hidden="true" /> : <Clock size={15} aria-hidden="true" />}
                      <span className="min-w-0 flex-1 truncate text-left">{stage.name}</span>
                      {dated && end - start >= 10 && <span className="shrink-0 opacity-90">{end - start + 1} días</span>}
                    </Button>
                  </div>
                );
              })}
              {!entries.length && <p className="p-5">Este proyecto todavía no tiene hitos.</p>}
            </div>
          </div>
        </div>
        <div className="roadmap-legend flex flex-wrap gap-x-5 gap-y-2 px-4 py-3 text-xs">
          <span data-status="done">Completado</span>
          <span data-status="planned">Pendiente</span>
          <span data-status="late">Vencido</span>
        </div>
      </Card>

      {chosen && (
        <Card className="flex flex-wrap items-center gap-4 border border-[var(--border-default)] p-4" aria-live="polite">
          <img src={cover} alt="" data-testid="roadmap-milestone-photo" width={176} height={108}
            className="h-36 w-full rounded-[var(--radius-md)] object-cover sm:h-28 sm:w-44" />
          <div className="min-w-0 flex-1 basis-56">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">Hito seleccionado</p>
            <h3 className="break-words text-lg font-bold">{chosen.stage.name}</h3>
            <p className="text-sm">
              {chosen.stage.completed ? 'Completado' : chosen.daysLate ? `Vencido · ${chosen.daysLate} ${chosen.daysLate === 1 ? 'día' : 'días'}` : 'Pendiente'}
              {chosen.start !== null && ` · Inicio ${formatRoadmapDay(chosen.start, true)}`}
              {chosen.end !== null && ` · Fecha límite ${formatRoadmapDay(chosen.end, true)}`}
              {chosen.start !== null && chosen.end !== null && chosen.end >= chosen.start && ` · ${chosen.end - chosen.start + 1} días programados`}
            </p>
            {chosen.stage.description && <p className="mt-1 break-words text-sm text-[var(--text-secondary)]">{chosen.stage.description}</p>}
          </div>
          <Button type="button" variant="navy" className="mentor-raised-action mentor-raised-action--navy normal-case tracking-normal"
            onClick={() => onOpenFollowUp(chosen.stage.id)}>Ver seguimiento</Button>
        </Card>
      )}
    </>
  );
}

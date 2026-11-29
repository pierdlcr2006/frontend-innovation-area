import { useEffect, useState } from 'react';
import type { MentorDashboardMilestone, MentorProjectOverview, MentorSessionRow } from '@domain';
import { container } from '@infrastructure/di/container';

const dayMs = 86_400_000;
const weekMs = 7 * dayMs;

function monday(instant: number) {
  const day = Math.floor(instant / dayMs);
  return (day - ((day + 3) % 7 + 7) % 7) * dayMs;
}

const weekLabel = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: '2-digit', timeZone: 'UTC' });

function summarizeSessions(rows: MentorSessionRow[], from: string, to: string) {
  const weeks = new Map<number, { done: number; scheduled: number }>();
  const projects = new Map<string, { name: string; minutes: number }>();
  for (const { session, projectName } of rows) {
    if (session.status !== 'DONE' && session.status !== 'SCHEDULED') continue;
    const date = Date.parse(session.startsAt);
    if (!Number.isFinite(date)) continue;
    const start = monday(date);
    const week = weeks.get(start) ?? { done: 0, scheduled: 0 };
    if (session.status === 'DONE') {
      week.done += 1;
      const item = projects.get(session.projectId) ?? { name: projectName, minutes: 0 };
      item.minutes += session.durationMinutes;
      projects.set(session.projectId, item);
    } else {
      week.scheduled += 1;
    }
    weeks.set(start, week);
  }
  if (weeks.size === 0) return { weeks: [], hours: [] };
  const observed = [...weeks.keys()].sort((a, b) => a - b);
  const first = from ? monday(Date.parse(from)) : observed[0];
  const last = to ? monday(Date.parse(to)) : observed[observed.length - 1];
  // Evita crear miles de columnas vacías si se elige un período excepcionalmente largo.
  const starts = (last - first) / weekMs <= 104
    ? Array.from({ length: (last - first) / weekMs + 1 }, (_, index) => first + index * weekMs)
    : observed;
  return {
    weeks: starts.map((start) => ({ start, label: weekLabel.format(start), ...(weeks.get(start) ?? { done: 0, scheduled: 0 }) })),
    hours: [...projects.entries()].map(([id, item]) => ({ id, ...item })).sort((a, b) => b.minutes - a.minutes),
  };
}

export function useMentorReportCharts(from: string, to: string, enabled: boolean) {
  const key = `${from}|${to}`;
  const [activities, setActivities] = useState<{ key: string; data?: ReturnType<typeof summarizeSessions>; error?: true }>();
  const [projects, setProjects] = useState<{ data?: MentorProjectOverview[]; error?: true }>();
  const [upcoming, setUpcoming] = useState<{ data?: MentorDashboardMilestone[]; error?: true }>();

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const { signal } = controller;
    const collect = async () => {
      const range = {
        from: from ? new Date(from).toISOString() : undefined,
        to: to ? new Date(Date.parse(to) + dayMs).toISOString() : undefined,
      };
      const rows: MentorSessionRow[] = [];
      for (let page = 0; !signal.aborted; page += 1) {
        const batch = await container.mentors.listMySessionsPage.execute({ ...range, page, size: 50 }, signal);
        rows.push(...batch.content);
        if (batch.last || batch.content.length === 0) break;
      }
      return summarizeSessions(rows, from, to);
    };
    void collect().then((data) => { if (!signal.aborted) setActivities({ key, data }); })
      .catch(() => { if (!signal.aborted) setActivities({ key, error: true }); });
    return () => controller.abort();
  }, [enabled, from, key, to]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void container.mentors.listProjects.execute(signal)
      .then((data) => { if (!signal.aborted) setProjects({ data }); })
      .catch(() => { if (!signal.aborted) setProjects({ error: true }); });
    void container.mentors.dashboard.execute(signal)
      .then((dashboard) => { if (!signal.aborted) setUpcoming({ data: dashboard.work.upcomingMilestones }); })
      .catch(() => { if (!signal.aborted) setUpcoming({ error: true }); });
    return () => controller.abort();
  }, []);

  return { activities: enabled && activities?.key === key ? activities : undefined, projects, upcoming };
}

import { z } from 'zod';

const project = z.object({ id: z.uuid(), projectId: z.uuid(), projectName: z.string().min(1) });
const milestone = project.extend({ stageName: z.string().min(1), dueDate: z.iso.date() });

export const mentorDashboardWorkResponse = z.object({
  nextSession: project.extend({ startsAt: z.iso.datetime({ offset: true }), modality: z.string() }).nullish(),
  pendingEvaluation: project.extend({
    stageName: z.string().min(1),
    submittedAt: z.iso.datetime({ offset: true }).nullish().transform((value) => value ?? null),
  }).nullish(),
  pendingInvitation: z.object({ id: z.uuid(), projectName: z.string().min(1) }).nullish(),
  overdueMilestone: milestone.nullish(),
  upcomingMilestones: z.array(milestone).max(5),
}).transform((work) => ({
  nextSession: work.nextSession ?? null,
  pendingEvaluation: work.pendingEvaluation ?? null,
  pendingInvitation: work.pendingInvitation ?? null,
  overdueMilestone: work.overdueMilestone ?? null,
  upcomingMilestones: work.upcomingMilestones,
}));

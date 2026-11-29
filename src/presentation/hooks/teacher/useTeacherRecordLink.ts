import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { z } from 'zod';

const uuid = z.uuid();

export function parseTeacherRecordId(value: string | null | undefined): string | null {
  const result = uuid.safeParse(value);
  return result.success ? result.data : null;
}

export function readTeacherRecordId(params: URLSearchParams, key: string): string | null {
  return parseTeacherRecordId(params.get(key));
}

export function teacherProjectFollowUpPath(projectId: string, stageId?: string | null): string {
  const path = `/teacher/projects/${encodeURIComponent(projectId)}/follow-up`;
  return stageId ? `${path}?${new URLSearchParams({ stageId })}` : path;
}

export function useTeacherRecordLink(parameter: string) {
  const [params] = useSearchParams();
  return readTeacherRecordId(params, parameter);
}

export function useFocusTeacherRecord(elementId: string | null) {
  useEffect(() => {
    if (!elementId) return;
    const element = document.getElementById(elementId);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: 'nearest' });
  }, [elementId]);
}

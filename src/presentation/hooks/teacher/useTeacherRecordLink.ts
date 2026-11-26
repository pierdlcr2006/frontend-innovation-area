import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { z } from 'zod';

const uuid = z.uuid();

export function readTeacherRecordId(params: URLSearchParams, key: string): string | null {
  const result = uuid.safeParse(params.get(key));
  return result.success ? result.data : null;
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

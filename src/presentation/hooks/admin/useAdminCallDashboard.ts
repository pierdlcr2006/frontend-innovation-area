import { useEffect, useState } from 'react';
import type { EventCallSummary } from '@domain';
import { container } from '@infrastructure/di/container';

export function useAdminCallDashboard() {
  const [calls, setCalls] = useState<EventCallSummary[]>([]);
  const [callTotal, setCallTotal] = useState<number>();
  const [pending, setPending] = useState<number>();
  const [loading, setLoading] = useState(true);
  const [callsFailed, setCallsFailed] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    const { signal } = request;

    void container.events.searchCalls.execute({
      activeOnly: true, includePast: false, sort: 'endDate,asc', page: 0, size: 3,
    }, signal).then(({ content }) => {
      if (signal.aborted) return;
      setCalls(content);
      const featured = content[0];
      if (featured) {
        void container.applications.search.execute({ callId: featured.id, page: 0, size: 1 }, signal)
          .then(({ totalElements }) => { if (!signal.aborted) setCallTotal(totalElements); })
          .catch(() => { /* The call stays available when its count cannot be loaded. */ });
      }
    }).catch(() => {
      if (!signal.aborted) setCallsFailed(true);
    }).finally(() => {
      if (!signal.aborted) setLoading(false);
    });

    void container.applications.search.execute({ status: 'SUBMITTED', page: 0, size: 1 }, signal)
      .then(({ totalElements }) => { if (!signal.aborted) setPending(totalElements); })
      .catch(() => { /* Keep the review link available without a count. */ });

    return () => request.abort();
  }, []);

  return { calls, callTotal, pending, loading, callsFailed };
}

import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';

export function EventCoverImage({ editionId, callId, className }: {
  editionId?: string;
  callId?: string | null;
  className?: string;
}) {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | undefined;
    setUrl(undefined);

    async function load() {
      const signal = controller.signal;
      for (const [kind, id] of [['call', callId], ['edition', editionId]] as const) {
        if (!id || signal.aborted) continue;
        try {
          const image = await container.events.getCover.execute(kind, id, signal);
          if (signal.aborted || image.type !== 'image/jpeg') continue;
          objectUrl = URL.createObjectURL(image);
          setUrl(objectUrl);
          break;
        } catch {
          // A cover is optional. Try the edition image if the call has none.
        }
      }
    }

    void load();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [callId, editionId]);

  return url ? <img src={url} alt="" className={className} /> : null;
}

import { useEffect, useId, useState } from 'react';
import { Input } from '@presentation/components/ui/Input';
import { EventCoverImage } from './EventCoverImage';

export function EventCoverField({ value, onChange, disabled, current }: {
  value?: File;
  onChange: (cover?: File) => void;
  disabled?: boolean;
  current?: { kind: 'edition' | 'call'; id: string };
}) {
  const help = useId();
  const [preview, setPreview] = useState<string>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!value) {
      setPreview(undefined);
      return;
    }
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  return (
    <div className="space-y-2">
      <Input
        label="Imagen de portada (opcional)"
        aria-label="Imagen de portada"
        aria-describedby={help}
        type="file"
        accept="image/jpeg,.jpg,.jpeg"
        disabled={disabled}
        error={error}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (file && (file.type !== 'image/jpeg' || file.size > 2 * 1024 * 1024)) {
            event.currentTarget.value = '';
            setError('Selecciona un JPEG de hasta 2 MB.');
            onChange(undefined);
            return;
          }
          setError(undefined);
          onChange(file);
        }}
      />
      <p id={help} className="text-sm text-[var(--text-muted)]">JPEG de hasta 2 MB. Usa una imagen horizontal.</p>
      {preview ? (
        <img src={preview} alt="Vista previa de portada" className="h-36 w-full rounded-[var(--radius-md)] object-cover" />
      ) : current && (
        <EventCoverImage
          editionId={current.kind === 'edition' ? current.id : undefined}
          callId={current.kind === 'call' ? current.id : undefined}
          className="h-36 w-full rounded-[var(--radius-md)] object-cover"
        />
      )}
    </div>
  );
}

import { useState } from 'react';
import { Copy, Download, Check } from 'lucide-react';
import { copyToClipboard } from '@shared/utils';
import { Button } from '../ui/Button';

interface RecoveryCodesListProps {
  codes: string[];
}

/**
 * Lista los códigos de recuperación MFA (se muestran una sola vez) con acciones
 * para copiarlos o descargarlos. Reutilizada en activación y regeneración.
 */
export function RecoveryCodesList({ codes }: RecoveryCodesListProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(codes.join('\n'));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([codes.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cdi-codigos-recuperacion.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-subtle)] p-4">
        {codes.map((code) => (
          <span
            key={code}
            className="select-all rounded-[var(--radius-sm)] bg-[var(--surface-base)] px-3 py-2 text-center font-mono text-sm font-bold tracking-wider text-[var(--text-primary)]"
          >
            {code}
          </span>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          variant="outlined"
          size="sm"
          onClick={handleCopy}
          className="h-11 flex-1 gap-2"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Copiados' : 'Copiar códigos'}
        </Button>
        <Button
          type="button"
          variant="outlined"
          size="sm"
          onClick={handleDownload}
          className="h-11 flex-1 gap-2"
        >
          <Download size={16} />
          Descargar
        </Button>
      </div>
    </div>
  );
}

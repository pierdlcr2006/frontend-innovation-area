import { Button } from './Button';

type AdminDataTableFooterProps = {
  label: string;
  totalItems: number;
  page: number;
  size: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
};

export function AdminDataTableFooter({
  label,
  totalItems,
  page,
  size,
  totalPages,
  first,
  last,
  isLoading = false,
  onPageChange,
}: AdminDataTableFooterProps) {
  const startRange = totalItems === 0 ? 0 : page * size + 1;
  const endRange = Math.min((page + 1) * size, totalItems);

  return (
    <div className="flex flex-col gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-subtle)]/30 px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-between">
      <div className="text-xs font-bold text-[var(--text-muted)]">
        Mostrando <span className="font-black text-[var(--text-primary)]">{startRange}</span> - <span className="font-black text-[var(--text-primary)]">{endRange}</span> de <span className="font-black text-[var(--text-primary)]">{totalItems}</span> {label}
        {totalPages > 1 && (
          <> · Página <span className="font-black text-[var(--text-primary)]">{page + 1}</span> de <span className="font-black text-[var(--text-primary)]">{totalPages}</span></>
        )}
      </div>
      <div className="flex gap-[var(--space-2)] sm:justify-end">
        <Button
          type="button"
          variant="outlined"
          size="sm"
          disabled={first || isLoading}
          onClick={() => onPageChange(page - 1)}
          className="h-[38px] border-transparent bg-[var(--surface-base)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)]"
        >
          Anterior
        </Button>
        <Button
          type="button"
          variant="outlined"
          size="sm"
          disabled={last || isLoading}
          onClick={() => onPageChange(page + 1)}
          className="h-[38px] border-transparent bg-[var(--surface-base)] shadow-[var(--shadow-xs)] hover:bg-[var(--surface-subtle)]"
        >
          Siguiente
        </Button>
      </div>
    </div>
  );
}

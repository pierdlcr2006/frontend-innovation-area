import { Upload, FileSpreadsheet } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FileUploadProps {
  label: string;
  description: string;
  accept?: string;
  required?: boolean;
  type?: 'pdf' | 'excel';
  className?: string;
}

export function FileUpload({ label, description, accept, required, type = 'pdf', className }: FileUploadProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <label className="text-sm font-bold text-[var(--text-primary)]">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      
      <div className={cn(
        "relative border-2 border-dashed border-slate-200 rounded-[24px] p-8 flex flex-col items-center justify-center gap-4 transition-all hover:border-[var(--color-brand-400)] hover:bg-blue-50/30 group cursor-pointer"
      )}>
        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept={accept} />
        
        <div className="p-4 bg-slate-50 rounded-full text-slate-400 group-hover:text-[var(--color-brand-500)] group-hover:bg-blue-50 transition-all">
          {type === 'pdf' ? <Upload size={24} /> : <FileSpreadsheet size={24} />}
        </div>
        
        <div className="text-center">
          <p className="text-sm font-bold text-[var(--color-brand-600)] mb-1">
            {type === 'pdf' ? 'Haz clic para subir o arrastra tu archivo aquí' : 'Subir hoja de cálculo'}
          </p>
          <p className="text-xs text-slate-400 font-medium">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Upload, FileSpreadsheet, FileText, CheckCircle2 } from 'lucide-react';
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
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
    }
  };

  return (
    <div className={cn("space-y-3", className)}>
      <label className="text-sm font-black text-[var(--text-primary)] uppercase tracking-wider ml-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      
      <div className={cn(
        "relative border-2 border-dashed rounded-[24px] p-8 flex flex-col items-center justify-center gap-4 transition-all group cursor-pointer overflow-hidden",
        fileName 
          ? "border-emerald-200 bg-emerald-50/30" 
          : "border-slate-200 bg-white hover:border-[var(--color-brand-400)] hover:bg-blue-50/30"
      )}>
        <input 
          type="file" 
          className="absolute inset-0 opacity-0 cursor-pointer z-10" 
          accept={accept} 
          onChange={handleFileChange}
        />
        
        {fileName ? (
          <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in-95">
            <div className="p-4 bg-white rounded-2xl text-emerald-500 shadow-sm border border-emerald-100">
               <FileText size={32} />
            </div>
            <div className="text-center">
              <p className="text-sm font-black text-emerald-600 mb-1">{fileName}</p>
              <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                <CheckCircle2 size={12} />
                <span>Archivo listo</span>
              </div>
            </div>
          </div>
        ) : (
          <>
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
          </>
        )}
      </div>
    </div>
  );
}

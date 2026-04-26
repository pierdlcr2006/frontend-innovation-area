import { Folder, FileText, MoreVertical, Upload, Plus, ChevronRight, FileSpreadsheet, Image } from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell.tsx';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { Button } from '../../../components/ui/Button.tsx';
import { MOCK_TEAM_FILES, type TeamFile } from '../../../lib/mockData.ts';
import { cn } from '../../../lib/utils.ts';
import { useState } from 'react';

export function TeamFilesPage() {
  const [currentFolder, setCurrentFolder] = useState<TeamFile | null>(null);
  const filesToDisplay = currentFolder ? currentFolder.children || [] : MOCK_TEAM_FILES;

  return (
    <AppShell>
      <PageWrapper>
        <div className="max-w-6xl mx-auto flex flex-col gap-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Archivos del Equipo</h1>
              <p className="text-[var(--text-muted)] font-medium">
                Almacena y comparte documentos importantes con tu equipo.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outlined" size="md" className="rounded-xl border-slate-200">
                <Plus size={18} className="mr-2" />
                Nueva carpeta
              </Button>
              <Button size="md" className="rounded-xl shadow-lg bg-[var(--color-brand-700)]">
                <Upload size={18} className="mr-2" />
                Subir archivo
              </Button>
            </div>
          </div>

          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-sm font-bold">
            <button 
              onClick={() => setCurrentFolder(null)}
              className={cn("hover:text-[var(--color-brand-600)] transition-colors", !currentFolder ? "text-[var(--color-brand-700)]" : "text-slate-400")}
            >
              Drive Principal
            </button>
            {currentFolder && (
              <>
                <ChevronRight size={16} className="text-slate-300" />
                <span className="text-[var(--color-brand-700)]">{currentFolder.name}</span>
              </>
            )}
          </div>

          {/* Files List */}
          <Card className="overflow-hidden border-[var(--border-subtle)] bg-white rounded-[24px] shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-4 sm:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nombre</th>
                    <th className="hidden sm:table-cell px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tamaño</th>
                    <th className="hidden md:table-cell px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Última modificación</th>
                    <th className="px-4 sm:px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {filesToDisplay.map((file) => (
                    <tr 
                      key={file.id} 
                      className="group border-b border-slate-50 hover:bg-slate-50/30 transition-all cursor-pointer"
                      onClick={() => file.type === 'folder' && setCurrentFolder(file)}
                    >
                      <td className="px-4 sm:px-6 py-4 sm:py-5">
                        <div className="flex items-center gap-3 sm:gap-4">
                          <div className={cn(
                            "w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shadow-sm shrink-0",
                            file.type === 'folder' ? "bg-blue-50 text-blue-500" : "bg-slate-50 text-slate-400"
                          )}>
                            {getFileIcon(file.type)}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--color-brand-600)] transition-colors truncate">
                              {file.name}
                            </span>
                            <span className="text-[10px] text-slate-400 sm:hidden">{file.size || '--'} · {file.updatedAt}</span>
                          </div>
                        </div>
                      </td>
                      <td className="hidden sm:table-cell px-6 py-5">
                        <span className="text-xs font-bold text-slate-400">{file.size || '--'}</span>
                      </td>
                      <td className="hidden md:table-cell px-6 py-5">
                        <span className="text-xs font-bold text-slate-400">{file.updatedAt}</span>
                      </td>
                      <td className="px-4 sm:px-6 py-4 sm:py-5 text-right">
                        <button className="p-2 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
                          <MoreVertical size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </PageWrapper>
    </AppShell>
  );
}

function getFileIcon(type: string) {
  switch (type) {
    case 'folder': return <Folder size={24} />;
    case 'pdf': return <FileText size={24} className="text-red-400" />;
    case 'xls': return <FileSpreadsheet size={24} className="text-emerald-400" />;
    case 'img': return <Image size={24} className="text-amber-400" />;
    default: return <FileText size={24} />;
  }
}

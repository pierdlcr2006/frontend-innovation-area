import { 
  Folder, 
  FileText, 
  MoreVertical, 
  FileSpreadsheet, 
  Image as ImageIcon,
  LayoutGrid,
  List as ListIcon,
  Plus,
  FileUp,
  FolderPlus,
  Pencil,
  Trash2,
  Palette,
  FolderOpen,
  Search
} from 'lucide-react';

import { Button } from '../../../components/ui/Button.tsx';
import { Input } from '../../../components/ui/Input.tsx';
import { ContextSidebar, ContextSidebarSection, ContextSidebarItem } from '../../../components/layout/ContextSidebar.tsx';
import { OptionImageCard } from '../../../components/ui/OptionImageCard.tsx';
import { Modal, ModalContent, ModalHeader, ModalTitle } from '../../../components/ui/Modal.tsx';
import { MOCK_MY_TEAM_PROJECTS, MOCK_PROJECT_FILES, type TeamFile } from '../../../lib/mockData.ts';
import { cn } from '../../../lib/utils.ts';
import { useState, useMemo, useRef, useEffect } from 'react';
import { useMediaQuery } from 'react-responsive';
import { useGSAP } from '@gsap/react';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { gsap } from '../../../lib/gsapConfig.ts';

/**
 * TeamFilesPage — COO-05 / PAR-08
 */

export function TeamFilesPage() {
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showRightSidebar] = useState(false);
  const [currentFolder, setCurrentFolder] = useState<TeamFile | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeCategory, setActiveCategory] = useState<'all' | 'shared'>('all');

  // UI States
  const [isUploadMenuOpen, setIsUploadMenuOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingFile, setEditingFile] = useState<TeamFile | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderColor, setNewFolderColor] = useState('blue');
  const [localAdditions, setLocalAdditions] = useState<Record<string, TeamFile[]>>({});
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());
  const [renames, setRenames] = useState<Record<string, string>>({});
  const [colorChanges, setColorChanges] = useState<Record<string, string>>({});
  const [activeMenuFileId, setActiveMenuFileId] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMenuRef = useRef<HTMLDivElement>(null);

  const activeProject = MOCK_MY_TEAM_PROJECTS.find(p => p.id === selectedProjectId);

  // Reset states when project changes
  useEffect(() => {
    setCurrentFolder(null);
    setLocalAdditions({});
    setDeletedIds(new Set());
    setRenames({});
    setColorChanges({});
    setActiveMenuFileId(null);
  }, [selectedProjectId]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClick = () => setActiveMenuFileId(null);
    if (activeMenuFileId) {
      window.addEventListener('click', handleClick);
    }
    return () => window.removeEventListener('click', handleClick);
  }, [activeMenuFileId]);

  // GSAP for Dropdown
  useGSAP(() => {
    if (isUploadMenuOpen) {
      gsap.fromTo(uploadMenuRef.current,
        { opacity: 0, y: 10, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.2, ease: 'back.out(1.7)' }
      );
    }
  }, { dependencies: [isUploadMenuOpen] });

  // Files logic
  const filesToDisplay = useMemo(() => {
    const projectFiles = selectedProjectId ? (MOCK_PROJECT_FILES[selectedProjectId] || []) : [];
    const parentKey = currentFolder ? currentFolder.id : 'root';
    const storageKey = `${selectedProjectId}-${parentKey}`;
    
    // Get original children or root files
    let baseFiles = currentFolder ? [...(currentFolder.children || [])] : [...projectFiles];
    
    // Add local additions for this specific location
    const additions = localAdditions[storageKey] || [];
    baseFiles = [...additions, ...baseFiles];
    
    // Apply deletions and renames
    return baseFiles
      .filter(f => !deletedIds.has(f.id))
      .map(f => ({
        ...f,
        name: renames[f.id] || f.name,
        color: colorChanges[f.id] || f.color
      }))
      .filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .filter(f => activeCategory === 'all' || f.type === 'folder');
  }, [currentFolder, searchQuery, activeCategory, selectedProjectId, localAdditions, deletedIds, renames, colorChanges]);

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const parentKey = currentFolder ? currentFolder.id : 'root';
    const storageKey = `${selectedProjectId}-${parentKey}`;

    const newFolder: TeamFile = {
      id: `new-${Date.now()}`,
      name: newFolderName,
      type: 'folder',
      color: FOLDER_COLORS.find(c => c.id === newFolderColor)?.hex,
      updatedAt: 'Ahora mismo',
      children: []
    };

    setLocalAdditions(prev => ({
      ...prev,
      [storageKey]: [newFolder, ...(prev[storageKey] || [])]
    }));

    setIsCreateModalOpen(false);
    setNewFolderName('');
  };

  const handleEditFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFile) return;
    setRenames(prev => ({ ...prev, [editingFile.id]: newFolderName }));
    if (editingFile.type === 'folder') {
      setColorChanges(prev => ({ ...prev, [editingFile.id]: FOLDER_COLORS.find(c => c.id === newFolderColor)?.hex || '' }));
    }
    setIsEditModalOpen(false);
    setEditingFile(null);
    setNewFolderName('');
  };

  const FOLDER_COLORS = [
    { id: 'red', bg: 'bg-[var(--color-danger)]', label: 'Rojo', hex: 'var(--color-danger)' },
    { id: 'yellow', bg: 'bg-[var(--color-warning)]', label: 'Amarillo', hex: 'var(--color-warning)' },
    { id: 'blue', bg: 'bg-[var(--color-info)]', label: 'Azul', hex: 'var(--color-info)' },
  ];

  return (
    <div className="flex h-full w-full overflow-hidden bg-[var(--surface-base)]">
      <input type="file" ref={fileInputRef} className="hidden" />

      {/* ─── MAIN AREA: File Explorer ─── */}
      {/* ─── MAIN AREA: File Explorer ─── */}
      <main className="flex-1 flex flex-col min-w-0 bg-[var(--surface-page)] overflow-y-auto custom-scrollbar">
        <PageWrapper
          title={currentFolder ? currentFolder.name : "Explorador de Archivos"}
          breadcrumbs={[
            { label: 'Archivos', active: !currentFolder, onClick: (e: any) => { e.preventDefault(); setCurrentFolder(null); } },
            ...(currentFolder ? [{ label: currentFolder.name, active: true }] : [])
          ]}
          action={
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex p-1 bg-[var(--surface-subtle)] rounded-[var(--radius-md)] mr-2">
                 <Button type="button" variant="ghost" size="sm" onClick={() => setViewMode('grid')} className={cn("h-8 w-8 p-0 rounded-[var(--radius-sm)]", viewMode === 'grid' ? "bg-[var(--surface-base)] text-[var(--color-brand-600)] shadow-[var(--shadow-xs)] border border-[var(--border-subtle)]" : "text-[var(--text-muted)]")}><LayoutGrid size={16} /></Button>
                 <Button type="button" variant="ghost" size="sm" onClick={() => setViewMode('list')} className={cn("h-8 w-8 p-0 rounded-[var(--radius-sm)]", viewMode === 'list' ? "bg-[var(--surface-base)] text-[var(--color-brand-600)] shadow-[var(--shadow-xs)] border border-[var(--border-subtle)]" : "text-[var(--text-muted)]")}><ListIcon size={16} /></Button>
              </div>
              
              {/* Upload Button with Dropdown */}
              <div className="relative">
                <Button 
                  size="sm" 
                  onClick={() => setIsUploadMenuOpen(!isUploadMenuOpen)}
                  className="rounded-[var(--radius-md)] shadow-[var(--shadow-card)] bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--text-inverse)] flex items-center gap-2 px-4 h-10 border-none transition-all active:scale-95"
                >
                  <Plus size={18} className="text-[var(--text-inverse)]" />
                  <span className="font-bold text-[var(--text-inverse)]">Subir</span>
                </Button>

                {isUploadMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsUploadMenuOpen(false)} />
                    <div ref={uploadMenuRef} className="absolute right-0 mt-3 w-56 bg-[var(--surface-base)] rounded-[var(--radius-lg)] shadow-[var(--shadow-elevated)] border border-[var(--border-subtle)] py-2 z-50 overflow-hidden">
                      <Button type="button" variant="ghost" size="sm" onClick={() => { handleUploadClick(); setIsUploadMenuOpen(false); }} className="w-full h-auto justify-start rounded-none flex items-center gap-3 px-4 py-3 text-sm font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--color-brand-600)] normal-case tracking-normal">
                        <FileUp size={18} />
                        Subir Archivo
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => { setIsCreateModalOpen(true); setIsUploadMenuOpen(false); }} className="w-full h-auto justify-start rounded-none flex items-center gap-3 px-4 py-3 text-sm font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--color-brand-600)] normal-case tracking-normal">
                        <FolderPlus size={18} />
                        Crear Carpeta
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>
          }
          className="pb-20"
        >
          {!selectedProjectId ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-6 max-w-sm mx-auto">
               <div className="w-24 h-24 rounded-[32px] bg-white shadow-2xl shadow-slate-200 flex items-center justify-center text-[var(--color-brand-600)] border border-slate-50 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-brand-50)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <FolderOpen size={44} strokeWidth={1.5} className="relative" />
               </div>
               <div className="space-y-2">
                 <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight">Comienza seleccionando un proyecto</h3>
                 <p className="text-sm font-medium text-slate-400 leading-relaxed">
                   Para ver y gestionar los archivos de tu equipo, primero elige uno de los proyectos activos en el panel lateral.
                 </p>
               </div>
            </div>
          ) : filesToDisplay.length > 0 ? (
            <div className={cn("gap-4", viewMode === 'grid' ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" : "flex flex-col")}>
              {filesToDisplay.map((file) => (
                <FileCard 
                  key={file.id} 
                  file={file} 
                  viewMode={viewMode} 
                  isMenuOpen={activeMenuFileId === file.id}
                  onMenuToggle={(open) => setActiveMenuFileId(open ? file.id : null)}
                  onClick={() => file.type === 'folder' && setCurrentFolder(file)}
                  onRename={(f) => { setEditingFile(f); setNewFolderName(f.name); setNewFolderColor('blue'); setIsEditModalOpen(true); }}
                  onDelete={(id) => setDeletedIds(prev => new Set([...prev, id]))}
                />
              ))}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4">
               <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-200"><Folder size={40} /></div>
               <p className="text-sm font-bold uppercase tracking-widest">Carpeta vacía</p>
            </div>
          )}
        </PageWrapper>
      </main>

      {/* ─── RIGHT SIDEBAR ─── */}
      <aside className={cn("w-[280px] lg:w-[320px] bg-white border-l border-slate-100 flex flex-col transition-all", isMobile && !showRightSidebar ? "hidden" : "flex")}>
        {/* ─── Search and Navigation (Now Top) ─── */}
        <div className="p-6 border-b border-slate-100 flex-1 overflow-y-auto custom-scrollbar-minimal">
          {activeProject ? (
            <ContextSidebar 
              title="Archivos" 
              subtitle={`EQUIPO · ${activeProject.title}`} 
              icon={Folder} 
              searchPlaceholder="buscar" 
              searchValue={searchQuery} 
              onSearchChange={setSearchQuery}
            >
              <ContextSidebarSection title="Navegación">
                <ContextSidebarItem icon={<LayoutGrid size={18} />} label="Todos los archivos" active={activeCategory === 'all'} onClick={() => { setActiveCategory('all'); setCurrentFolder(null); }} badge={selectedProjectId ? (MOCK_PROJECT_FILES[selectedProjectId]?.length || 0) : 0} />
                <ContextSidebarItem icon={<Folder size={18} />} label="Carpeta compartida" active={activeCategory === 'shared'} onClick={() => { setActiveCategory('shared'); setCurrentFolder(null); }} badge={selectedProjectId ? ((MOCK_PROJECT_FILES[selectedProjectId] || []).filter(f => f.type === 'folder').length) : 0} />
              </ContextSidebarSection>
            </ContextSidebar>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
               <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 mb-4">
                  <Search size={24} />
               </div>
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                  Selecciona un proyecto para ver navegación
               </p>
            </div>
          )}
        </div>

        {/* ─── Project Selection (Now Bottom) ─── */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/20">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Archivos de Proyectos</h2>
          </div>
          <div className="flex flex-col gap-3 max-h-[260px] overflow-y-auto custom-scrollbar-minimal pr-1">
             {MOCK_MY_TEAM_PROJECTS.map(project => (
               <OptionImageCard
                 key={project.id}
                 title={project.title}
                 subtitle={project.area}
                 image={project.image}
                 isActive={selectedProjectId === project.id}
                 onClick={() => setSelectedProjectId(project.id)}
                 activeIndicatorColor="emerald"
                 className="h-20"
               />
             ))}
          </div>
        </div>
      </aside>

      {/* ─── CREATE FOLDER MODAL ─── */}
      <Modal open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <ModalContent className="max-w-md p-8 rounded-[40px]">
          <ModalHeader className="mb-6">
            <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-[var(--color-brand-600)] mb-4 border border-slate-100">
              <FolderPlus size={32} />
            </div>
            <ModalTitle className="text-2xl font-black tracking-tight">Nueva Carpeta</ModalTitle>
            <p className="text-slate-500 font-medium text-sm">Organiza tus archivos de equipo</p>
          </ModalHeader>
          
          <form onSubmit={handleCreateFolder} className="space-y-6">
            <Input 
              label="Nombre de la carpeta"
              type="text" 
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Ej: Documentación Técnica"
              className="h-14 rounded-[var(--radius-lg)] bg-[var(--surface-subtle)] border-[var(--border-subtle)] font-bold focus:bg-[var(--surface-base)] placeholder:text-[var(--text-muted)]"
              autoFocus
            />

            <div className="space-y-3">
              <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] ml-1">Color del icono</label>
              <div className="flex gap-4">
                {FOLDER_COLORS.map(color => (
                  <Button
                    key={color.id}
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setNewFolderColor(color.id)}
                    className={cn(
                      "flex-1 h-16 rounded-[var(--radius-lg)] flex flex-col items-center justify-center gap-1.5 transition-all border-2 p-0",
                      newFolderColor === color.id 
                        ? `border-[var(--color-brand-600)] bg-[var(--surface-subtle)] shadow-inner` 
                        : "border-[var(--border-subtle)] bg-[var(--surface-base)] hover:border-[var(--border-default)]"
                    )}
                  >
                    <div className={cn("w-5 h-5 rounded-full shadow-sm", color.bg)} />
                    <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">{color.label}</span>
                  </Button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsCreateModalOpen(false)} className="flex-1 h-14 rounded-2xl font-bold">Cancelar</Button>
              <Button type="submit" disabled={!newFolderName.trim()} className="flex-1 h-14 rounded-2xl bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--text-inverse)] font-bold shadow-[var(--shadow-elevated)] border-none">Crear Carpeta</Button>
            </div>
          </form>
        </ModalContent>
      </Modal>

      {/* ─── EDIT MODAL ─── */}
      <Modal open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <ModalContent className="max-w-md p-8 rounded-[40px]">
          <ModalHeader className="mb-6">
            <div className="w-14 h-14 rounded-[var(--radius-lg)] bg-[var(--surface-subtle)] flex items-center justify-center text-[var(--color-brand-600)] mb-4 border border-[var(--border-subtle)]">
              <FileUp size={32} />
            </div>
            <ModalTitle className="text-2xl font-black tracking-tight">Editar {editingFile?.type === 'folder' ? 'Carpeta' : 'Archivo'}</ModalTitle>
          </ModalHeader>
          
          <form onSubmit={handleEditFile} className="space-y-6">
            <Input 
              label="Nuevo nombre"
              type="text" 
              value={newFolderName} 
              onChange={(e) => setNewFolderName(e.target.value)} 
              className="h-14 rounded-[var(--radius-lg)] bg-[var(--surface-subtle)] border-[var(--border-subtle)] font-bold focus:bg-[var(--surface-base)]"
              autoFocus 
            />

            {editingFile?.type === 'folder' && (
              <div className="space-y-3">
                <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] ml-1">Color del icono</label>
                <div className="flex gap-4">
                  {FOLDER_COLORS.map(color => (
                    <Button key={color.id} type="button" variant="ghost" size="sm" onClick={() => setNewFolderColor(color.id)} className={cn("flex-1 h-16 rounded-[var(--radius-lg)] flex flex-col items-center justify-center gap-1.5 transition-all border-2 p-0", newFolderColor === color.id ? `border-[var(--color-brand-600)] bg-[var(--surface-subtle)] shadow-inner` : "border-[var(--border-subtle)] bg-[var(--surface-base)] hover:border-[var(--border-default)]")}>
                      <div className={cn("w-5 h-5 rounded-full shadow-sm", color.bg)} />
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">{color.label}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 flex gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsEditModalOpen(false)} className="flex-1 h-14 rounded-2xl font-bold">Cancelar</Button>
              <Button type="submit" disabled={!newFolderName.trim()} className="flex-1 h-14 rounded-2xl bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--text-inverse)] font-bold shadow-[var(--shadow-elevated)] border-none">Guardar Cambios</Button>
            </div>
          </form>
        </ModalContent>
      </Modal>
    </div>
  );
}

/** ─── Sub-component: FileCard ─── */
function FileCard({ file, viewMode, isMenuOpen, onMenuToggle, onClick, onRename, onDelete }: { 
  file: TeamFile; 
  viewMode: 'grid' | 'list'; 
  isMenuOpen: boolean;
  onMenuToggle: (open: boolean) => void;
  onClick: () => void;
  onRename: (file: TeamFile) => void;
  onDelete: (id: string) => void;
}) {
  const actionsMenuRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (isMenuOpen) {
      gsap.fromTo(actionsMenuRef.current,
        { opacity: 0, y: 10, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.15, ease: 'power2.out' }
      );
    }
  }, { dependencies: [isMenuOpen] });
  
  const handleAction = (action: () => void) => {
    action();
    onMenuToggle(false);
  };

  const renderActions = () => (
    <div className="relative">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={(e) => { e.stopPropagation(); onMenuToggle(!isMenuOpen); }}
        className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] rounded-[var(--radius-sm)]"
      >
        <MoreVertical size={16} />
      </Button>
      {isMenuOpen && (
        <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-48 bg-[var(--surface-base)] rounded-[var(--radius-lg)] shadow-[var(--shadow-elevated)] border border-[var(--border-subtle)] py-2 z-50 text-left" ref={actionsMenuRef} onClick={(e) => e.stopPropagation()}>
          <Button type="button" variant="ghost" size="sm" onClick={() => handleAction(() => onRename(file))} className="w-full h-auto justify-start rounded-none flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] normal-case tracking-normal">
            <Pencil size={14} className="text-[var(--text-muted)]" />
            {file.type === 'folder' ? 'Cambiar nombre' : 'Editar nombre'}
          </Button>
          {file.type === 'folder' && (
            <Button type="button" variant="ghost" size="sm" onClick={() => handleAction(() => onRename(file))} className="w-full h-auto justify-start rounded-none flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] normal-case tracking-normal">
              <Palette size={14} className="text-[var(--text-muted)]" />
              Cambiar color
            </Button>
          )}
          <div className="h-px bg-[var(--border-subtle)] my-1" />
          <Button type="button" variant="ghost" size="sm" onClick={() => handleAction(() => onDelete(file.id))} className="w-full h-auto justify-start rounded-none flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)] normal-case tracking-normal">
            <Trash2 size={14} className="text-[var(--color-danger)]" />
            Eliminar
          </Button>
        </div>
      )}
    </div>
  );

  if (viewMode === 'list') {
    return (
      <div onClick={onClick} className={cn("flex items-center gap-4 p-3 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer group relative", isMenuOpen && "z-[60]")}>
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center shrink-0", 
          "bg-slate-50"
        )} style={{ color: file.color || (file.type === 'folder' ? 'var(--color-info)' : 'var(--text-disabled)') }}>
          {getFileIcon(file.type, 20)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-slate-700 truncate group-hover:text-[var(--color-brand-600)] transition-colors">{file.name}</p>
          <p className="text-[10px] font-medium text-slate-400">{file.size || '--'} · {file.updatedAt}</p>
        </div>
        {renderActions()}
      </div>
    );
  }

  return (
    <div onClick={onClick} className={cn("bg-white border border-slate-100 rounded-[20px] p-4 flex flex-col gap-3 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-1 transition-all cursor-pointer group relative", isMenuOpen && "z-[60]")}>
      <div className="flex items-start justify-between">
        <div className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm", 
          "bg-slate-50"
        )} style={{ color: file.color || (file.type === 'folder' ? 'var(--color-info)' : 'var(--text-disabled)') }}>
          {getFileIcon(file.type, 24)}
        </div>
        {renderActions()}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-slate-700 truncate group-hover:text-[var(--color-brand-600)] transition-colors leading-tight">{file.name}</p>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{file.size || 'Carpeta'}</p>
      </div>
    </div>
  );
}

function getFileIcon(type: string, size = 24) {
  switch (type) {
    case 'folder': return <Folder size={size} fill="currentColor" fillOpacity={0.2} />;
    case 'pdf': return <FileText size={size} className="text-red-500" />;
    case 'xls': return <FileSpreadsheet size={size} className="text-emerald-500" />;
    case 'img': return <ImageIcon size={size} className="text-amber-500" />;
    default: return <FileText size={size} />;
  }
}

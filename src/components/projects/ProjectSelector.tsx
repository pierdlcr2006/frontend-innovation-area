import { useState } from 'react';
import { Search } from 'lucide-react';
import { ProjectSelectionCard } from '../ui/ProjectSelectionCard';
import type { MyTeamProject } from '../../lib/mockData';

interface ProjectSelectorProps {
  projects: MyTeamProject[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function ProjectSelector({ projects, selectedId, onSelect }: ProjectSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.area.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="flex items-center gap-3 px-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm focus-within:border-[var(--color-brand-400)] focus-within:ring-4 focus-within:ring-[var(--color-brand-100)] transition-all">
        <Search size={18} className="text-slate-400" />
        <input 
          type="text" 
          placeholder="Buscar proyecto..." 
          className="bg-transparent border-none outline-none w-full text-sm font-medium text-[var(--text-primary)] placeholder:text-slate-400"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
        {filteredProjects.map((project) => (
          <ProjectSelectionCard
            key={project.id}
            project={project}
            isActive={selectedId === project.id}
            onClick={() => onSelect(project.id)}
          />
        ))}

        {filteredProjects.length === 0 && (
          <div className="text-center py-10 text-slate-400">
            <p className="text-sm font-medium">No se encontraron proyectos.</p>
          </div>
        )}
      </div>
    </div>
  );
}

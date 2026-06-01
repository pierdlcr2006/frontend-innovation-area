import { useState } from 'react';
import { OptionImageCard } from '../ui/OptionImageCard';
import { SearchInput } from '../ui/SearchInput';
import type { MyTeamProject } from '@presentation/mocks/mockData';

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
      <SearchInput 
        placeholder="Buscar proyecto..." 
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onClear={() => setSearchTerm('')}
      />

      <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
        {filteredProjects.map((project) => (
          <OptionImageCard
            key={project.id}
            title={project.title}
            subtitle={project.area}
            image={project.image}
            isActive={selectedId === project.id}
            onClick={() => onSelect(project.id)}
            activeIndicatorColor="emerald"
          />
        ))}

        {filteredProjects.length === 0 && (
          <div className="text-center py-10 text-[var(--text-muted)]">
            <p className="text-sm font-medium">No se encontraron proyectos.</p>
          </div>
        )}
      </div>
    </div>
  );
}

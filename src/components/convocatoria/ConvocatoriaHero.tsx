import { MapPin } from 'lucide-react';

interface ConvocatoriaHeroProps {
  title: string;
  area: string;
  institution: string;
  status: string;
  image: string;
}

export function ConvocatoriaHero({ title, area, institution, status, image }: ConvocatoriaHeroProps) {
  return (
    <section className="relative h-[200px] sm:h-[250px] md:h-[300px] rounded-[var(--radius-xl)] overflow-hidden mb-6 sm:mb-8 shadow-[var(--shadow-elevated)] flex flex-col justify-end p-5 sm:p-8 md:p-12 text-[var(--text-inverse)]">
      <img src={image} alt={title} className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
      
      <div className="relative z-10 flex flex-col md:flex-row items-end justify-between gap-6">
        <div className="flex-1">
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-4 tracking-tight leading-tight text-[var(--text-inverse)]">
            {title}
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-[var(--text-inverse)]/80">
            <div className="flex items-center gap-2">
              <MapPin size={16} />
              <span>{area} · {institution}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-[var(--color-success-bg)] text-[var(--color-success)] border border-[var(--color-success)]/20 rounded-[var(--radius-sm)] text-[10px] font-bold uppercase tracking-wider">
              ESTADO: {status}
            </div>
          </div>
        </div>
        
      </div>
    </section>
  );
}

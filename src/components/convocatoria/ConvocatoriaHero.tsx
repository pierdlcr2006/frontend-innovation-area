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
    <section className="relative h-[200px] sm:h-[250px] md:h-[300px] rounded-[24px] sm:rounded-[32px] overflow-hidden mb-6 sm:mb-8 shadow-xl flex flex-col justify-end p-5 sm:p-8 md:p-12 text-white">
      <img src={image} alt={title} className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
      
      <div className="relative z-10 flex flex-col md:flex-row items-end justify-between gap-6">
        <div className="flex-1">
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-4 tracking-tight leading-tight">
            {title}
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-white/80">
            <div className="flex items-center gap-2">
              <MapPin size={16} />
              <span>{area} · {institution}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-[10px] font-bold uppercase tracking-wider">
              ESTADO: {status}
            </div>
          </div>
        </div>
        
        {/* Percentage Circle (Decorative as per image) */}
        <div className="hidden md:flex relative w-24 h-24 items-center justify-center">
          <svg className="w-full h-full -rotate-90">
            <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-white/10" />
            <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="4" fill="transparent" strokeDasharray="251.2" strokeDashoffset="251.2" className="text-white/40" />
          </svg>
          <span className="absolute text-xl font-bold">0%</span>
        </div>
      </div>
    </section>
  );
}

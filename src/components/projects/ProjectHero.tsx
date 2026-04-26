import { useRef } from 'react';
import { ProgressBar } from '../ui/ProgressBar.tsx';

interface ProjectHeroProps {
  title: string;
  subtitle: string;
  image: string;
  progress: number;
  children?: React.ReactNode;
}

export function ProjectHero({ title, subtitle, image, progress, children }: ProjectHeroProps) {
  const heroRef = useRef<HTMLDivElement>(null);

  return (
    <section 
      ref={heroRef}
      className="relative min-h-[350px] sm:min-h-[450px] md:min-h-[500px] lg:h-[550px] rounded-[24px] sm:rounded-[32px] overflow-hidden mb-8 shadow-2xl flex flex-col items-center p-4 sm:p-6 md:p-12 text-white"
    >
      <img 
        src={image} 
        alt={title} 
        className="absolute inset-0 w-full h-full object-cover" 
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/60 to-black/90" />
      
      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center text-center mt-8 md:mt-12">
        <h2 className="text-2xl sm:text-4xl md:text-6xl font-bold mb-4 tracking-tight drop-shadow-lg leading-tight">
          {title}
        </h2>
        <p className="text-base md:text-xl text-white/90 font-medium mb-8 drop-shadow-md px-4 leading-relaxed">
          {subtitle}
        </p>
        
        <div className="w-full max-w-md flex flex-col items-center gap-3 mb-12">
          <ProgressBar 
            value={progress} 
            height="md" 
            className="[&>div]:bg-white/20 [&>div>div]:bg-white" 
          />
          <span className="text-2xl font-bold">{progress}%</span>
        </div>
      </div>

      {/* Integrated Children (Timeline) */}
      <div className="relative z-20 w-full mt-auto">
        {children}
      </div>
    </section>
  );
}

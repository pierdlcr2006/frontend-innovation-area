/* src/components/animations/TechBackground.tsx */
import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { 
  Brain, 
  Lightbulb, 
  Settings, 
  Globe, 
  Scale, 
  Microscope, 
  Rocket, 
  Cpu, 
  Dna,
  Database,
  Shield,
  Zap,
  Activity
} from 'lucide-react';

export function TechBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIcons, setActiveIcons] = useState<any[]>([]);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useGSAP(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPrefersReduced(prefersReducedMotion);

    // Obtener dimensiones exactas del contenedor
    const rect = container.getBoundingClientRect();
    let width = canvas.width = rect.width;
    let height = canvas.height = rect.height;

    const hexSize = 75; 
    const hexWidth = Math.sqrt(3) * hexSize;
    const hexHeight = 2 * hexSize;
    
    const techIcons = [
      Brain, Lightbulb, Settings, Globe, Scale, Microscope, Rocket, Cpu, Dna, Database, Shield, Zap, Activity
    ];

    interface Hex {
      x: number;
      y: number;
      opacity: number;
      pulse: number;
      IconComponent: any | null;
      id: string;
    }

    const hexes: Hex[] = [];

    // Zona de exclusión del texto (centralizada en el panel)
    const textCenterX = width * 0.4;
    const textCenterY = height * 0.5;
    const safeZoneInner = 180; 
    const safeZoneOuter = 550; 

    // Generar Grid
    for (let y = 0; y < height + hexHeight; y += hexHeight * 0.75) {
      for (let x = 0; x < width + hexWidth; x += hexWidth) {
        const offset = (Math.floor(y / (hexHeight * 0.75)) % 2) * (hexWidth / 2);
        const posX = x + offset;
        const posY = y;

        const dist = Math.sqrt(Math.pow(posX - textCenterX, 2) + Math.pow(posY - textCenterY, 2));
        const inSafeZone = dist > safeZoneInner && dist < safeZoneOuter;
        const hasIcon = inSafeZone && Math.random() > 0.8;

        hexes.push({
          id: `hex-${Math.floor(posX)}-${Math.floor(posY)}`,
          x: posX,
          y: posY,
          opacity: prefersReducedMotion ? 0.04 : Math.random() * 0.08,
          pulse: 0,
          IconComponent: hasIcon ? techIcons[Math.floor(Math.random() * techIcons.length)] : null
        });
      }
    }

    const iconHexes = hexes.filter(h => h.IconComponent);
    setActiveIcons(iconHexes);

    function drawHex(hex: Hex) {
      const { x, y, opacity, pulse } = hex;
      ctx!.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i + (Math.PI / 6);
        const px = x + (hexSize - 4) * Math.cos(angle);
        const py = y + (hexSize - 4) * Math.sin(angle);
        if (i === 0) ctx!.moveTo(px, py);
        else ctx!.lineTo(px, py);
      }
      ctx!.closePath();

      ctx!.strokeStyle = `rgba(28, 159, 232, ${0.15 + opacity})`;
      ctx!.lineWidth = 2.5;
      ctx!.stroke();

      if (pulse > 0) {
        ctx!.strokeStyle = `rgba(34, 211, 238, ${pulse})`;
        ctx!.lineWidth = 5; // Más grueso para impacto
        ctx!.stroke();
        ctx!.shadowBlur = 30 * pulse;
        ctx!.shadowColor = 'rgba(34, 211, 238, 0.8)';
        ctx!.stroke();
        ctx!.shadowBlur = 0;
      }
    }

    function animate() {
      if (!prefersReducedMotion && document.hidden) return; // Pause drawing if tab is hidden
      ctx!.clearRect(0, 0, width, height);
      ctx!.fillStyle = 'var(--text-primary)';
      ctx!.fillRect(0, 0, width, height);
      hexes.forEach(drawHex);
    }

    if (prefersReducedMotion) {
      animate();
      const handleResize = () => {
        const newRect = container.getBoundingClientRect();
        width = canvas.width = newRect.width;
        height = canvas.height = newRect.height;
        
        hexes.length = 0;
        for (let y = 0; y < height + hexHeight; y += hexHeight * 0.75) {
          for (let x = 0; x < width + hexWidth; x += hexWidth) {
            const offset = (Math.floor(y / (hexHeight * 0.75)) % 2) * (hexWidth / 2);
            const posX = x + offset;
            const posY = y;
            const dist = Math.sqrt(Math.pow(posX - textCenterX, 2) + Math.pow(posY - textCenterY, 2));
            const inSafeZone = dist > safeZoneInner && dist < safeZoneOuter;
            const hasIcon = inSafeZone && Math.random() > 0.8;
            hexes.push({
              id: `hex-${Math.floor(posX)}-${Math.floor(posY)}`,
              x: posX,
              y: posY,
              opacity: 0.04,
              pulse: 0,
              IconComponent: hasIcon ? techIcons[Math.floor(Math.random() * techIcons.length)] : null
            });
          }
        }
        const newIconHexes = hexes.filter(h => h.IconComponent);
        setActiveIcons(newIconHexes);
        animate();
      };
      window.addEventListener('resize', handleResize);
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }

    gsap.ticker.add(animate);

    let isMounted = true;

    function triggerPulse() {
      if (!isMounted) return;
      if (document.hidden) {
        setTimeout(triggerPulse, 1000);
        return;
      }

      const target = iconHexes.length > 0 && Math.random() > 0.25
        ? iconHexes[Math.floor(Math.random() * iconHexes.length)]
        : hexes[Math.floor(Math.random() * hexes.length)];
      
      if (!target) {
        setTimeout(triggerPulse, 500);
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          // Wait a bit before triggering the next one
          setTimeout(triggerPulse, 300 + Math.random() * 700);
        }
      });

      tl.to(target, {
        pulse: 1,
        opacity: 0.6,
        duration: 0.8,
        ease: 'power2.out'
      }).to(target, {
        pulse: 0,
        opacity: Math.random() * 0.08,
        duration: 1.2,
        ease: 'power2.in'
      });

      if (target.IconComponent) {
        // Animación "Born from center" con expansión
        gsap.fromTo(`#icon-${target.id}`, 
          { opacity: 0, scale: 0 },
          { 
            opacity: 1, 
            scale: 1, 
            duration: 0.8, 
            yoyo: true, 
            repeat: 1, 
            ease: 'back.out(2.5)' 
          }
        );
      }
    }

    // Start the recursive pulse sequence
    triggerPulse();

    const handleVisibility = () => {
      if (document.hidden) {
        gsap.ticker.sleep();
      } else {
        gsap.ticker.wake();
      }
    };

    const handleResize = () => {
      const newRect = container.getBoundingClientRect();
      width = canvas.width = newRect.width;
      height = canvas.height = newRect.height;
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isMounted = false;
      gsap.ticker.remove(animate);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden bg-[var(--text-primary)]">
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
      
      {/* Capa de Iconos Lucide - Centrado absoluto corregido */}
      <div className="absolute inset-0 pointer-events-none z-10">
        {activeIcons.map((hex) => {
          const Icon = hex.IconComponent;
          return (
            <div 
              key={hex.id}
              id={`icon-${hex.id}`}
              className="absolute opacity-0 flex items-center justify-center"
              style={{ 
                left: `${hex.x}px`, 
                top: `${hex.y}px`, 
                width: '60px', // Tamaño fijo para el contenedor del icono
                height: '60px',
                marginLeft: '-30px', // Centrado manual perfecto
                marginTop: '-30px',
                color: 'rgba(255, 255, 255, 0.98)',
                filter: 'drop-shadow(0 0 20px rgba(34, 211, 238, 1))',
                ...(prefersReduced && {
                  opacity: 0.25,
                  transform: 'scale(0.8)'
                })
              }}
            >
              <Icon size={40} strokeWidth={1.8} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

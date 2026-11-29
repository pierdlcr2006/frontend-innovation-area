/* src/components/animations/OctagonLoader.tsx */
import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { 
  Database, 
  Cpu, 
  Users, 
  Activity, 
  Lightbulb, 
  Globe, 
  Zap
} from 'lucide-react';

const ICON_FAMILIES = [
  { parent: Database, color: '#0ea5e9' },
  { parent: Cpu, color: '#8b5cf6' },
  { parent: Users, color: '#10b981' },
  { parent: Activity, color: '#f59e0b' },
  { parent: Lightbulb, color: '#22d3ee' },
  { parent: Globe, color: '#3b82f6' },
  { parent: Zap, color: '#ec4899' }
];

const HEX_DIRECTIONS = [
  { q: 0, r: 0 }, // Center
  { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
  { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }
];

interface NodeData {
  q: number;
  r: number;
  x: number;
  y: number;
  icon: any;
  color: string;
  opacity: number;
  scale: number;
  isParent: boolean;
}

interface OctagonLoaderProps {
  isComplete?: boolean;
  minDurationMs?: number;
  onComplete?: () => void;
}

export function OctagonLoader({ isComplete = false, minDurationMs = 0, onComplete }: OctagonLoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startedAtRef = useRef(Date.now());
  const [nodes, setNodes] = useState<NodeData[]>([]);
  const hexSize = 65;

  useEffect(() => {
    if (!isComplete) return undefined;

    const elapsed = Date.now() - startedAtRef.current;
    const remaining = Math.max(minDurationMs - elapsed, 0);
    const completionTimer = window.setTimeout(() => {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.inOut',
        onComplete: () => onComplete?.(),
      });
    }, remaining);

    return () => window.clearTimeout(completionTimer);
  }, [isComplete, minDurationMs, onComplete]);

  useGSAP(() => {
    if (!canvasRef.current || !containerRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    const centerX = width / 2;
    const centerY = height / 2;

    const getPixelCoords = (q: number, r: number) => {
      const x = hexSize * Math.sqrt(3) * (q + r / 2);
      const y = hexSize * 3/2 * r;
      return { x: centerX + x, y: centerY + y };
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let step = 0;
    let localNodes: NodeData[] = [];
    let isMounted = true;

    const render = () => {
      if (!isMounted || (!prefersReducedMotion && document.hidden)) return;
      ctx.clearRect(0, 0, width, height);
      
      // Draw Lines from center
      const centerNode = localNodes[0];
      if (centerNode && centerNode.opacity > 0.1) {
        localNodes.slice(1).forEach(node => {
          if (node.opacity > 0) {
            ctx.beginPath();
            ctx.moveTo(centerNode.x, centerNode.y);
            ctx.lineTo(node.x, node.y);
            ctx.strokeStyle = `${node.color}${Math.floor(node.opacity * 40).toString(16).padStart(2, '0')}`;
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        });
      }

      // Draw Hexagons
      localNodes.forEach(node => {
        if (node.opacity <= 0) return;
        
        ctx.beginPath();
        const drawSize = (hexSize - 8) * node.scale;
        
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i + (Math.PI / 6);
          const px = node.x + drawSize * Math.cos(angle);
          const py = node.y + drawSize * Math.sin(angle);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        
        ctx.strokeStyle = `${node.color}${Math.floor(node.opacity * 255).toString(16).padStart(2, '0')}`;
        ctx.lineWidth = node.isParent ? 4 : 2;
        
        ctx.shadowBlur = 20 * node.scale;
        ctx.shadowColor = node.color;
        ctx.stroke();
        ctx.shadowBlur = 0;
        
        if (node.isParent) {
          ctx.fillStyle = `${node.color}22`;
          ctx.fill();
        }
      });
    };

    if (prefersReducedMotion) {
      localNodes = HEX_DIRECTIONS.map((dir, i) => {
        const { x, y } = getPixelCoords(dir.q, dir.r);
        const family = ICON_FAMILIES[i % ICON_FAMILIES.length];
        return {
          q: dir.q, r: dir.r, x, y,
          icon: family.parent,
          color: family.color,
          isParent: i === 0,
          opacity: 1, scale: 1
        };
      });
      setNodes(localNodes);
      render();

      const handleResize = () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        const newCenterX = width / 2;
        const newCenterY = height / 2;
        localNodes.forEach((node, idx) => {
          const dir = HEX_DIRECTIONS[idx];
          const x = hexSize * Math.sqrt(3) * (dir.q + dir.r / 2);
          const y = hexSize * 3/2 * dir.r;
          node.x = newCenterX + x;
          node.y = newCenterY + y;
        });
        setNodes([...localNodes]);
        render();
      };

      window.addEventListener('resize', handleResize);
      return () => {
        isMounted = false;
        window.removeEventListener('resize', handleResize);
      };
    }

    gsap.ticker.add(render);

    const runSequence = () => {
      if (!isMounted) return;
      
      // Reset
      localNodes = [];
      setNodes([]);
      step = 0;

      const animateNext = () => {
        if (!isMounted || document.hidden) {
           setTimeout(animateNext, 500);
           return;
        }

        if (step < HEX_DIRECTIONS.length) {
          const dir = HEX_DIRECTIONS[step];
          const { x, y } = getPixelCoords(dir.q, dir.r);
          const family = ICON_FAMILIES[step % ICON_FAMILIES.length];
          
          const newNode: NodeData = {
            q: dir.q, r: dir.r, x, y,
            icon: family.parent,
            color: family.color,
            isParent: step === 0,
            opacity: 0, scale: 0
          };
          
          localNodes.push(newNode);
          setNodes([...localNodes]);

          gsap.to(newNode, {
            opacity: 1, scale: 1,
            duration: 0.1,
            ease: 'back.out(1.7)',
            onUpdate: () => setNodes([...localNodes]),
            onComplete: () => {
              step++;
              setTimeout(animateNext, 300);
            }
          });
        } else {
          // Finished the shape, wait and restart
          setTimeout(() => {
            gsap.to(localNodes, {
              opacity: 0, scale: 0.5,
              duration: 0.8,
              stagger: 0.05,
              ease: 'power2.in',
              onUpdate: () => setNodes([...localNodes]),
              onComplete: runSequence
            });
          }, 1500);
        }
      };

      animateNext();
    };

    runSequence();

    const handleVisibility = () => {
      if (document.hidden) gsap.ticker.sleep();
      else gsap.ticker.wake();
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isMounted = false;
      gsap.ticker.remove(render);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="absolute inset-0 z-[100] overflow-hidden bg-[var(--text-primary)] flex items-center justify-center">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      
      <div className="absolute inset-0 pointer-events-none">
        {nodes.map((node, i) => {
          const Icon = node.icon;
          return (
            <div
              key={`${node.q}-${node.r}-${i}`}
              className="absolute flex items-center justify-center"
              style={{
                left: node.x,
                top: node.y,
                width: '50px',
                height: '50px',
                marginLeft: '-25px',
                marginTop: '-25px',
                opacity: node.opacity,
                transform: `scale(${node.scale})`,
                color: node.isParent ? '#ffffff' : node.color,
                filter: `drop-shadow(0 0 12px ${node.color})`
              }}
            >
              <Icon size={node.isParent ? 30 : 22} strokeWidth={2} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

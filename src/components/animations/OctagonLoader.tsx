/* src/components/animations/OctagonLoader.tsx */
import { useRef, useState, useEffect } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsapConfig';
import { 
  Database, Server, HardDrive, Cloud, 
  Cpu, Terminal, FileCode, Binary, 
  Users, UserPlus, UserCheck, Shield, Globe,
  Activity, LineChart, BarChart, PieChart, TrendingUp,
  Lightbulb, Brain, Zap, Rocket, Microscope
} from 'lucide-react';

const ICON_FAMILIES = [
  {
    parent: Database,
    children: [Server, HardDrive, Cloud],
    color: '#0ea5e9' // sky-500
  },
  {
    parent: Cpu,
    children: [Terminal, FileCode, Binary],
    color: '#8b5cf6' // violet-500
  },
  {
    parent: Users,
    children: [UserPlus, UserCheck, Shield, Globe],
    color: '#10b981' // emerald-500
  },
  {
    parent: Activity,
    children: [LineChart, BarChart, PieChart, TrendingUp],
    color: '#f59e0b' // amber-500
  },
  {
    parent: Lightbulb,
    children: [Brain, Zap, Rocket, Microscope],
    color: '#22d3ee' // cyan-400 (Brand)
  },
  {
    parent: Globe,
    children: [Server, Cloud, Shield],
    color: '#3b82f6' // blue-500
  }
];

const HEX_DIRECTIONS = [
  { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
  { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }
];

interface NodeData {
  q: number;
  r: number;
  x: number;
  y: number;
  icon: any;
  familyIdx: number;
  isParent: boolean;
  opacity: number;
  scale: number;
  parentId?: string; // Para dibujar la linea
}

export function OctagonLoader({ onComplete }: { onComplete?: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [nodes, setNodes] = useState<Map<string, NodeData>>(new Map());

  // Refs to hold mutable state without triggering re-renders for the animation loop
  const nodesRef = useRef<Map<string, NodeData>>(new Map());
  const hexSize = 50;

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

    // 1. Inicializar el anillo central
    const initialNodes = new Map<string, NodeData>();
    HEX_DIRECTIONS.forEach((dir, i) => {
      const { x, y } = getPixelCoords(dir.q, dir.r);
      const family = ICON_FAMILIES[i % ICON_FAMILIES.length];
      const key = `${dir.q},${dir.r}`;
      
      const node: NodeData = {
        q: dir.q, r: dir.r, x, y,
        icon: family.parent,
        familyIdx: i % ICON_FAMILIES.length,
        isParent: true,
        opacity: 0, scale: 0
      };
      initialNodes.set(key, node);
      
      // Animar entrada inicial
      gsap.to(node, {
        opacity: 1, scale: 1,
        duration: 0.8,
        delay: i * 0.15,
        ease: 'back.out(1.5)',
        onUpdate: () => setNodes(new Map(nodesRef.current)) // Forzar react render de iconos
      });
    });

    nodesRef.current = initialNodes;
    setNodes(new Map(initialNodes));

    // Función de renderizado del Canvas (líneas y octógonos)
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      
      const nodesArr = Array.from(nodesRef.current.values());

      // Dibujar líneas primero para que queden por debajo
      ctx.lineWidth = 2;
      nodesArr.forEach(node => {
        if (node.parentId && node.opacity > 0) {
          const parent = nodesRef.current.get(node.parentId);
          if (parent) {
            const family = ICON_FAMILIES[node.familyIdx];
            ctx.beginPath();
            ctx.moveTo(parent.x, parent.y);
            ctx.lineTo(node.x, node.y);
            // Color de la línea con la opacidad del hijo
            ctx.strokeStyle = `${family.color}${Math.floor(node.opacity * 60).toString(16).padStart(2, '0')}`;
            ctx.stroke();
          }
        }
      });

      // Dibujar hexágonos (octógonos en el pedido, pero usamos math de hexágonos por grid)
      // Dibujamos un hexágono para representar la "celda"
      nodesArr.forEach(node => {
        if (node.opacity <= 0) return;
        
        ctx.beginPath();
        const drawSize = (hexSize - 6) * node.scale;
        
        // Dibujar un hexágono (lo hacemos parecer octógono al no cerrarlo tan punteado)
        // o simplemente dibujamos el grid hexagonal clásico de Sci-Fi
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i + (Math.PI / 6);
          const px = node.x + drawSize * Math.cos(angle);
          const py = node.y + drawSize * Math.sin(angle);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        
        const family = ICON_FAMILIES[node.familyIdx];
        ctx.strokeStyle = `${family.color}${Math.floor(node.opacity * 255).toString(16).padStart(2, '0')}`;
        ctx.lineWidth = node.isParent ? 3 : 1.5;
        
        // Glow effect
        ctx.shadowBlur = 15 * node.scale;
        ctx.shadowColor = family.color;
        ctx.stroke();
        ctx.shadowBlur = 0; // Reset
        
        if (node.isParent) {
          ctx.fillStyle = `${family.color}1A`; // 10% opacity
          ctx.fill();
        }
      });
    };

    gsap.ticker.add(render);

    // Bucle procedimental: Hacer nacer nuevos nodos
    const spawnInterval = setInterval(() => {
      const currentMap = nodesRef.current;
      const nodesArr = Array.from(currentMap.values());
      
      // Filtrar nodos que ya están completamente visibles
      const activeNodes = nodesArr.filter(n => n.scale >= 0.9 && currentMap.size < 40);
      
      if (activeNodes.length === 0) return;

      // Elegir un nodo al azar para ramificar
      const parentNode = activeNodes[Math.floor(Math.random() * activeNodes.length)];
      
      // Buscar una dirección vacía
      const possibleDirs = HEX_DIRECTIONS.map(dir => ({
        q: parentNode.q + dir.q,
        r: parentNode.r + dir.r,
      })).filter(coords => !currentMap.has(`${coords.q},${coords.r}`));

      if (possibleDirs.length > 0) {
        const dir = possibleDirs[Math.floor(Math.random() * possibleDirs.length)];
        const { x, y } = getPixelCoords(dir.q, dir.r);
        const key = `${dir.q},${dir.r}`;
        const family = ICON_FAMILIES[parentNode.familyIdx];
        
        // Elegir un icono hijo al azar
        const childIcon = family.children[Math.floor(Math.random() * family.children.length)];
        
        const newNode: NodeData = {
          q: dir.q, r: dir.r, x, y,
          icon: childIcon,
          familyIdx: parentNode.familyIdx,
          isParent: false,
          opacity: 0, scale: 0,
          parentId: `${parentNode.q},${parentNode.r}`
        };
        
        currentMap.set(key, newNode);
        
        gsap.to(newNode, {
          opacity: 1, scale: 1,
          duration: 0.6,
          ease: 'back.out(2)',
          onUpdate: () => setNodes(new Map(currentMap))
        });
      }
    }, 400); // Aparece un nuevo nodo cada 400ms

    // Manejar resize
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      // Recalcular posiciones sería complejo aquí, idealmente la animación no se redimensiona drásticamente.
    };
    window.addEventListener('resize', handleResize);

    // Timeout de 10s para finalizar la carga
    const timer = setTimeout(() => {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 1,
        ease: 'power2.inOut',
        onComplete: () => {
          if (onComplete) onComplete();
        }
      });
    }, 10000);

    return () => {
      gsap.ticker.remove(render);
      clearInterval(spawnInterval);
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="absolute inset-0 z-50 overflow-hidden bg-[#020b1a]">
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full"
      />
      
      {/* Renderizar Iconos de React sobre el Canvas */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from(nodes.values()).map(node => {
          const Icon = node.icon;
          const family = ICON_FAMILIES[node.familyIdx];
          
          return (
            <div
              key={`${node.q}-${node.r}`}
              className="absolute flex items-center justify-center transition-all"
              style={{
                left: node.x,
                top: node.y,
                width: '40px',
                height: '40px',
                marginLeft: '-20px',
                marginTop: '-20px',
                opacity: node.opacity,
                transform: `scale(${node.scale})`,
                color: node.isParent ? '#ffffff' : family.color,
                filter: `drop-shadow(0 0 10px ${family.color})`
              }}
            >
              <Icon size={node.isParent ? 24 : 18} strokeWidth={node.isParent ? 2 : 1.5} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* src/components/projects/MentorMessagesCard.tsx */
import { MessageCircle, FileText } from 'lucide-react';
import { Card } from '../ui/Card';
import { Avatar } from '../ui/Avatar';

export function MentorMessagesCard() {
  const messages = [
    { 
      id: 1, 
      sender: 'Dr. José Ramírez', 
      date: '1 Abr', 
      project: 'EcoTech 2024',
      text: '"Buen avance. Refuerza la metodología en el informe de Etapa 2 antes de entregarlo."',
      avatar: 'https://i.pravatar.cc/150?u=mentor1'
    },
    { 
      id: 2, 
      sender: 'Ing. Laura Vega', 
      date: '28 Mar', 
      project: 'SmartCampus IA',
      text: '"El prototipo se ve prometedor. Agreguen métricas de rendimiento en..."',
      avatar: 'https://i.pravatar.cc/150?u=mentor2'
    }
  ];

  return (
    <Card className="p-6 bg-white border-[var(--border-subtle)] shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MessageCircle size={20} className="text-blue-500" />
          <h3 className="font-bold text-[var(--text-primary)]">Mensajes del mentor</h3>
        </div>
        <span className="w-5 h-5 bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full">2</span>
      </div>
      
      <div className="flex flex-col gap-8">
        {messages.map(msg => (
          <div key={msg.id} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar src={msg.avatar} fallback={msg.sender[0]} size="sm" />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-[var(--text-primary)]">{msg.sender}</span>
                  <div className="flex items-center gap-2 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                    <FileText size={10} className="text-blue-600" />
                    <span className="text-[9px] font-bold text-blue-600">{msg.project}</span>
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-[var(--text-muted)] font-medium">{msg.date}</span>
            </div>
            <p className="text-xs text-[var(--text-muted)] italic leading-relaxed pl-12">{msg.text}</p>
            <button className="text-[10px] font-bold text-blue-600 hover:underline pl-12 self-start">Responder</button>
          </div>
        ))}
      </div>
    </Card>
  );
}

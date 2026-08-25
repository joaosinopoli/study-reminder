'use client'

import { Activity } from '@/types';
import { Clock, BookOpen, AlertCircle, CheckCircle, Trash2 } from 'lucide-react';
import { format, isPast, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { deleteActivity, toggleActivityStatus } from '@/features/activities/actions';
import { useState } from 'react';

export function ActivityCard({ activity }: { activity: Activity }) {
  const [loading, setLoading] = useState(false);
  const dueDateObj = parseISO(activity.dueDate);
  const overdue = isPast(dueDateObj) && activity.status !== 'Concluída';
  const isDone = activity.status === 'Concluída';

  async function handleDelete() {
    if (confirm('Tem certeza que deseja excluir esta atividade?')) {
      setLoading(true);
      await deleteActivity(activity.id);
      setLoading(false);
    }
  }

  async function handleToggleStatus() {
    setLoading(true);
    await toggleActivityStatus(activity.id, activity.status);
    setLoading(false);
  }

  return (
    <div className={`p-5 rounded-xl border flex flex-col justify-between transition-all ${
      isDone ? 'bg-green-950/10 border-green-900/30 opacity-60' :
      overdue ? 'bg-red-950/20 border-red-900/50' : 'bg-zinc-900 border-zinc-800'
    }`}>
      <div>
        <div className="flex items-start justify-between mb-3">
          <span className="text-xs font-semibold px-2 py-1 rounded bg-zinc-800 text-zinc-300">
            {activity.type}
          </span>
          <span className={`text-xs font-bold px-2 py-1 rounded ${
            isDone ? 'bg-zinc-800 text-zinc-500' :
            activity.priority === 'Urgente' ? 'bg-red-500/20 text-red-400' :
            activity.priority === 'Alta' ? 'bg-orange-500/20 text-orange-400' :
            activity.priority === 'Média' ? 'bg-yellow-500/20 text-yellow-400' :
            'bg-blue-500/20 text-blue-400'
          }`}>
            {activity.priority}
          </span>
        </div>
        
        <h3 className={`text-lg font-bold mb-1 line-clamp-2 ${isDone ? 'line-through text-zinc-500' : 'text-white'}`}>
          {activity.title}
        </h3>
        <div className="flex items-center gap-2 text-sm text-zinc-400 mb-4">
          <BookOpen size={14} />
          <span>{activity.subject}</span>
        </div>
      </div>

      <div className="pt-4 border-t border-zinc-800/50 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className={`flex items-center gap-1.5 text-sm ${isDone ? 'text-zinc-500' : overdue ? 'text-red-400' : 'text-zinc-300'}`}>
            {overdue && !isDone ? <AlertCircle size={16} /> : <Clock size={16} />}
            <time>
              {format(dueDateObj, "dd 'de' MMM, HH:mm", { locale: ptBR })}
            </time>
          </div>
          <span className="text-xs font-medium text-zinc-500">{activity.status}</span>
        </div>

        {/* BOTOES DE AÇÃO */}
        <div className="flex items-center justify-end gap-2 mt-2">
          <button 
            onClick={handleDelete}
            disabled={loading}
            className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
            title="Excluir"
          >
            <Trash2 size={18} />
          </button>
          <button 
            onClick={handleToggleStatus}
            disabled={loading}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              isDone 
                ? 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700' 
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            <CheckCircle size={16} />
            {isDone ? 'Reabrir' : 'Concluir'}
          </button>
        </div>
      </div>
    </div>
  );
}
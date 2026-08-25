'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createActivity } from '@/features/activities/actions';
import { ActivityType, Priority } from '@/types';

export default function NewActivityPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    
    // Injetando automaticamente o lembrete de 1 dia antes (1440 minutos)
    const defaultReminders = [
      { id: crypto.randomUUID(), minutesBefore: 1440, isActive: true }
    ];

    await createActivity({
      title: formData.get('title') as string,
      subject: formData.get('subject') as string,
      type: formData.get('type') as ActivityType,
      dueDate: formData.get('dueDate') as string,
      priority: formData.get('priority') as Priority,
      status: 'Pendente',
      reminders: defaultReminders,
    });

    router.push('/');
  }

  return (
    <main className="p-6 md:p-10 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Nova Atividade</h1>
      
      <form onSubmit={handleSubmit} className="space-y-4 bg-zinc-900 p-6 rounded-xl border border-zinc-800">
        <div>
          <label className="block text-sm font-medium mb-1">Título do Trabalho/Prova</label>
          <input required name="title" type="text" className="w-full p-2 bg-zinc-950 border border-zinc-800 rounded-md text-white" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Matéria</label>
          <input required name="subject" type="text" className="w-full p-2 bg-zinc-950 border border-zinc-800 rounded-md text-white" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Data e Hora de Entrega</label>
            <input required name="dueDate" type="datetime-local" className="w-full p-2 bg-zinc-950 border border-zinc-800 rounded-md text-white" />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Prioridade</label>
            <select name="priority" className="w-full p-2 bg-zinc-950 border border-zinc-800 rounded-md text-white">
              <option value="Baixa">Baixa</option>
              <option value="Média">Média</option>
              <option value="Alta">Alta</option>
              <option value="Urgente">Urgente</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Tipo</label>
          <select name="type" className="w-full p-2 bg-zinc-950 border border-zinc-800 rounded-md text-white">
            <option value="Trabalho">Trabalho</option>
            <option value="Prova">Prova</option>
            <option value="Projeto">Projeto</option>
            <option value="Outro">Outro</option>
          </select>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md transition-colors mt-4"
        >
          {loading ? 'Salvando...' : 'Salvar Atividade'}
        </button>
      </form>
    </main>
  );
}
'use client'

import { useState } from 'react';
import { createActivity } from '@/features/activities/actions';
import { ActivityType, Priority } from '@/types';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NewActivityModal({ isOpen, onClose }: ModalProps) {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const defaultReminders = [
        { id: crypto.randomUUID(), minutesBefore: 1440, isActive: true } 
      ];

      // Pegamos a resposta controlada da Action
      const response = await createActivity({
        title: formData.get('title') as string,
        subject: formData.get('subject') as string,
        type: formData.get('type') as ActivityType,
        dueDate: formData.get('dueDate') as string,
        priority: formData.get('priority') as Priority,
        status: 'Pendente',
        reminders: defaultReminders,
      });

      if (response && response.success) {
        onClose(); // Fechamos se deu tudo certo
      } else {
        // Se a Action barrou algo, mostramos na tela
        alert('ERRO DO SERVIDOR: ' + (response?.message || 'Falha silenciosa'));
      }

    } catch (error: any) {
      // Se a conexão HTTP cair completamente
      console.error(error);
      alert('ERRO DE CONEXÃO: ' + error.message);
    } finally {
      setLoading(false); // Destrava o botão 100% das vezes
    }
  }

  // ... (O resto do HTML/JSX que retorna abaixo permanece exatamente o mesmo, não altere a interface visual)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between p-5 border-b border-zinc-800">
          <h2 className="text-xl font-bold text-white">Nova Atividade</h2>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-zinc-300">Título</label>
            <input required name="title" type="text" placeholder="Ex: Trabalho de TCC" className="w-full p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-blue-500" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-zinc-300">Matéria</label>
            <input required name="subject" type="text" placeholder="Ex: Engenharia de Software" className="w-full p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-blue-500" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-zinc-300">Data de Entrega</label>
              <input required name="dueDate" type="datetime-local" className="w-full p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-blue-500 [color-scheme:dark]" />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1 text-zinc-300">Prioridade</label>
              <select name="priority" className="w-full p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-blue-500">
                <option value="Baixa">Baixa</option>
                <option value="Média">Média</option>
                <option value="Alta">Alta</option>
                <option value="Urgente">Urgente</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-zinc-300">Tipo</label>
            <select name="type" className="w-full p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-blue-500">
              <option value="Trabalho">Trabalho</option>
              <option value="Prova">Prova</option>
              <option value="Projeto">Projeto</option>
              <option value="Outro">Outro</option>
            </select>
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 px-4 rounded-lg font-medium bg-zinc-900 text-white hover:bg-zinc-800 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 py-3 px-4 rounded-lg font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50">
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
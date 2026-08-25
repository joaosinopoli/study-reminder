'use client'
import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { NewActivityModal } from './NewActivityModal';

export function ModalTrigger() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsModalOpen(true)}
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
      >
        <PlusCircle size={20} />
        Nova Atividade
      </button>
      
      <NewActivityModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
}
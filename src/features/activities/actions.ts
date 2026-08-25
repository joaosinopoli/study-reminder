'use server'

import { getActivityRepository } from '@/lib/repositories/ActivityRepository';
import { getWhatsAppService } from '@/lib/whatsapp/WhatsAppService';
import { Activity } from '@/types';
import { revalidatePath } from 'next/cache';
import { randomUUID } from 'crypto';

export async function fetchActivities() {
  const repo = getActivityRepository();
  return await repo.findAll();
}

export async function createActivity(data: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>) {
  const repo = getActivityRepository();
  const waService = getWhatsAppService();
  
  const activity: Activity = {
    ...data,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // 1. Tenta salvar no banco de dados primeiro
  try {
    await repo.save(activity);
  } catch (error) {
    console.error("Erro no Vercel KV:", error);
    throw new Error("Falha ao salvar no banco de dados. Verifique o Vercel KV.");
  }

  // 2. Tenta enviar o WhatsApp de forma independente
  const phone = process.env.WHATSAPP_PHONE || '';
  if (phone) {
    try {
      const message = `✅ *Nova Atividade Criada!*\n📚 Matéria: ${activity.subject}\n📝 Tarefa: ${activity.title}\n📅 Entrega: ${new Date(activity.dueDate).toLocaleString('pt-BR')}\n⚠️ Prioridade: ${activity.priority}`;
      await waService.sendMessage(phone, message);
    } catch (waError) {
      // Apenas loga o erro no painel da Vercel, mas não quebra a aplicação
      console.error("Erro ao enviar mensagem de criação via WhatsApp:", waError);
    }
  }

  revalidatePath('/'); 
  revalidatePath('/activities');
  revalidatePath('/calendar');
  return activity;
}

export async function deleteActivity(id: string) {
  const repo = getActivityRepository();
  await repo.delete(id);
  revalidatePath('/');
  revalidatePath('/activities');
  revalidatePath('/calendar');
}

export async function updateActivity(id: string, data: Partial<Activity>) {
  const repo = getActivityRepository();
  const existing = await repo.findById(id);
  
  if (!existing) throw new Error('Atividade não encontrada');

  const updated: Activity = {
    ...existing,
    ...data,
    updatedAt: new Date().toISOString(),
  };

  await repo.save(updated);
  revalidatePath('/');
  revalidatePath('/activities');
  revalidatePath('/calendar');
  return updated;
}

export async function toggleActivityStatus(id: string, currentStatus: string) {
  const newStatus = currentStatus === 'Concluída' ? 'Pendente' : 'Concluída';
  return await updateActivity(id, { status: newStatus });
}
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
  try {
    const repo = getActivityRepository();
    
    const activity: Activity = {
      ...data,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await repo.save(activity);

    const waService = getWhatsAppService();
    const phone = process.env.WHATSAPP_PHONE || '';
    
    if (phone) {
      try {
        const message = `✅ *Nova Atividade Criada!*\n📚 Matéria: ${activity.subject}\n📝 Tarefa: ${activity.title}\n📅 Entrega: ${new Date(activity.dueDate).toLocaleString('pt-BR')}\n⚠️ Prioridade: ${activity.priority}`;
        await waService.sendMessage(phone, message);
      } catch (waError) {
        console.error('Erro ao enviar WhatsApp:', waError);
      }
    }

    revalidatePath('/'); 
    revalidatePath('/activities');
    revalidatePath('/calendar');
    
    return { success: true };
  } catch (error: any) {
    console.error('CRASH NA ACTION:', error);
    return { success: false, message: error.message };
  }
}

export async function deleteActivity(id: string) {
  try {
    const repo = getActivityRepository();
    await repo.delete(id);
    revalidatePath('/');
    revalidatePath('/activities');
    revalidatePath('/calendar');
    return { success: true };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export async function updateActivity(id: string, data: Partial<Activity>) {
  try {
    const repo = getActivityRepository();
    const existing = await repo.findById(id);
    if (!existing) return { success: false, message: 'Atividade não encontrada' };

    const updated: Activity = { ...existing, ...data, updatedAt: new Date().toISOString() };
    await repo.save(updated);
    revalidatePath('/');
    revalidatePath('/activities');
    revalidatePath('/calendar');
    return { success: true };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export async function toggleActivityStatus(id: string, currentStatus: string) {
  const newStatus = currentStatus === 'Concluída' ? 'Pendente' : 'Concluída';
  return await updateActivity(id, { status: newStatus });
}
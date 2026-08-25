import { getActivityRepository } from '@/lib/repositories/ActivityRepository';
import { getWhatsAppService } from '@/lib/whatsapp/WhatsAppService';
import { Activity } from '@/types';
import { differenceInMinutes, parseISO } from 'date-fns';

export class ReminderProcessor {
  static async process() {
    const repo = getActivityRepository();
    const waService = getWhatsAppService();
    const activities = await repo.findAll();
    const now = new Date();
    const targetPhone = process.env.WHATSAPP_PHONE || '00000000000';

    let processedCount = 0;

    for (const activity of activities) {
      if (activity.status === 'Concluída') continue;

      const dueDate = parseISO(activity.dueDate);
      const minutesToDue = differenceInMinutes(dueDate, now);
      let updated = false;

      for (const reminder of activity.reminders) {
        if (!reminder.isActive || reminder.sentAt) continue;

        // Se o tempo restante for menor ou igual ao configurado pelo lembrete
        if (minutesToDue <= reminder.minutesBefore && minutesToDue >= 0) {
          const message = this.buildMessage(activity, minutesToDue);
          const success = await waService.sendMessage(targetPhone, message);
          
          if (success) {
            reminder.sentAt = new Date().toISOString();
            updated = true;
            processedCount++;
          }
        }
      }

      if (updated) {
        await repo.save(activity);
      }
    }

    return processedCount;
  }

  private static buildMessage(activity: Activity, minutes: number): string {
    const timeText = minutes >= 1440 
      ? `${Math.floor(minutes/1440)} dias` 
      : minutes >= 60 ? `${Math.floor(minutes/60)} horas` : `${minutes} minutos`;

    return `🔔 *Lembrete de Atividade*
📚 Matéria: ${activity.subject}
📝 Atividade: ${activity.title}
📅 Entrega: ${new Date(activity.dueDate).toLocaleString('pt-BR')}
⚠️ Prioridade: ${activity.priority}
⏰ Faltam ${timeText} para a entrega.
Boa sorte! 🚀`;
  }
}
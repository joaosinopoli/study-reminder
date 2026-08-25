'use server'
import { ReminderProcessor } from './ReminderProcessor';

// Chama a lógica diretamente (simulando o CRON de 15 min)
export async function testProcessReminders() {
  const count = await ReminderProcessor.process();
  return count;
}
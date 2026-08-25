import { NextRequest, NextResponse } from 'next/server';
import { getActivityRepository } from '@/lib/repositories/ActivityRepository';
import { getWhatsAppService } from '@/lib/whatsapp/WhatsAppService';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const repo = getActivityRepository();
    const waService = getWhatsAppService();
    const activities = await repo.findAll();
    
    const openActivities = activities.filter(a => a.status !== 'Concluída');

    if (openActivities.length === 0) {
      return NextResponse.json({ success: true, message: 'Nada pendente' });
    }

    const phone = process.env.WHATSAPP_PHONE || '';
    let message = `🌅 *Bom dia! Relatório de Estudos*\n\nVocê tem *${openActivities.length}* atividades pendentes na faculdade:\n\n`;

    openActivities.forEach(a => {
      const date = new Date(a.dueDate).toLocaleDateString('pt-BR');
      message += `🔹 [${date}] - ${a.subject}\n   ↳ ${a.title} (${a.priority})\n\n`;
    });

    await waService.sendMessage(phone, message);

    return NextResponse.json({ success: true, count: openActivities.length });
  } catch (error: any) {
    console.error('Erro no daily cron:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
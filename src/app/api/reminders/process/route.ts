import { NextRequest, NextResponse } from 'next/server';
import { ReminderProcessor } from '@/features/reminders/ReminderProcessor';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  
  // Proteção da rota
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const count = await ReminderProcessor.process();
    return NextResponse.json({ success: true, processed: count });
  } catch (error: any) {
    console.error('Erro no processamento do cron:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
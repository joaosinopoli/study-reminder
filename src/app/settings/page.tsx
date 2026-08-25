'use client'

import { Settings, MessageCircle, Bell, Play, CheckCircle2 } from 'lucide-react';
import { testProcessReminders } from '@/features/reminders/actions';
import { useState } from 'react';

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function handleTestProcess() {
    setLoading(true);
    setResult(null);
    try {
      const count = await testProcessReminders();
      setResult(`Sucesso! ${count} lembrete(s) disparado(s).`);
    } catch (error: any) {
      setResult(`Erro: ${error.message}`);
    }
    setLoading(false);
  }

  return (
    <main className="p-6 md:p-10 max-w-4xl mx-auto text-zinc-100">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
        <p className="text-zinc-400">Gerencie as preferências e teste automações.</p>
      </header>

      <div className="grid gap-4">
        {/* Card Notificações & Testes */}
        <div className="p-6 bg-zinc-900 border border-zinc-800 rounded-xl flex items-start gap-4">
          <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500 mt-1">
            <Bell size={24} />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold mb-1">Painel de Teste de Automação (CRON)</h2>
            <p className="text-zinc-400 text-sm mb-6">
              Simule o comportamento da Vercel executando os CRONs manualmente.
            </p>
            
            <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-white">Processar Lembretes de Vencimento</h3>
                  <p className="text-xs text-zinc-500 mt-1">Verifica tarefas que vencem em 24h e dispara no WhatsApp.</p>
                </div>
                <button 
                  onClick={handleTestProcess}
                  disabled={loading}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  <Play size={16} />
                  {loading ? 'Processando...' : 'Testar Agora'}
                </button>
              </div>

              {result && (
                <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-2 text-green-400 text-sm">
                  <CheckCircle2 size={16} />
                  {result}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
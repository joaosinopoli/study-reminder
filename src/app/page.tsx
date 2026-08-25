import { fetchActivities } from '@/features/activities/actions';
import { Clock, CheckCircle2, AlertCircle, BookOpen } from 'lucide-react';
import { differenceInDays, isPast, parseISO } from 'date-fns';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const activities = await fetchActivities();
  const now = new Date();

  const pending = activities.filter(a => a.status !== 'Concluída');
  const overdue = pending.filter(a => isPast(parseISO(a.dueDate)));
  const next7Days = pending.filter(a => {
    const diff = differenceInDays(parseISO(a.dueDate), now);
    return diff >= 0 && diff <= 7;
  });

  const nextActivity = pending.sort((a, b) => 
    new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  )[0];

  return (
    <main className="p-6 md:p-10 bg-zinc-50 dark:bg-zinc-950 min-h-screen text-zinc-900 dark:text-zinc-100">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Resumo das suas atividades e prazos.</p>
      </header>

      {/* Indicador Imediato */}
      {nextActivity && (
        <section className="mb-8 p-5 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center gap-4">
          <div className="bg-blue-500/20 p-3 rounded-full text-blue-500">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wider">Próximo Prazo</p>
            <h2 className="text-lg font-bold">{nextActivity.title} ({nextActivity.subject})</h2>
            <p className="text-sm opacity-80">Entrega: {new Date(nextActivity.dueDate).toLocaleString('pt-BR')}</p>
          </div>
        </section>
      )}

      {/* Grid de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatCard 
          icon={<AlertCircle className="text-red-500" />} 
          title="Atrasadas" 
          value={overdue.length.toString()} 
          danger={overdue.length > 0} 
        />
        <StatCard 
          icon={<Clock className="text-yellow-500" />} 
          title="Próximos 7 Dias" 
          value={next7Days.length.toString()} 
        />
        <StatCard 
          icon={<CheckCircle2 className="text-green-500" />} 
          title="Concluídas" 
          value={activities.filter(a => a.status === 'Concluída').length.toString()} 
        />
      </div>
    </main>
  );
}

function StatCard({ icon, title, value, danger = false }: { icon: React.ReactNode, title: string, value: string, danger?: boolean }) {
  return (
    <div className={`p-5 rounded-xl border ${danger ? 'bg-red-500/5 border-red-500/20' : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'}`}>
      <div className="flex items-center gap-3 mb-2">
        {icon}
        <h3 className="font-medium text-zinc-600 dark:text-zinc-400">{title}</h3>
      </div>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}
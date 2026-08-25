import { fetchActivities } from '@/features/activities/actions';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const dynamic = 'force-dynamic';

export default async function CalendarPage() {
  const activities = await fetchActivities();

  // Ordenar cronologicamente
  const sortedActivities = activities.sort((a, b) => 
    new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );

  return (
    <main className="p-6 md:p-10 max-w-4xl mx-auto text-zinc-100">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <CalendarIcon className="text-blue-500" /> Agenda de Entregas
        </h1>
        <p className="text-zinc-400 mt-2">Visão cronológica de todos os seus compromissos da faculdade.</p>
      </header>

      <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-800 before:to-transparent">
        {sortedActivities.map((activity) => {
          const date = parseISO(activity.dueDate);
          return (
            <div key={activity.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              <div className="flex items-center justify-center w-10 h-10 rounded-full border border-zinc-800 bg-zinc-950 text-zinc-500 group-hover:text-blue-500 group-hover:border-blue-500 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow transition-colors z-10">
                <Clock size={18} />
              </div>
              
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-blue-400">
                    {format(date, "EEEE, dd 'de' MMMM", { locale: ptBR })}
                  </span>
                  <span className="text-xs text-zinc-500">{format(date, "HH:mm")}</span>
                </div>
                <h3 className="font-bold text-lg">{activity.title}</h3>
                <p className="text-zinc-400 text-sm mt-1">{activity.subject} • {activity.type}</p>
                
                <div className="mt-3 pt-3 border-t border-zinc-800 flex justify-between items-center">
                   <span className="text-xs text-zinc-500">Status: {activity.status}</span>
                   <span className="text-xs font-semibold px-2 py-1 bg-zinc-800 rounded text-zinc-300">
                      Prioridade: {activity.priority}
                   </span>
                </div>
              </div>
            </div>
          );
        })}

        {sortedActivities.length === 0 && (
          <p className="text-center text-zinc-500 py-10">Sua agenda está vazia.</p>
        )}
      </div>
    </main>
  );
}
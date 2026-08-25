import { fetchActivities } from '@/features/activities/actions';
import { BookOpen } from 'lucide-react';
import { ModalTrigger } from '@/components/ModalTrigger';
import { ActivityCard } from '@/components/ActivityCard';

export const dynamic = 'force-dynamic';

export default async function ActivitiesPage() {
  const activities = await fetchActivities();
  
  // Ordenar: Pendentes primeiro (ordenadas por data), depois Concluídas
  const sortedActivities = activities.sort((a, b) => {
    if (a.status === 'Concluída' && b.status !== 'Concluída') return 1;
    if (a.status !== 'Concluída' && b.status === 'Concluída') return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  return (
    <main className="p-6 md:p-10 max-w-5xl mx-auto text-zinc-100">
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Todas as Atividades</h1>
          <p className="text-zinc-400">Gerencie seus trabalhos, provas e exercícios.</p>
        </div>
        <ModalTrigger />
      </header>

      {sortedActivities.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/50">
          <BookOpen size={48} className="text-zinc-600 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Nenhuma atividade encontrada</h2>
          <p className="text-zinc-400 text-center mb-6">Você ainda não tem nenhum trabalho ou prova cadastrada.</p>
          <ModalTrigger />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedActivities.map(activity => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
        </div>
      )}
    </main>
  );
}
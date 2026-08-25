import './globals.css';
import { Home, Calendar, PlusCircle, Settings, ListTodo, BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="flex flex-col md:flex-row h-screen bg-zinc-950 text-zinc-100 font-sans">
        
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col w-64 border-r border-zinc-800 bg-zinc-950 p-4">
          <div className="font-bold text-xl mb-8 flex items-center gap-2">
            <BookOpen className="text-blue-500"/> Study Reminder
          </div>
          <nav className="flex flex-col gap-2">
            <NavItem href="/" icon={<Home size={20} />} label="Dashboard" />
            <NavItem href="/activities" icon={<ListTodo size={20} />} label="Atividades" />
            <NavItem href="/activities/new" icon={<PlusCircle size={20} />} label="Nova Atividade" />
            <NavItem href="/calendar" icon={<Calendar size={20} />} label="Calendário" />
            <NavItem href="/settings" icon={<Settings size={20} />} label="Configurações" />
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 w-full bg-zinc-950 border-t border-zinc-800 flex justify-around p-3 z-50">
          <Link href="/"><Home size={24} className="text-zinc-400" /></Link>
          <Link href="/activities"><ListTodo size={24} className="text-zinc-400" /></Link>
          <Link href="/activities/new"><PlusCircle size={24} className="text-blue-500" /></Link>
          <Link href="/calendar"><Calendar size={24} className="text-zinc-400" /></Link>
        </nav>

      </body>
    </html>
  );
}

function NavItem({ href, icon, label }: { href: string, icon: React.ReactNode, label: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-900 transition-colors text-zinc-300 hover:text-white">
      {icon} {label}
    </Link>
  );
}

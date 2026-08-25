export type Priority = 'Baixa' | 'Média' | 'Alta' | 'Urgente';
export type Status = 'Pendente' | 'Em andamento' | 'Concluída';
export type ActivityType = 'Trabalho' | 'Prova' | 'Exercício' | 'Apresentação' | 'Projeto' | 'Seminário' | 'Outro';

export interface ReminderConfig {
  id: string;
  minutesBefore: number; // Ex: 1 hora = 60, 1 dia = 1440
  isActive: boolean;
  sentAt?: string; // Controle de idempotência (evita duplicidade)
}

export interface Activity {
  id: string;
  title: string;
  description?: string;
  subject: string;
  professor?: string;
  type: ActivityType;
  dueDate: string; // ISO String (Data e Hora)
  priority: Priority;
  status: Status;
  notes?: string;
  link?: string;
  reminders: ReminderConfig[];
  createdAt: string;
  updatedAt: string;
}
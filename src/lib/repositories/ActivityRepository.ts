import { Activity } from '@/types';
import { createClient } from 'redis';
import fs from 'fs';
import path from 'path';

export interface IActivityRepository {
  findAll(): Promise<Activity[]>;
  findById(id: string): Promise<Activity | null>;
  save(activity: Activity): Promise<void>;
  delete(id: string): Promise<void>;
}

// ==========================================
// 1. REPOSITÓRIO OFICIAL (SDK 'redis' recomendado pela Vercel)
// ==========================================
export class StandardRedisActivityRepository implements IActivityRepository {
  private readonly KEY = 'study_activities';
  private client: ReturnType<typeof createClient> | null = null;
  private readonly url: string;

  constructor(url: string) {
    this.url = url;
  }

  // Função assíncrona para garantir a conexão conforme a documentação
  private async getClient() {
    if (!this.client) {
      console.log('[REDIS SDK] Criando nova instância do cliente...');
      this.client = createClient({ url: this.url });

      this.client.on('error', (err) => console.error('[REDIS SDK ERRO]', err));
      
      await this.client.connect();
      console.log('[REDIS SDK] Conectado com sucesso!');
    }
    
    // Se a conexão caiu por inatividade do serverless, reconecta
    if (!this.client.isOpen) {
       try { await this.client.connect(); } catch(e) { console.error(e); }
    }
    
    return this.client;
  }

  async findAll(): Promise<Activity[]> {
    try {
      const redis = await this.getClient();
      const data = await redis.get(this.KEY);
      return data ? JSON.parse(data) : [];
    } catch (err: any) {
      console.error('[REDIS ERRO] Falha no findAll:', err.message);
      return []; 
    }
  }

  async findById(id: string): Promise<Activity | null> {
    const activities = await this.findAll();
    return activities.find(a => a.id === id) || null;
  }

  async save(activity: Activity): Promise<void> {
    try {
      const redis = await this.getClient();
      const activities = await this.findAll();
      const index = activities.findIndex(a => a.id === activity.id);
      
      if (index >= 0) {
        activities[index] = { ...activity, updatedAt: new Date().toISOString() };
      } else {
        activities.push(activity);
      }
      
      await redis.set(this.KEY, JSON.stringify(activities));
      console.log(`[REDIS SUCESSO] Atividade salva: ${activity.id}`);
    } catch (err: any) {
      console.error('[REDIS ERRO] Falha no save:', err.message);
      throw new Error(`Falha ao salvar no banco: ${err.message}`);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const redis = await this.getClient();
      const activities = await this.findAll();
      const filtered = activities.filter(a => a.id !== id);
      await redis.set(this.KEY, JSON.stringify(filtered));
      console.log(`[REDIS SUCESSO] Atividade excluída: ${id}`);
    } catch (err: any) {
      console.error('[REDIS ERRO] Falha no delete:', err.message);
      throw new Error(`Falha ao excluir no banco: ${err.message}`);
    }
  }
}

// ==========================================
// 2. REPOSITÓRIO LOCAL (Apenas para Desenvolvimento)
// ==========================================
export class LocalFileActivityRepository implements IActivityRepository {
  private filePath = path.join(process.cwd(), 'local-db.json');

  private getDb(): Activity[] {
    try {
      if (!fs.existsSync(this.filePath)) return [];
      return JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
    } catch {
      return [];
    }
  }

  private saveDb(data: Activity[]) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error("Local file write error:", e);
    }
  }

  async findAll(): Promise<Activity[]> { return this.getDb(); }
  async findById(id: string): Promise<Activity | null> { return this.getDb().find(a => a.id === id) || null; }
  
  async save(activity: Activity): Promise<void> {
    const activities = this.getDb();
    const index = activities.findIndex(a => a.id === activity.id);
    if (index >= 0) {
      activities[index] = { ...activity, updatedAt: new Date().toISOString() };
    } else {
      activities.push(activity);
    }
    this.saveDb(activities);
  }
  
  async delete(id: string): Promise<void> {
    this.saveDb(this.getDb().filter(a => a.id !== id));
  }
}

// ==========================================
// FACTORY DE BANCO DE DADOS
// ==========================================
export const getActivityRepository = (): IActivityRepository => {
  const redisUrl = process.env.KV_REDIS_URL || process.env.REDIS_URL;
  const isVercel = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';

  if (isVercel) {
    if (!redisUrl) {
      throw new Error("ERRO CRÍTICO NA VERCEL: A variável KV_REDIS_URL não foi encontrada. O sistema foi bloqueado para evitar erro EROFS.");
    }
    return new StandardRedisActivityRepository(redisUrl);
  }
  
  if (redisUrl) {
    return new StandardRedisActivityRepository(redisUrl);
  }
  
  console.warn("⚠️ Ambiente local sem REDIS_URL. Usando banco em arquivo local.");
  return new LocalFileActivityRepository();
};
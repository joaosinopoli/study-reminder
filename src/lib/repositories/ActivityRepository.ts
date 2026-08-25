import { Activity } from '@/types';
import { kv } from '@vercel/kv';
import fs from 'fs';
import path from 'path';

export interface IActivityRepository {
  findAll(): Promise<Activity[]>;
  findById(id: string): Promise<Activity | null>;
  save(activity: Activity): Promise<void>;
  delete(id: string): Promise<void>;
}

// ==========================================
// 1. REPOSITÓRIO OFICIAL (VERCEL KV)
// ==========================================
export class KVActivityRepository implements IActivityRepository {
  private readonly KEY = 'study_activities';

  async findAll(): Promise<Activity[]> {
    const data = await kv.get<Activity[]>(this.KEY);
    return data || [];
  }

  async findById(id: string): Promise<Activity | null> {
    const activities = await this.findAll();
    return activities.find(a => a.id === id) || null;
  }

  async save(activity: Activity): Promise<void> {
    const activities = await this.findAll();
    const index = activities.findIndex(a => a.id === activity.id);
    
    if (index >= 0) {
      activities[index] = { ...activity, updatedAt: new Date().toISOString() };
    } else {
      activities.push(activity);
    }
    
    await kv.set(this.KEY, activities);
  }

  async delete(id: string): Promise<void> {
    let activities = await this.findAll();
    activities = activities.filter(a => a.id !== id);
    await kv.set(this.KEY, activities);
  }
}

// ==========================================
// 2. REPOSITÓRIO DE FALLBACK (DEV LOCAL)
// ==========================================
export class LocalFileActivityRepository implements IActivityRepository {
  private filePath = path.join(process.cwd(), 'local-db.json');

  private getDb(): Activity[] {
    if (!fs.existsSync(this.filePath)) return [];
    const data = fs.readFileSync(this.filePath, 'utf-8');
    return JSON.parse(data);
  }

  private saveDb(data: Activity[]) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  async findAll(): Promise<Activity[]> { return this.getDb(); }
  
  async findById(id: string): Promise<Activity | null> { 
    return this.getDb().find(a => a.id === id) || null; 
  }
  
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
// FACTORY: Escolhe o banco automaticamente
// ==========================================
export const getActivityRepository = (): IActivityRepository => {
  const hasKVKeys = process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN;
  const isProduction = process.env.NODE_ENV === 'production';

  // Se estiver na nuvem (Vercel) OU se tiver as chaves locais, usa o KV Oficial
  if (isProduction || hasKVKeys) {
    if (!hasKVKeys) {
      console.error("⚠️ ERRO CRÍTICO: Projeto está em produção, mas o Vercel KV não foi linkado!");
    }
    return new KVActivityRepository();
  }
  
  // Só usa o arquivo local se estiver rodando no 'npm run dev' sem chaves
  console.warn('⚠️ Aviso: Usando banco de dados local (local-db.json)');
  return new LocalFileActivityRepository();
};
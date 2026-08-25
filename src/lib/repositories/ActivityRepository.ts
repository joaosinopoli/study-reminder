import { Activity } from '@/types';
import Redis from 'ioredis';
import fs from 'fs';
import path from 'path';

export interface IActivityRepository {
  findAll(): Promise<Activity[]>;
  findById(id: string): Promise<Activity | null>;
  save(activity: Activity): Promise<void>;
  delete(id: string): Promise<void>;
}

// ==========================================
// 1. REPOSITÓRIO OFICIAL (Redis Tradicional)
// ==========================================
export class StandardRedisActivityRepository implements IActivityRepository {
  private readonly KEY = 'study_activities';
  private redis: Redis;

  constructor(url: string) {
    this.redis = new Redis(url);
  }

  async findAll(): Promise<Activity[]> {
    const data = await this.redis.get(this.KEY);
    return data ? JSON.parse(data) : [];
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
    
    await this.redis.set(this.KEY, JSON.stringify(activities));
  }

  async delete(id: string): Promise<void> {
    let activities = await this.findAll();
    activities = activities.filter(a => a.id !== id);
    await this.redis.set(this.KEY, JSON.stringify(activities));
  }
}

// ==========================================
// 2. REPOSITÓRIO DE FALLBACK (Dev Local)
// ==========================================
export class LocalFileActivityRepository implements IActivityRepository {
  private filePath = path.join(process.cwd(), 'local-db.json');

  private getDb(): Activity[] {
    if (!fs.existsSync(this.filePath)) return [];
    return JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
  }

  private saveDb(data: Activity[]) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  async findAll(): Promise<Activity[]> { return this.getDb(); }
  async findById(id: string): Promise<Activity | null> { return this.getDb().find(a => a.id === id) || null; }
  
  async save(activity: Activity): Promise<void> {
    const activities = this.getDb();
    const index = activities.findIndex(a => a.id === activity.id);
    if (index >= 0) activities[index] = { ...activity, updatedAt: new Date().toISOString() };
    else activities.push(activity);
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
  const redisUrl = process.env.REDIS_URL;
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction || redisUrl) {
    if (!redisUrl) {
      console.error("⚠️ ERRO CRÍTICO: Projeto em produção, mas REDIS_URL não configurada!");
    }
    return new StandardRedisActivityRepository(redisUrl as string);
  }
  
  return new LocalFileActivityRepository();
};
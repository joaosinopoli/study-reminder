export interface IWhatsAppService {
  sendMessage(phone: string, message: string): Promise<boolean>;
  checkConnection(): Promise<boolean>;
  getConnectionStatus(): Promise<'Conectado' | 'Desconectado'>;
  disconnect(): Promise<void>;
}

// ==========================================
// MOCK SERVICE (Para testes locais)
// ==========================================
export class WhatsAppMockService implements IWhatsAppService {
  async sendMessage(phone: string, message: string): Promise<boolean> {
    console.log(`\n[MOCK] Simulando envio para ${phone}...`);
    console.log(message);
    return true;
  }
  async checkConnection(): Promise<boolean> { return true; }
  async getConnectionStatus(): Promise<'Conectado' | 'Desconectado'> { return 'Conectado'; }
  async disconnect(): Promise<void> {}
}

// ==========================================
// CALLMEBOT SERVICE (Solução Serverless Gratuita)
// ==========================================
export class CallMeBotService implements IWhatsAppService {
  private apiKey = process.env.WHATSAPP_API_KEY;

  async sendMessage(phone: string, message: string): Promise<boolean> {
    if (!this.apiKey) {
      console.error('[CallMeBot] Erro: WHATSAPP_API_KEY não configurada.');
      return false;
    }

    try {
      // O CallMeBot exige que a mensagem seja encodada para URL (formato %20 para espaços, etc)
      const encodedMessage = encodeURIComponent(message);
      
      // O telefone deve conter o código do país, ex: +5511999999999
      const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`;

      const url = `https://api.callmebot.com/whatsapp.php?phone=${formattedPhone}&text=${encodedMessage}&apikey=${this.apiKey}`;

      const response = await fetch(url, {
        method: 'GET', // CallMeBot usa GET simples
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[CallMeBot] Falha ao enviar:', errorText);
        return false;
      }

      return true;
    } catch (error) {
      console.error('[CallMeBot] Exceção ao enviar mensagem:', error);
      return false;
    }
  }

  // Como é uma API HTTP simples e não um Socket, a conexão está sempre "disponível"
  async checkConnection(): Promise<boolean> {
    return !!this.apiKey;
  }

  async getConnectionStatus(): Promise<'Conectado' | 'Desconectado'> {
    return this.apiKey ? 'Conectado' : 'Desconectado';
  }

  async disconnect(): Promise<void> {
    // Não há sessão real para desconectar em HTTP puro
    console.log('[CallMeBot] Serviço não requer desconexão.');
  }
}

// ==========================================
// FACTORY
// ==========================================
export const getWhatsAppService = (): IWhatsAppService => {
  if (process.env.WHATSAPP_PROVIDER === 'callmebot') {
    return new CallMeBotService();
  }
  return new WhatsAppMockService();
};
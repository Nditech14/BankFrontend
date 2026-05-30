// lib/services/AppSettingsService.ts
import { HttpClient } from './HttpClient';

export class AppSettingsService extends HttpClient {
  private static instance: AppSettingsService;
  static getInstance() { return (this.instance ??= new AppSettingsService()); }

  async getGlobalCurrency(): Promise<{ code: string; symbol: string }> {
    const { data } = await this.http.get('/api/appsettings/currency');
    return data;
  }

  async getSupportedCurrencies(): Promise<{ code: string; symbol: string }[]> {
    const { data } = await this.http.get('/api/appsettings/currencies/supported');
    return data;
  }

  async setGlobalCurrency(currencyCode: string): Promise<{ success: boolean; message: string }> {
    try {
      const { data } = await this.http.put('/api/appsettings/currency', { currencyCode });
      return { success: true, message: data.message };
    } catch (err) { return { success: false, message: this.extractMessage(err) }; }
  }

  async setUserCurrency(userId: number, currencyCode: string): Promise<{ success: boolean; message: string }> {
    try {
      const { data } = await this.http.put('/api/appsettings/currency/user', { userId, currencyCode });
      return { success: true, message: data.message };
    } catch (err) { return { success: false, message: this.extractMessage(err) }; }
  }
}
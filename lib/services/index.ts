import { HttpClient } from './HttpClient';
import {
  User, Transaction, Notification,
  UserProfileResponse, TransactionResponse,
  NotificationResponse, AdminUserResponse,
} from '../models';

// ─── UserService ─────────────────────────────────────────────────────────────

export class UserService extends HttpClient {
  private static instance: UserService;
  private constructor() { super(); }
  static getInstance(): UserService {
    if (!UserService.instance) UserService.instance = new UserService();
    return UserService.instance;
  }

  async getProfile(): Promise<User> {
    const { data } = await this.http.get<UserProfileResponse>('/api/Users/profile');
    return User.fromApiResponse(data);
  }

  async getAllUsers(): Promise<AdminUserResponse[]> {
    const { data } = await this.http.get<AdminUserResponse[]>('/api/Users');
    return data;
  }

  /** Single PATCH — pass only the fields you want to change */
  async patchUser(userId: number, fields: {
    fullName?: string;
    balance?: number;
    dailyTransactionLimit?: number;
    isActive?: boolean;
    currencyCode?: string;
  }): Promise<{ success: boolean; message: string }> {
    try {
      const { data } = await this.http.patch(`/api/Users/${userId}`, fields);
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, message: this.extractMessage(err) };
    }
  }
}

// ─── TransactionService ───────────────────────────────────────────────────────

export class TransactionService extends HttpClient {
  private static instance: TransactionService;
  private constructor() { super(); }
  static getInstance(): TransactionService {
    if (!TransactionService.instance) TransactionService.instance = new TransactionService();
    return TransactionService.instance;
  }

  async transfer(
    recipientAccountNumber: string,
    recipientBank: string,
    amount: number,
    narration?: string
  ): Promise<{ success: boolean; message: string; transaction?: Transaction }> {
    try {
      const { data } = await this.http.post('/api/Transactions/transfer', {
        recipientAccountNumber, recipientBank, amount, narration,
      });
      return {
        success: true,
        message: data.message,
        transaction: data.transaction ? Transaction.fromApiResponse(data.transaction) : undefined,
      };
    } catch (err) { return { success: false, message: this.extractMessage(err) }; }
  }

  async getMyTransactions(): Promise<Transaction[]> {
    const { data } = await this.http.get<TransactionResponse[]>('/api/Transactions/my');
    return data.map(Transaction.fromApiResponse);
  }

  async getById(id: number): Promise<Transaction | null> {
    try {
      const { data } = await this.http.get<TransactionResponse>(`/api/Transactions/${id}`);
      return Transaction.fromApiResponse(data);
    } catch { return null; }
  }

  async getPending(): Promise<Transaction[]> {
    const { data } = await this.http.get<TransactionResponse[]>('/api/Transactions/pending');
    return data.map(Transaction.fromApiResponse);
  }

  async getAll(): Promise<Transaction[]> {
    const { data } = await this.http.get<TransactionResponse[]>('/api/Transactions/all');
    return data.map(Transaction.fromApiResponse);
  }

  async review(id: number, approve: boolean, declineReason?: string): Promise<{ success: boolean; message: string }> {
    try {
      const { data } = await this.http.put(`/api/Transactions/${id}/review`, { approve, declineReason });
      return { success: true, message: data.message };
    } catch (err) { return { success: false, message: this.extractMessage(err) }; }
  }
}

// ─── NotificationService ──────────────────────────────────────────────────────

export class NotificationService extends HttpClient {
  private static instance: NotificationService;
  private constructor() { super(); }
  static getInstance(): NotificationService {
    if (!NotificationService.instance) NotificationService.instance = new NotificationService();
    return NotificationService.instance;
  }

  async getAll(): Promise<Notification[]> {
    const { data } = await this.http.get<NotificationResponse[]>('/api/Notifications');
    return data.map(Notification.fromApiResponse);
  }

  async markRead(id: number): Promise<void> {
    await this.http.put(`/api/Notifications/${id}/read`);
  }

  async markAllRead(): Promise<void> {
    await this.http.put('/api/Notifications/read-all');
  }

  async getUnreadCount(): Promise<number> {
    const { data } = await this.http.get<{ count: number }>('/api/Notifications/unread-count');
    return data.count;
  }
}
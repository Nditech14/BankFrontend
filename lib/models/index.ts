export class User {
  constructor(
    public readonly id: number,
    public readonly fullName: string,
    public readonly email: string,
    public readonly phoneNumber: string,
    public readonly accountNumber: string,
    public readonly balance: number,
    public readonly dailyTransactionLimit: number,
    public readonly role: 'User' | 'Admin',
    public readonly createdAt: Date,
    public readonly currency?: string,
    public readonly currencySymbol?: string
  ) {}

  get isAdmin() { return this.role === 'Admin'; }

  get formattedBalance() {
    const currency = this.currency || 'NGN';
    return new Intl.NumberFormat('en-NG', { 
      style: 'currency', 
      currency: currency, 
      minimumFractionDigits: 2 
    }).format(this.balance);
  }

  get initials() {
    return this.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  static fromApiResponse(data: UserProfileResponse): User {
    return new User(
      data.id, 
      data.fullName, 
      data.email, 
      data.phoneNumber, 
      data.accountNumber,
      data.balance, 
      data.dailyTransactionLimit, 
      data.role as 'User' | 'Admin', 
      new Date(data.createdAt),
      data.currency,
      data.currencySymbol
    );
  }
}

export class Transaction {
  constructor(
    public readonly id: number,
    public readonly senderName: string,
    public readonly senderAccountNumber: string,
    public readonly recipientAccountNumber: string,
    public readonly recipientName: string,
    public readonly recipientBank: string,
    public readonly amount: number,
    public readonly narration: string | null,
    public readonly status: 'Pending' | 'Approved' | 'Declined',
    public readonly type: 'Transfer' | 'Deposit' | 'Withdrawal',
    public readonly declineReason: string | null,
    public readonly createdAt: Date,
    public readonly reviewedAt: Date | null,
    public readonly currency?: string,
    public readonly currencySymbol?: string
  ) {}

  get formattedAmount() {
    const currency = this.currency || 'NGN';
    return new Intl.NumberFormat('en-NG', { 
      style: 'currency', 
      currency: currency, 
      minimumFractionDigits: 2 
    }).format(this.amount);
  }

  get isPending()  { return this.status === 'Pending'; }
  get isApproved() { return this.status === 'Approved'; }
  get isDeclined() { return this.status === 'Declined'; }

  static fromApiResponse(data: TransactionResponse): Transaction {
    return new Transaction(
      data.id, 
      data.senderName, 
      data.senderAccountNumber,
      data.recipientAccountNumber, 
      data.recipientName, 
      data.recipientBank, 
      data.amount,
      data.narration, 
      data.status as 'Pending' | 'Approved' | 'Declined',
      data.type as 'Transfer' | 'Deposit' | 'Withdrawal', 
      data.declineReason,
      new Date(data.createdAt), 
      data.reviewedAt ? new Date(data.reviewedAt) : null,
      data.currency,
      data.currencySymbol
    );
  }
}

export class Notification {
  constructor(
    public readonly id: number,
    public readonly title: string,
    public readonly message: string,
    public readonly type: string,
    public readonly isRead: boolean,
    public readonly transactionId: number | null,
    public readonly createdAt: Date
  ) {}

  static fromApiResponse(data: NotificationResponse): Notification {
    return new Notification(
      data.id, 
      data.title, 
      data.message, 
      data.type,
      data.isRead, 
      data.transactionId, 
      new Date(data.createdAt)
    );
  }
}

export class AuthSession {
  constructor(
    public readonly token: string,
    public readonly userId: number,
    public readonly fullName: string,
    public readonly email: string,
    public readonly accountNumber: string,
    public readonly role: 'User' | 'Admin'
  ) {}

  get isAdmin() { return this.role === 'Admin'; }

  static fromApiResponse(data: AuthResponse): AuthSession {
    return new AuthSession(
      data.token, 
      data.userId, 
      data.fullName, 
      data.email,
      data.accountNumber, 
      data.role as 'User' | 'Admin'
    );
  }
}

// Request Interfaces for Admin Actions
export interface UpdateUsernameRequest {
  userId: number;
  fullName: string;
}

export interface UpdateUserCurrencyRequest {
  userId: number;
  currencyCode: string;
}

export interface SetBalanceRequest {
  userId: number;
  balance: number;
}

export interface SetTransactionLimitRequest {
  userId: number;
  dailyLimit: number;
}

// Currency related interfaces
export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
}

export interface SupportedCurrency {
  code: string;
  symbol: string;
}

export interface GlobalCurrencyResponse {
  code: string;
  symbol: string;
}

export interface SetGlobalCurrencyRequest {
  currencyCode: string;
}

// Response Interfaces
export interface UserProfileResponse { 
  id: number; 
  fullName: string; 
  email: string; 
  phoneNumber: string; 
  accountNumber: string; 
  balance: number; 
  dailyTransactionLimit: number; 
  role: string; 
  createdAt: string; 
  currency?: string;
  currencySymbol?: string;
}

export interface TransactionResponse { 
  id: number; 
  senderName: string; 
  senderAccountNumber: string; 
  recipientAccountNumber: string; 
  recipientName: string; 
  recipientBank: string; 
  amount: number; 
  narration: string | null; 
  status: string; 
  type: string; 
  declineReason: string | null; 
  createdAt: string; 
  reviewedAt: string | null; 
  currency?: string;
  currencySymbol?: string;
}

export interface NotificationResponse { 
  id: number; 
  title: string; 
  message: string; 
  type: string; 
  isRead: boolean; 
  transactionId: number | null; 
  createdAt: string; 
}

export interface AuthResponse { 
  token: string; 
  userId: number; 
  fullName: string; 
  email: string; 
  accountNumber: string; 
  role: string; 
}

export interface AdminUserResponse { 
  id: number; 
  fullName: string; 
  email: string; 
  accountNumber: string; 
  balance: number; 
  dailyTransactionLimit: number; 
  isActive: boolean; 
  role: string;
  currency?: string;
  currencySymbol?: string;
}

// API Response wrappers
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}
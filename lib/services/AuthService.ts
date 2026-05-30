import { HttpClient } from './HttpClient';
import { AuthSession, AuthResponse } from '@/lib/models';

export class AuthService extends HttpClient {
  private static instance: AuthService;
  private session: AuthSession | null = null;

  private constructor() { 
    super();
    // Load session from localStorage on initialization
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('auth_session');
      if (stored) {
        try {
          const data = JSON.parse(stored);
          this.session = new AuthSession(
            data.token, data.userId, data.fullName,
            data.email, data.accountNumber, data.role
          );
        } catch (e) {
          console.error('Failed to parse stored session', e);
        }
      }
    }
  }

  static getInstance(): AuthService {
    if (!AuthService.instance) AuthService.instance = new AuthService();
    return AuthService.instance;
  }

  async login(email: string, password: string): Promise<{ success: boolean; message: string; session?: AuthSession }> {
    try {
      const { data } = await this.http.post<AuthResponse>('/api/Auth/login', { email, password });
      const session = AuthSession.fromApiResponse(data);
      this.session = session;
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_session', JSON.stringify(session));
      }
      return { success: true, message: 'Login successful', session };
    } catch (err) {
      return { success: false, message: this.extractMessage(err) };
    }
  }

  async register(fullName: string, email: string, phoneNumber: string, password: string): Promise<{ success: boolean; message: string }> {
    try {
      await this.http.post('/api/Auth/register', { fullName, email, phoneNumber, password });
      return { success: true, message: 'Registration successful. Please verify OTP.' };
    } catch (err) {
      return { success: false, message: this.extractMessage(err) };
    }
  }

  async verifyOtp(email: string, otpCode: string): Promise<{ success: boolean; message: string; session?: AuthSession }> {
    try {
      const { data } = await this.http.post<AuthResponse>('/api/Auth/verify-otp', { email, otpCode });
      const session = AuthSession.fromApiResponse(data);
      this.session = session;
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_session', JSON.stringify(session));
      }
      return { success: true, message: 'Email verified successfully', session };
    } catch (err) {
      return { success: false, message: this.extractMessage(err) };
    }
  }

  logout(): void {
    this.session = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_session');
    }
  }

  getSession(): AuthSession | null {
    return this.session;
  }

  isAuthenticated(): boolean {
    return this.session !== null;
  }

  isAdmin(): boolean {
    return this.session?.role === 'Admin';
  }
}

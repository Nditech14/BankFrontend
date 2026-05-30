import axios, { AxiosInstance } from 'axios';
import https from 'https';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'https://localhost:7000';

export abstract class HttpClient {
  protected readonly http: AxiosInstance;

  constructor(baseURL: string = API_BASE) {
    this.http = axios.create({
      baseURL,
      httpsAgent: new https.Agent({
        rejectUnauthorized: process.env.NODE_ENV === 'production'
      })
    });

    this.http.interceptors.request.use((config) => {
      if (typeof window !== 'undefined') {
        const raw = localStorage.getItem('auth_session');
        const token = raw ? JSON.parse(raw).token : null;
        if (token) config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.http.interceptors.response.use(
      (res) => res,
      (err) => {
        if (err.response?.status === 401 && typeof window !== 'undefined') {
          localStorage.removeItem('auth_session');
          window.location.href = '/login';
        }
        return Promise.reject(err);
      }
    );
  }

  protected extractMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
      return err.response?.data?.message ?? err.message;
    }
    return 'An unexpected error occurred.';
  }
}
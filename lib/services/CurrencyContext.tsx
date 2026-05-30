'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { AppSettingsService } from '@/lib/services/AppSettingsService';

export interface CurrencyInfo { code: string; symbol: string }

const CurrencyContext = createContext<CurrencyInfo>({ code: 'NGN', symbol: '₦' });

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyInfo>({ code: 'NGN', symbol: '₦' });

  useEffect(() => {
    AppSettingsService.getInstance()
      .getGlobalCurrency()
      .then(c => setCurrency(c))
      .catch(() => {});
  }, []);

  return <CurrencyContext.Provider value={currency}>{children}</CurrencyContext.Provider>;
}

export const useCurrency = () => useContext(CurrencyContext);

/** Tiny helper — use this everywhere instead of the hardcoded ₦ fmt */
export function fmtCurrency(symbol: string, amount: number) {
  return `${symbol}${amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;
}
import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import { Currency } from '../types';
import { CURRENCY_SYMBOLS, CURRENCY_CONVERSION_RATES } from '../constants';

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency, fromAdmin?: boolean) => void;
  formatCurrency: (amount: number, options?: Intl.NumberFormatOptions) => string;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currency: Currency.USD,
  setCurrency: () => {},
  formatCurrency: (amount) => `$${amount.toLocaleString()}`,
});

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<Currency>(() => {
    const savedCurrency = localStorage.getItem('currency');
    return (savedCurrency && Object.values(Currency).includes(savedCurrency as Currency))
      ? savedCurrency as Currency
      : Currency.USD;
  });

  useEffect(() => {
    localStorage.setItem('currency', currency);
  }, [currency]);

  useEffect(() => {
    const handleAdminSync = (e: Event) => {
      const detail = (e as CustomEvent<{ defaultCurrency?: Currency }>).detail;
      if (!detail?.defaultCurrency || !Object.values(Currency).includes(detail.defaultCurrency)) return;
      const userLocked = localStorage.getItem('currency_user_override') === '1';
      if (!userLocked) {
        setCurrencyState(detail.defaultCurrency);
      }
    };
    window.addEventListener('afriestate-admin-localization-sync', handleAdminSync);
    return () => window.removeEventListener('afriestate-admin-localization-sync', handleAdminSync);
  }, []);

  const setCurrency = (newCurrency: Currency, fromAdmin = false) => {
    if (!fromAdmin) {
      localStorage.setItem('currency_user_override', '1');
    } else {
      localStorage.removeItem('currency_user_override');
    }
    setCurrencyState(newCurrency);
  };

  const formatCurrency = useMemo(() => (amount: number, options: Intl.NumberFormatOptions = {}) => {
    const rate = CURRENCY_CONVERSION_RATES[currency] || 1;
    const symbol = CURRENCY_SYMBOLS[currency] || '$';
    const convertedAmount = amount * rate;
    
    const formatter = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
        ...options,
    });
    
    return `${symbol}${formatter.format(convertedAmount)}`;
  }, [currency]);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);

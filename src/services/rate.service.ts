import { http } from '@/lib/api-client';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T | null;
}

export type ExchangeRatesMap = Record<string, number>;

export const rateService = {
  getRates: async (): Promise<ExchangeRatesMap> => {
    try {
      const res = await http.get<ApiResponse<ExchangeRatesMap>>('/rates');
      if (res.data && Object.keys(res.data).length > 0) {
        return res.data;
      }
    } catch {
      // Fallback directly to frankfurter API if backend is temporarily unreachable
      try {
        const response = await fetch('https://api.frankfurter.dev/v2/rates?base=USD');
        if (response.ok) {
          const json = (await response.json()) as Array<{ quote: string; rate: number }>;
          const map: ExchangeRatesMap = { USD: 1.0 };
          if (Array.isArray(json)) {
            for (const item of json) {
              if (item.quote && item.rate) {
                map[item.quote.toUpperCase()] = item.rate;
              }
            }
          }
          return map;
        }
      } catch {
        // Fallback default
      }
    }
    return { USD: 1.0 };
  },
};

export function convertToUsd(
  amount: number,
  fromCurrency: string,
  rates: ExchangeRatesMap = {}
): number {
  if (!amount || Number.isNaN(amount)) return 0;
  const currency = fromCurrency?.trim()?.toUpperCase() || 'USD';
  if (currency === 'USD') return amount;

  const rate = rates[currency];
  if (!rate || rate <= 0) {
    return amount;
  }
  return amount / rate;
}

export function convert(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: ExchangeRatesMap = {}
): number {
  if (!amount || Number.isNaN(amount)) return 0;
  const fromCode = fromCurrency?.trim()?.toUpperCase() || 'USD';
  const toCode = toCurrency?.trim()?.toUpperCase() || 'USD';

  // If same currency, return as-is
  if (fromCode === toCode) {
    return amount;
  }

  // Convert to USD first (if not already USD)
  const amountInUSD = fromCode === 'USD' ? amount : convertToUsd(amount, fromCurrency, rates);

  // Convert from USD to target currency
  if (toCode === 'USD') {
    return amountInUSD;
  }

  const targetRate = rates[toCode];
  if (!targetRate || targetRate <= 0) {
    return amountInUSD; // Default to USD if target currency unknown
  }

  return amountInUSD * targetRate;
}


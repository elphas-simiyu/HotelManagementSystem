import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const ConfigContext = createContext({ currency: 'NGN', money: (v) => v });

export function ConfigProvider({ children }) {
  const [currency, setCurrency] = useState('NGN');
  const [expiryMinutes, setExpiryMinutes] = useState(30);

  useEffect(() => {
    api.get('/config').then((r) => { setCurrency(r.data.data.currency); setExpiryMinutes(r.data.data.expiryMinutes); }).catch(() => {});
  }, []);

  const value = useMemo(() => {
    const fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 });
    return { currency, expiryMinutes, money: (v) => fmt.format(Number(v || 0)) };
  }, [currency, expiryMinutes]);

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export const useConfig = () => useContext(ConfigContext);

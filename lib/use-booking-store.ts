'use client';
import { useEffect, useState } from 'react';
import { createSeedStore, readStore, subscribeStore, type StoreData } from './booking-store';

export function useBookingStore() {
  const [data, setData] = useState<StoreData>(() => createSeedStore());
  useEffect(() => {
    const refresh = () => setData(readStore());
    refresh();
    return subscribeStore(refresh);
  }, []);
  return data;
}

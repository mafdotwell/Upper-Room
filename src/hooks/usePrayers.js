import { useState, useEffect } from 'react';
import { prayerService } from '../services/prayer.service';

export const usePrayers = (userId) => {
  const [prayers, setPrayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const unsubscribe = prayerService.subscribeToPrayers(userId, (prayers) => {
      setPrayers(prayers);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  return { prayers, loading };
};
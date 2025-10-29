import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot
} from 'firebase/firestore';
import { db } from './firebase';

export const prayerService = {
  // Create a new prayer
  async createPrayer(userId, prayerData) {
    try {
      const prayerId = Date.now().toString();
      const prayerRef = doc(db, 'users', userId, 'prayers', prayerId);
      
      const prayer = {
        ...prayerData,
        id: prayerId,
        userId,
        timestamp: Date.now(),
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      await setDoc(prayerRef, prayer);
      return prayer;
    } catch (error) {
      console.error('Create prayer error:', error);
      throw error;
    }
  },

  // Get all prayers for a user
  async getUserPrayers(userId) {
    try {
      const prayersRef = collection(db, 'users', userId, 'prayers');
      const q = query(prayersRef, orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Get prayers error:', error);
      throw error;
    }
  },

  // Get single prayer
  async getPrayer(userId, prayerId) {
    try {
      const prayerRef = doc(db, 'users', userId, 'prayers', prayerId);
      const docSnap = await getDoc(prayerRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (error) {
      console.error('Get prayer error:', error);
      throw error;
    }
  },

  // Update prayer
  async updatePrayer(userId, prayerId, updates) {
    try {
      const prayerRef = doc(db, 'users', userId, 'prayers', prayerId);
      await updateDoc(prayerRef, {
        ...updates,
        updatedAt: Date.now()
      });
    } catch (error) {
      console.error('Update prayer error:', error);
      throw error;
    }
  },

  // Delete prayer
  async deletePrayer(userId, prayerId) {
    try {
      const prayerRef = doc(db, 'users', userId, 'prayers', prayerId);
      await deleteDoc(prayerRef);
    } catch (error) {
      console.error('Delete prayer error:', error);
      throw error;
    }
  },

  // Add prayer session
  async addPrayerSession(userId, prayerId, sessionData) {
    try {
      const prayerRef = doc(db, 'users', userId, 'prayers', prayerId);
      const prayerDoc = await getDoc(prayerRef);
      
      if (prayerDoc.exists()) {
        const prayer = prayerDoc.data();
        const sessions = prayer.sessions || [];
        sessions.push({
          ...sessionData,
          timestamp: Date.now()
        });

        await updateDoc(prayerRef, {
          sessions,
          updatedAt: Date.now()
        });
      }
    } catch (error) {
      console.error('Add session error:', error);
      throw error;
    }
  },

  // Toggle prayer status
  async togglePrayerStatus(userId, prayerId) {
    try {
      const prayerRef = doc(db, 'users', userId, 'prayers', prayerId);
      const prayerDoc = await getDoc(prayerRef);
      
      if (prayerDoc.exists()) {
        const prayer = prayerDoc.data();
        const newStatus = prayer.status === 'ongoing' ? 'answered' : 'ongoing';
        
        await updateDoc(prayerRef, {
          status: newStatus,
          answeredDate: newStatus === 'answered' ? Date.now() : null,
          updatedAt: Date.now()
        });
      }
    } catch (error) {
      console.error('Toggle status error:', error);
      throw error;
    }
  },

  // Listen to prayers in real-time
  subscribeToPrayers(userId, callback) {
    const prayersRef = collection(db, 'users', userId, 'prayers');
    const q = query(prayersRef, orderBy('timestamp', 'desc'));
    
    return onSnapshot(q, (snapshot) => {
      const prayers = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(prayers);
    });
  }
};
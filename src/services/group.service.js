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
  arrayUnion,
  arrayRemove,
  onSnapshot
} from 'firebase/firestore';
import { db } from './firebase';

export const groupService = {
  // Create a new group
  async createGroup(userId, groupName, userName) {
    try {
      const groupId = Date.now().toString();
      const groupRef = doc(db, 'groups', groupId);
      
      const group = {
        id: groupId,
        name: groupName,
        createdBy: userId,
        creatorName: userName,
        members: [userId],
        participants: [],
        prayers: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      await setDoc(groupRef, group);
      return group;
    } catch (error) {
      console.error('Create group error:', error);
      throw error;
    }
  },

  // Get all groups
  async getAllGroups() {
    try {
      const groupsRef = collection(db, 'groups');
      const snapshot = await getDocs(groupsRef);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Get groups error:', error);
      throw error;
    }
  },

  // Get single group
  async getGroup(groupId) {
    try {
      const groupRef = doc(db, 'groups', groupId);
      const docSnap = await getDoc(groupRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (error) {
      console.error('Get group error:', error);
      throw error;
    }
  },

  // Join group
  async joinGroup(groupId, userId) {
    try {
      const groupRef = doc(db, 'groups', groupId);
      await updateDoc(groupRef, {
        members: arrayUnion(userId),
        updatedAt: Date.now()
      });
    } catch (error) {
      console.error('Join group error:', error);
      throw error;
    }
  },

  // Leave group
  async leaveGroup(groupId, userId) {
    try {
      const groupRef = doc(db, 'groups', groupId);
      await updateDoc(groupRef, {
        members: arrayRemove(userId),
        updatedAt: Date.now()
      });
    } catch (error) {
      console.error('Leave group error:', error);
      throw error;
    }
  },

  // Join prayer room
  async joinPrayerRoom(groupId, participant) {
    try {
      const groupRef = doc(db, 'groups', groupId);
      const groupDoc = await getDoc(groupRef);
      
      if (groupDoc.exists()) {
        const group = groupDoc.data();
        const participants = group.participants || [];
        
        // Check if already in room
        const exists = participants.find(p => p.uid === participant.uid);
        if (!exists) {
          participants.push({
            ...participant,
            joinedAt: Date.now()
          });

          await updateDoc(groupRef, {
            participants,
            updatedAt: Date.now()
          });
        }
      }
    } catch (error) {
      console.error('Join room error:', error);
      throw error;
    }
  },

  // Leave prayer room
  async leavePrayerRoom(groupId, userId) {
    try {
      const groupRef = doc(db, 'groups', groupId);
      const groupDoc = await getDoc(groupRef);
      
      if (groupDoc.exists()) {
        const group = groupDoc.data();
        const participants = (group.participants || []).filter(p => p.uid !== userId);

        await updateDoc(groupRef, {
          participants,
          updatedAt: Date.now()
        });
      }
    } catch (error) {
      console.error('Leave room error:', error);
      throw error;
    }
  },

  // Send message to room
  async sendMessage(roomId, message) {
    try {
      const messageId = Date.now().toString();
      const messageRef = doc(db, 'rooms', roomId, 'messages', messageId);
      
      await setDoc(messageRef, {
        ...message,
        id: messageId,
        timestamp: Date.now()
      });
    } catch (error) {
      console.error('Send message error:', error);
      throw error;
    }
  },

  // Get room messages
  async getRoomMessages(roomId) {
    try {
      const messagesRef = collection(db, 'rooms', roomId, 'messages');
      const q = query(messagesRef, orderBy('timestamp', 'asc'));
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Get messages error:', error);
      throw error;
    }
  },

  // Subscribe to room messages
  subscribeToMessages(roomId, callback) {
    const messagesRef = collection(db, 'rooms', roomId, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'asc'));
    
    return onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(messages);
    });
  },

  // Subscribe to group updates
  subscribeToGroup(groupId, callback) {
    const groupRef = doc(db, 'groups', groupId);
    
    return onSnapshot(groupRef, (doc) => {
      if (doc.exists()) {
        callback({ id: doc.id, ...doc.data() });
      }
    });
  }
};
import * as SecureStore from 'expo-secure-store';
import { Entry, RefreshCounter, PersonaId } from '../types';

const ENTRIES_KEY = 'journal_entries';
const REFRESH_COUNTERS_KEY = 'refresh_counters';

export const StorageService = {
  // Journal Entries
  async saveEntry(entry: Entry): Promise<void> {
    try {
      const existingEntries = await this.getEntries();
      const updatedEntries = [...existingEntries, entry];
      await SecureStore.setItemAsync(ENTRIES_KEY, JSON.stringify(updatedEntries));
    } catch (error) {
      console.error('Error saving entry:', error);
      throw error;
    }
  },

  async getEntries(): Promise<Entry[]> {
    try {
      const entriesJson = await SecureStore.getItemAsync(ENTRIES_KEY);
      return entriesJson ? JSON.parse(entriesJson) : [];
    } catch (error) {
      console.error('Error getting entries:', error);
      return [];
    }
  },

  // Refresh Counters
  async incrementRefreshCounter(personaId: PersonaId): Promise<number> {
    try {
      const counters = await this.getRefreshCounters();
      const today = new Date().toDateString();
      
      const existingCounter = counters.find(
        c => c.personaId === personaId && c.date === today
      );

      if (existingCounter) {
        existingCounter.count += 1;
      } else {
        counters.push({
          personaId,
          date: today,
          count: 1
        });
      }

      await SecureStore.setItemAsync(REFRESH_COUNTERS_KEY, JSON.stringify(counters));
      return existingCounter ? existingCounter.count : 1;
    } catch (error) {
      console.error('Error incrementing refresh counter:', error);
      throw error;
    }
  },

  async getRefreshCount(personaId: PersonaId): Promise<number> {
    try {
      const counters = await this.getRefreshCounters();
      const today = new Date().toDateString();
      
      const counter = counters.find(
        c => c.personaId === personaId && c.date === today
      );

      return counter ? counter.count : 0;
    } catch (error) {
      console.error('Error getting refresh count:', error);
      return 0;
    }
  },

  async getRefreshCounters(): Promise<RefreshCounter[]> {
    try {
      const countersJson = await SecureStore.getItemAsync(REFRESH_COUNTERS_KEY);
      return countersJson ? JSON.parse(countersJson) : [];
    } catch (error) {
      console.error('Error getting refresh counters:', error);
      return [];
    }
  },

  // Cleanup old refresh counters (keep only last 7 days)
  async cleanupOldCounters(): Promise<void> {
    try {
      const counters = await this.getRefreshCounters();
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const filteredCounters = counters.filter(counter => {
        const counterDate = new Date(counter.date);
        return counterDate >= sevenDaysAgo;
      });

      await SecureStore.setItemAsync(REFRESH_COUNTERS_KEY, JSON.stringify(filteredCounters));
    } catch (error) {
      console.error('Error cleaning up old counters:', error);
    }
  }
};

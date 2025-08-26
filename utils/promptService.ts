import { promptBank } from '../data/prompts';
import { PersonaId, Prompt } from '../types';
import { StorageService } from './storage';

export const PromptService = {
  async getRandomPrompt(personaId: PersonaId): Promise<Prompt> {
    const prompts = promptBank[personaId];
    const randomIndex = Math.floor(Math.random() * prompts.length);
    const promptText = prompts[randomIndex];
    
    return {
      id: `${personaId}_${Date.now()}_${randomIndex}`,
      personaId,
      text: promptText,
      date: new Date().toISOString(),
    };
  },

  async canRefreshPrompt(personaId: PersonaId): Promise<boolean> {
    const currentCount = await StorageService.getRefreshCount(personaId);
    return currentCount < 3;
  },

  async refreshPrompt(personaId: PersonaId): Promise<{ prompt: Prompt | null; count: number }> {
    const canRefresh = await this.canRefreshPrompt(personaId);
    
    if (!canRefresh) {
      const count = await StorageService.getRefreshCount(personaId);
      return { prompt: null, count };
    }

    const newCount = await StorageService.incrementRefreshCounter(personaId);
    const prompt = await this.getRandomPrompt(personaId);
    
    return { prompt, count: newCount };
  },

  async getRemainingRefreshes(personaId: PersonaId): Promise<number> {
    const currentCount = await StorageService.getRefreshCount(personaId);
    return Math.max(0, 3 - currentCount);
  },

  // Get initial prompt for a persona (doesn't count towards refresh limit)
  async getInitialPrompt(personaId: PersonaId): Promise<Prompt> {
    return this.getRandomPrompt(personaId);
  }
};

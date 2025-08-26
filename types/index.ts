export type PersonaId = 'child' | 'pre-teen' | 'young_adult';

export interface Persona {
  id: PersonaId;
  name: string;
  age: number;
  description: string;
  avatar: string; // emoji or avatar component reference
}

export interface Prompt {
  id: string;
  personaId: PersonaId;
  text: string;
  date: string;
}

export interface Entry {
  id: string;
  personaId: PersonaId;
  promptId: string;
  promptText: string;
  date: string;
  responseText: string;
}

export interface RefreshCounter {
  personaId: PersonaId;
  date: string;
  count: number;
}

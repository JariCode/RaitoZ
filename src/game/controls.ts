import type { RaitoMove } from './fighters/Raito';

export interface Control {
  move: RaitoMove;
  label: string; // text on the game button
  name: string; // move name on the landing page, \u00AD = allowed hyphenation point
  code: string; // KeyboardEvent.code of the key
  keyLabel: string;
  tone: 'red' | 'light';
}

/* Moves that work in the game. The game buttons and the landing page controls are read from here. */
export const CONTROLS: Control[] = [
  { move: 'punch', label: 'Lyö', name: 'Lyönti', code: 'KeyJ', keyLabel: 'J', tone: 'red' },
  { move: 'kick', label: 'Potkaise', name: 'Suora potku', code: 'KeyK', keyLabel: 'K', tone: 'light' },
];

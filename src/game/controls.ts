import type { RaitoMove } from './fighters/Raito';

export interface Control {
  move: RaitoMove;
  label: string; // text on the game button
  name: string; // move name on the landing page, \u00AD = allowed hyphenation point
  code: string; // KeyboardEvent.code of the key
  keyLabel: string;
  tone: 'red' | 'light';
}

/* Directions: the letter key and the arrow key do the same thing */
export interface Direction {
  id: 'left' | 'up' | 'down' | 'right';
  name: string;
  codes: string[]; // KeyboardEvent.code of the keys
  keyLabel: string;
  turn: number; // rotation of the arrow on the button, in degrees
}

export const DIRECTIONS: Direction[] = [
  { id: 'left', name: 'Vasemmalle', codes: ['KeyA', 'ArrowLeft'], keyLabel: 'A', turn: -90 },
  { id: 'up', name: 'Hyppy', codes: ['KeyW', 'ArrowUp'], keyLabel: 'W', turn: 0 },
  { id: 'down', name: 'Kyykky', codes: ['KeyS', 'ArrowDown'], keyLabel: 'S', turn: 180 },
  { id: 'right', name: 'Oikealle', codes: ['KeyD', 'ArrowRight'], keyLabel: 'D', turn: 90 },
];

/* Blocking works as long as the key or button is held */
export const GUARD = {
  id: 'guard',
  label: 'Torju',
  name: 'Torjunta',
  code: 'Space',
  keyLabel: 'Väli',
} as const;

/* Moves that work in the game. The game buttons and the landing page controls are read from here. */
export const CONTROLS: Control[] = [
  { move: 'punch', label: 'Lyö', name: 'Lyönti', code: 'KeyJ', keyLabel: 'J', tone: 'red' },
  { move: 'kick', label: 'Potkaise', name: 'Suora potku', code: 'KeyK', keyLabel: 'K', tone: 'light' },
];

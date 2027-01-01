const KEY = 'raitoz-kumite';

export interface SaveGame {
  version: 1;
  beaten: number; // number of beaten opponents, also the zero-based index of the next opponent
}

/* Returns null if there is no save, it is broken or the browser blocks storage */
export function loadGame(): SaveGame | null {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (typeof data !== 'object' || data === null) return null;
    const { version, beaten } = data as Partial<SaveGame>;
    if (version !== 1 || typeof beaten !== 'number' || !Number.isInteger(beaten) || beaten < 0) return null;
    return { version, beaten };
  } catch {
    return null;
  }
}

export function saveGame(beaten: number) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, beaten } satisfies SaveGame));
  } catch {
    // storage is full or blocked: the game continues without saving
  }
}

export function clearGame() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // storage is blocked, so there is nothing to remove
  }
}

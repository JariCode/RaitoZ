import { useMemo } from 'react';
import { versusScenes } from '../../cutscenes/versus';
import type { Opponent } from '../../game/fighters/opponents';
import { CutscenePlayer } from '../cutscene/CutscenePlayer';

interface Props {
  opponent: Opponent;
  onEnd: () => void; // the introduction ended or was skipped
}

export function VersusScreen({ opponent, onEnd }: Props) {
  const scenes = useMemo(() => versusScenes(opponent), [opponent]);
  const label = `Ottelun esittely: RaitoZ vastaan ${opponent.name}${opponent.style ? `, ${opponent.style.toLowerCase()}` : ''}.`;

  return <CutscenePlayer scenes={scenes} label={label} hold={0} skipTop onEnd={onEnd} />;
}

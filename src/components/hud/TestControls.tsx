import { OPPONENTS } from '../../game/fighters/opponents';
import './TestControls.css';

/* Test buttons for the opponents' moves, only in development mode */
const MOVES: Record<string, [move: string, label: string][]> = {
  'Rauta-Rane': [
    ['combo', 'Suorat'],
    ['hookLead', 'Sivukoukku, etukäsi'],
    ['hookRear', 'Sivukoukku, takakäsi'],
    ['upperLead', 'Alakoukku, etukäsi'],
    ['upperRear', 'Alakoukku, takakäsi'],
    ['hit', 'RaitoZ lyö'],
  ],
  Haneul: [
    ['front', 'Etupotku'],
    ['side', 'Sivupotku'],
    ['round', 'Kiertopotku'],
    ['back', 'Takapotku'],
    ['axe', 'Kirvespotku'],
    ['jump', 'Hyppypotku'],
    ['jab', 'Heikko lyönti'],
    ['hit', 'RaitoZ potkaisee'],
  ],
};

interface Props {
  opponent: number;
  onOpponent: (opponent: number) => void;
  onIntro: () => void;
  onMove: (move: string) => void;
}

export function TestControls({ opponent, onOpponent, onIntro, onMove }: Props) {
  return (
    <nav className="test-controls" aria-label="Testinapit">
      {OPPONENTS.map(
        (o, i) =>
          o.create && (
            <button key={o.name} type="button" aria-pressed={i === opponent} onClick={() => onOpponent(i)}>
              {o.name}
            </button>
          ),
      )}
      <button type="button" onClick={onIntro}>
        Esittely
      </button>
      <i />
      {MOVES[OPPONENTS[opponent]?.name]?.map(([move, label]) => (
        <button key={move} type="button" onClick={() => onMove(move)}>
          {label}
        </button>
      ))}
    </nav>
  );
}

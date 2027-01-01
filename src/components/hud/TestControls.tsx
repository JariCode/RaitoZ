import { OPPONENTS } from '../../game/fighters/opponents';
import type { RaitoMove } from '../../game/fighters/Raito';
import './TestControls.css';

/* Test buttons for the moves, only in development mode */
const RAITO_MOVES: [move: RaitoMove, label: string][] = [
  ['punch', 'suora'],
  ['hook', 'koukku'],
  ['kick', 'etupotku'],
  ['side', 'sivupotku'],
  ['round', 'kiertopotku'],
  ['jump', 'hyppypotku'],
  ['throw', 'heitto'],
  ['lock', 'käsilukko'],
  ['wrestle', 'paini'],
  ['choke', 'kuristus'],
];
const MOVES: Record<string, [move: string, label: string][]> = {
  'Rauta-Rane': [
    ['combo', 'Suorat'],
    ['hookLead', 'Sivukoukku, etukäsi'],
    ['hookRear', 'Sivukoukku, takakäsi'],
    ['upperLead', 'Alakoukku, etukäsi'],
    ['upperRear', 'Alakoukku, takakäsi'],
  ],
  Haneul: [
    ['front', 'Etupotku'],
    ['side', 'Sivupotku'],
    ['round', 'Kiertopotku'],
    ['back', 'Takapotku'],
    ['axe', 'Kirvespotku'],
    ['jump', 'Hyppypotku'],
    ['jab', 'Heikko lyönti'],
  ],
  Kuroda: [
    ['oi', 'Askellyönti'],
    ['gyaku', 'Vastalyönti'],
    ['ura', 'Rystylyönti'],
    ['shuto', 'Käden syrjä'],
    ['mae', 'Etupotku'],
    ['yoko', 'Sivupotku'],
    ['barai', 'Jalkapyyhkäisy'],
    ['kirves', 'Kirvespotku (hidas)'],
    ['uke', 'RaitoZ lyö'],
    ['hit', 'RaitoZ potkaisee'],
  ],
  Long: [
    ['chain', 'Lyöntisarja'],
    ['claw', 'Tiikerin kynnet'],
    ['crane', 'Kurjen potku'],
    ['sweep', 'Matala pyyhkäisy'],
    ['palm', 'Kaksoiskämmen'],
    ['hit', 'RaitoZ potkaisee'],
  ],
  Karhu: [
    ['reverseLift', 'Nosto matosta ja heitto'],
    ['slam', 'Nosto ja paiskaus'],
    ['suplex', 'Karhunhalaus ja heitto'],
    ['pin', 'Kaato ja selätys'],
    ['tackle', 'Olkapäätaklaus'],
    ['swing', 'Lyönti (heikko)'],
    ['hit', 'RaitoZ potkaisee'],
  ],
  Bento: [
    ['compasso', 'Pyörivä kantapääpotku'],
    ['batido', 'Potku käsien varassa'],
    ['martelo', 'Korkea kiertopotku'],
    ['front', 'Etupotku'],
    ['sweep', 'Jalkapyyhkäisy'],
    ['dodge', 'Kärrynpyöräväistö'],
    ['weak', 'Lyönti (heikko)'],
    ['hit', 'RaitoZ potkaisee'],
  ],
  Aoi: [
    ['outerReap', 'Ulkoniitto ja sidonta'],
    ['shoulderThrow', 'Olkaheitto'],
    ['armlock', 'Olkaheitto ja jujigatame'],
    ['circleThrow', 'Ympyräheitto'],
    ['weak', 'Potku (heikko)'],
    ['hit', 'RaitoZ potkaisee'],
  ],
  Iwao: [
    ['palms', 'Kämmensarja'],
    ['charge', 'Rynnäkkö'],
    ['lift', 'Nosto vyöstä ja pudotus'],
    ['slap', 'Hidas läimäys'],
    ['hit', 'RaitoZ potkaisee vatsaan'],
    ['leg', 'RaitoZ potkaisee jalkaan'],
  ],
  Singha: [
    ['teep', 'Etupotku'],
    ['low', 'Potku reiteen'],
    ['round', 'Potku kylkeen'],
    ['high', 'Potku päähän'],
    ['sweep', 'Pyyhkäisy'],
    ['cross', 'Suora'],
    ['upper', 'Yläkoukku'],
    ['elbow', 'Kyynärpää'],
    ['knee', 'Hyppypolvi'],
    ['clinch', 'Niskaote ja polvet'],
    ['hit', 'RaitoZ potkaisee'],
  ],
  Kiri: [
    ['smoke', 'Savupommi ja isku takaa'],
    ['dive', 'Syöksypotku ylhäältä'],
    ['hands', 'Käsisyrjäsarja'],
    ['slide', 'Liukupotku'],
    ['dodge', 'RaitoZ potkaisee ja Kiri katoaa'],
    ['guess', 'RaitoZ arvaa paikan ja potkaisee'],
  ],
  Cobra: [
    ['takedown', 'Alasvienti ja lyönnit'],
    ['armBar', 'Jujigatame'],
    ['keyLock', 'Udegarami'],
    ['triangle', 'Kolmiokuristus'],
    ['rearChoke', 'Kuristus takaa'],
    ['ankleLock', 'Jalkalukko'],
    ['jab', 'Suora (heikko)'],
    ['hit', 'RaitoZ potkaisee'],
  ],
  Varjo: [
    ['combo', 'Suorat ja yläkoukku'],
    ['teep', 'Etupotku'],
    ['low', 'Potku reiteen'],
    ['round', 'Potku kylkeen'],
    ['high', 'Potku päähän'],
    ['knee', 'Hyppypolvi'],
    ['shoulderThrow', 'Olkaheitto'],
    ['takedown', 'Paini ja lyönnit'],
    ['armBar', 'Jujigatame'],
    ['keyLock', 'Udegarami'],
    ['triangle', 'Kolmiokuristus'],
    ['rearChoke', 'Kuristus takaa'],
    ['ankleLock', 'Jalkalukko'],
    ['hit', 'RaitoZ potkaisee'],
  ],
};

interface Props {
  opponent: number;
  onOpponent: (opponent: number) => void;
  onIntro: () => void;
  onMove: (move: string) => void;
  onAction: (move: RaitoMove) => void;
}

export function TestControls({ opponent, onOpponent, onIntro, onMove, onAction }: Props) {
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
      <i />
      {RAITO_MOVES.map(([move, label]) => (
        <button key={move} type="button" onClick={() => onAction(move)}>
          RaitoZ: {label}
        </button>
      ))}
    </nav>
  );
}

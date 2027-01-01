import { CONTROLS, DIRECTIONS, GUARD } from '../../game/controls';

export function Controls() {
  return (
    <section className="band" id="keys">
      <div className="in">
        <div>
          <h2>Ohjaus</h2>
          <p>
            Myös nuolinäppäimet liikuttavat hahmoa. Puhelimella samat liikkeet ovat nappeina ruudun
            alareunassa.
          </p>
        </div>
        <dl>
          {[...DIRECTIONS, ...CONTROLS, GUARD].map((c) => (
            <div key={c.keyLabel}>
              <dt>
                <kbd>{c.keyLabel}</kbd>
              </dt>
              <dd>{c.name}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

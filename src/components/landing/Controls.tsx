import { CONTROLS } from '../../game/controls';

export function Controls() {
  return (
    <section className="band" id="keys">
      <div className="in">
        <div>
          <h2>Ohjaus</h2>
          <p>Puhelimella samat liikkeet ovat nappeina ruudun alareunassa.</p>
        </div>
        <dl>
          {CONTROLS.map((c) => (
            <div key={c.move}>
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

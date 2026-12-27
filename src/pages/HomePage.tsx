type HomePageProps = {
  onOpen: (route: string) => void
}

const CARDS = [
  {
    route: 'sinus',
    title: 'Sinussignaal & wisselspanning',
    text: 'Frequentie, periode, hoeksnelheid, topwaarde, effectieve waarde en faseverschuiving.',
  },
  {
    route: 'rlc',
    title: 'Reactantie, impedantie & RLC',
    text: 'XL, XC, serie- en parallel-impedantie, fasehoek, resonantie, fasors en impedantiedriehoek.',
  },
  {
    route: 'vermogen',
    title: 'AC-vermogen & arbeidsfactor',
    text: 'P, Q, S, cos φ, vermogensdriehoek en condensatorberekening voor cos φ-compensatie.',
  },
  {
    route: 'driefasen',
    title: 'Driefasennetten',
    text: 'Ster Y en driehoek Δ: lijn- en fasespanning, stromen en driefasenvermogen.',
  },
  {
    route: 'formularium',
    title: 'Doorzoekbaar formularium',
    text: 'Alle formules uit het Formularium Elektriciteit AC, met symbolen en SI-eenheden.',
  },
]

export function HomePage({ onOpen }: HomePageProps) {
  return (
    <div className="stack">
      <section className="hero panel">
        <p className="eyebrow">Elektromechanica · wisselstroom</p>
        <h1>Elektriciteit AC &amp; EMS-rekentool</h1>
        <p>
          Rekenhulpmiddel voor studenten. Elke calculator gebruikt de symbolen en formules uit het
          Formularium Elektriciteit AC. U en I zijn de effectieve waarden, Um en Im de topwaarden.
        </p>
      </section>
      <section className="card-grid">
        {CARDS.map((card) => (
          <button key={card.route} className="nav-card" type="button" onClick={() => onOpen(card.route)}>
            <h2>{card.title}</h2>
            <p>{card.text}</p>
          </button>
        ))}
      </section>
    </div>
  )
}

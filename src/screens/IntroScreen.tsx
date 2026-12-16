type IntroScreenProps = {
  onStart: () => void
}

export default function IntroScreen({ onStart }: IntroScreenProps) {
  return <main className='gate'><div className='gate-card'><div className='headphone'>🎧</div><h1>Predtým, než začneme...</h1><p>Pre čo najlepší zážitok si nasaď slúchadlá a zapni zvuk 😊 Pripravená? 😊</p><button className='primary-button' type='button' onClick={onStart}>Poďme na to!</button></div></main>
}

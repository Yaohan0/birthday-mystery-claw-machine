import { useEffect, useMemo, useRef, useState } from 'react';
import { CONFIG } from './config.js';
import { birthdayLabel, countdownParts, getBirthdayState, singaporeDateKey } from './time.js';

const PROGRESS_KEY = 'birthday-claw-progress-v4';

function readProgress(key = PROGRESS_KEY) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function Confetti({ count = 52 }) {
  const pieces = useMemo(() => Array.from({ length: count }, (_, i) => ({
    left: `${(i * 37 + Math.random() * 13) % 100}%`,
    delay: `${Math.random() * 2.8}s`,
    duration: `${3.4 + Math.random() * 3}s`,
    color: ['#f28eaa', '#a99ae9', '#80c5e8', '#f3c766', '#8ec9ad'][i % 5],
    rotate: `${Math.random() * 360}deg`,
  })), [count]);
  return <div className="confetti" aria-hidden="true">{pieces.map((piece, i) => <i key={i} style={{ ...piece, '--turn': piece.rotate }} />)}</div>;
}

function Countdown({ target, now }) {
  const time = countdownParts(target, now);
  return <div className="countdown" aria-label={`${time.days} days, ${time.hours} hours, ${time.minutes} minutes and ${time.seconds} seconds`}>
    {[['days', time.days], ['hours', time.hours], ['minutes', time.minutes], ['seconds', time.seconds]].map(([label, value]) =>
      <div className="time-tile" key={label}><strong>{String(value).padStart(2, '0')}</strong><span>{label}</span></div>)}
  </div>;
}

function Machine({ selectedId, onSelect, animating, disabled = false }) {
  return <div className={`machine ${animating ? 'machine-playing' : ''}`}>
    <div className="machine-top"><span>✦ {CONFIG.machineName} ✦</span></div>
    <div className="machine-glass">
      <div className="machine-rail"><span /></div>
      <div className="claw-cable"><div className="claw">⌄</div></div>
      <div className="capsule-pile">
        {CONFIG.capsules.map((capsule, index) => <button
          type="button" key={capsule.id}
          className={`capsule capsule-${capsule.color} ${selectedId === capsule.id ? 'selected' : ''} ${animating && selectedId === capsule.id ? 'capsule-grabbed' : ''}`}
          style={{ '--tilt': `${((index % 5) - 2) * 1.5}deg` }}
          aria-label={`Mystery capsule ${index + 1}${selectedId === capsule.id ? ', selected' : ''}`}
          aria-pressed={selectedId === capsule.id}
          disabled={animating || disabled}
          onClick={() => onSelect(capsule.id)}>
          <span className="capsule-seam" /><span className="capsule-shine" />
        </button>)}
      </div>
      <div className="glass-glint" />
    </div>
    <div className="machine-controls"><div className="control-label">PICK A LITTLE MYSTERY</div><div className="joystick"><i /></div><div className="coin-slot">✦</div></div>
    <div className="machine-prize-chute"><span>your surprise goes here</span><b>♡</b></div>
    <div className="machine-feet"><i /><i /></div>
  </div>;
}

function CapsuleReveal({ capsule, onClose }) {
  if (!capsule) return null;
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="reveal-card" role="dialog" aria-modal="true" aria-labelledby="reveal-title">
      <button className="close-button" type="button" onClick={onClose} aria-label="Close message">×</button>
      <div className={`reveal-capsule capsule-${capsule.color}`}>{capsule.emoji}</div>
      {capsule.image && <img
        className="reveal-image"
        src={`${import.meta.env.BASE_URL}${capsule.image}`}
        alt={capsule.imageAlt || ''}
        style={{ display: 'block', width: 'min(100%, 280px)', maxHeight: 190, objectFit: 'contain', margin: '0 auto 18px', border: '1px solid #f1e5e4', borderRadius: 14, background: '#fff', boxShadow: '0 8px 22px #ab75851a' }}
      />}
      <p className="eyebrow">{capsule.type === 'decoy' ? 'NOT THE GIFT' : capsule.type === 'clue' ? 'CLUE UNLOCKED' : 'MYSTERY CAPSULE'}</p>
      <h2 id="reveal-title">{capsule.headline || 'Your capsule says…'}</h2>
      <p className="reveal-message">{capsule.message}</p>
      <div className="modal-date">Collected {new Date(capsule.openedAt).toLocaleDateString('en-SG', { timeZone: CONFIG.timezone, day: 'numeric', month: 'short' })}</div>
      <button type="button" className="button button-pink" onClick={onClose}>Got it <span>✓</span></button>
    </section>
  </div>;
}

function FinalReveal({ year, preview = false }) {
  return <main className="final-screen">
    <Confetti count={76} />
    <div className="final-card">
      {preview && <div className="preview-label">PREVIEW</div>}
      <div className="final-kicker">✦ THE BIG REVEAL ✦</div>
      <div className="cake-illustration" aria-hidden="true"><span>🧁</span><i>✦</i><b>✧</b></div>
      <p className="eyebrow">IT'S YOUR DAY</p>
      <h1>{CONFIG.recipientName ? <>Happy birthday,<br /><em>{CONFIG.recipientName}!</em></> : 'Happy birthday!'}</h1>
      <div className="final-message">{CONFIG.finalMessage}</div>
      <div className="final-date">A little birthday magic · {birthdayLabel(year)}</div>
      <div className="final-sparkles" aria-hidden="true">✧　♡　✦　♡　✧</div>
    </div>
  </main>;
}

export default function App() {
  const query = new URLSearchParams(window.location.search);
  const preview = query.get('preview') === '1' || query.get('preview') === 'final';
  const previewFinal = query.get('preview') === 'final';
  const progressKey = preview ? `${PROGRESS_KEY}-preview` : PROGRESS_KEY;
  const [now, setNow] = useState(() => new Date());
  const [progress, setProgress] = useState(() => readProgress(progressKey));
  const [selectedId, setSelectedId] = useState(null);
  const [animating, setAnimating] = useState(false);
  const [revealed, setRevealed] = useState(null);
  const [birthdayConfetti, setBirthdayConfetti] = useState(false);
  const greetingShown = useRef(false);
  const birthdayState = getBirthdayState(now);
  const mode = previewFinal ? { ...birthdayState, mode: 'final' } : preview ? { ...birthdayState, mode: 'machine' } : birthdayState;
  const today = singaporeDateKey(now);
  const openedToday = progress.find((item) => item.date === today);
  const selectedCapsule = CONFIG.capsules.find((capsule) => capsule.id === selectedId);
  const displayYear = mode.p.year;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (mode.mode !== 'machine') return;
    const seenKey = `birthday-claw-greeting-${mode.p.year}${preview ? '-preview' : ''}`;
    if (greetingShown.current) return;
    greetingShown.current = true;
    if (!sessionStorage.getItem(seenKey)) {
      sessionStorage.setItem(seenKey, 'yes');
      setBirthdayConfetti(true);
      const timer = window.setTimeout(() => setBirthdayConfetti(false), 6500);
      return () => window.clearTimeout(timer);
    }
  }, [mode.mode, mode.p.year, preview]);

  function startTurn() {
    if (!selectedCapsule || openedToday || animating) return;
    setAnimating(true);
    window.setTimeout(() => {
      const item = { ...selectedCapsule, date: today, openedAt: new Date().toISOString() };
      const next = [item, ...readProgress(progressKey)];
      setProgress(next);
      localStorage.setItem(progressKey, JSON.stringify(next));
      setRevealed(item);
      setAnimating(false);
      setSelectedId(null);
    }, 2300);
  }

  function resetPreview() {
    localStorage.removeItem(progressKey);
    setProgress([]);
    setSelectedId(null);
    setRevealed(null);
  }

  if (mode.mode === 'final') return <FinalReveal year={displayYear} preview={preview} />;

  if (mode.mode === 'countdown') {
    return <main className="page-shell locked-page">
      <div className="top-note"><span className="tiny-star">✦</span> A little birthday mystery <span className="tiny-star">✦</span></div>
      <section className="locked-layout">
        <div className="locked-copy">
          <div className="eyebrow pill"><span className="lock-icon">♙</span> THE MACHINE IS SLEEPING</div>
          <h1>Something sweet<br />is <em>waiting for you.</em></h1>
          <p className="intro">A little mystery is tucked away inside. Come back on your birthday to wake up the machine and see what it has for you.</p>
          <div className="countdown-label">YOUR BIRTHDAY MAGIC OPENS IN</div>
          <Countdown target={mode.nextBirthdayAt} now={now.getTime()} />
          <p className="locked-date">Unlocks {birthdayLabel(new Date(mode.nextBirthdayAt).getUTCFullYear())} at midnight SGT</p>
          <div className="secret-note"><span>✉</span><i>psst… the capsules know something</i></div>
        </div>
        <div className="locked-machine-wrap"><div className="locked-sticker sticker-one">COMING<br />SOON ✦</div><Machine selectedId={null} onSelect={() => {}} animating={false} disabled /><div className="locked-ribbon"><span>⌑</span> Locked until your birthday <span>⌑</span></div></div>
      </section>
      <footer>Made with a little bit of mystery <span>♡</span></footer>
    </main>;
  }

  return <main className="page-shell game-page">
    {birthdayConfetti && <Confetti count={58} />}
    <header className="game-header">
      <div className="top-note"><span className="tiny-star">✦</span> YOUR BIRTHDAY MYSTERY <span className="tiny-star">✦</span></div>
      {preview && <div className="preview-banner"><span>PREVIEW MODE · Your test progress is separate</span><button type="button" onClick={resetPreview}>Reset demo</button><a href="?preview=final">See final screen</a></div>}
      <div className="birthday-banner"><span className="banner-icon">🎂</span><div><strong>Happy birthday{CONFIG.recipientName ? `, ${CONFIG.recipientName}` : ''}!</strong><span>{CONFIG.unlockMessage}</span></div><span className="banner-icon">🎉</span></div>
    </header>
    <section className="game-layout">
      <div className="game-copy">
        <div className="eyebrow pill"><span className="live-dot" /> THE MACHINE IS OPEN</div>
        <h1>Pick a capsule.<br /><em>See what’s inside.</em></h1>
        <p className="intro">A little birthday game. Pick one capsule to reveal a clue, a joke, or a birthday message.</p>
        <div className="daily-status">{openedToday ? <><span className="status-check">✓</span><div><strong>Today's surprise is open!</strong><small>Come back after midnight for another.</small></div></> : <><span className="status-sparkle">✦</span><div><strong>One little mystery each day</strong><small>Your next pick arrives at midnight SGT.</small></div></>}</div>
        {!openedToday && <button className="button button-pink play-button" type="button" onClick={startTurn} disabled={!selectedId || animating}>
          {animating ? 'The claw is on its way…' : selectedId ? 'Grab my capsule' : 'Choose a capsule'} <span>{animating ? '✦' : '♡'}</span>
        </button>}
        {openedToday && <button className="button button-outline" type="button" onClick={() => setRevealed(openedToday)}>Read today’s message <span>↗</span></button>}
        <div className="timezone-note"><span>◷</span> Daily reset at 12:00 AM Singapore time</div>
      </div>
      <div className="machine-stage">
        <div className="machine-doodle doodle-left">✧</div><Machine selectedId={selectedId} onSelect={setSelectedId} animating={animating} disabled={Boolean(openedToday)} /><div className="machine-doodle doodle-right">♡</div>
        <p className="machine-caption">{animating ? 'The claw is bringing your surprise…' : openedToday ? 'Your capsule is waiting in today’s collection' : 'Tap a capsule inside the machine to pick it'}</p>
      </div>
    </section>
    <section className="collection-section">
      <div className="collection-heading"><div><p className="eyebrow">YOUR LITTLE TIME CAPSULES</p><h2>Collected messages <span>♡</span></h2></div><span className="collection-count">{progress.length} {progress.length === 1 ? 'message' : 'messages'}</span></div>
      {progress.length === 0 ? <div className="empty-collection"><span>✧</span><p>Your collection is waiting for its first little surprise.</p></div> : <div className="collection-list">{progress.map((item, index) => <button className="collection-item" key={`${item.date}-${item.id}-${index}`} type="button" onClick={() => setRevealed(item)}>
        <span className={`collection-token capsule-${item.color}`}>{item.emoji}</span><span className="collection-info"><strong>{new Date(`${item.date}T12:00:00Z`).toLocaleDateString('en-SG', { timeZone: CONFIG.timezone, day: 'numeric', month: 'long', year: 'numeric' })}</strong><small>{item.message}</small></span><span className="collection-arrow">↗</span>
      </button>)}</div>}
    </section>
    <footer>Saved on this device <span>♡</span> · Singapore time</footer>
    <CapsuleReveal capsule={revealed} onClose={() => setRevealed(null)} />
  </main>;
}

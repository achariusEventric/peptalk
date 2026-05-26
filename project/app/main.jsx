// Main app — ties together stages + envelope + letter overlay + tweaks.

const LETTER_TWEAKS = /*EDITMODE-BEGIN*/{
  "style": "spotlights",
  "speed": 1,
  "texture": "default",
  "accent": "#e02c2c",
  "sound": true,
  "fromName": ""
}/*EDITMODE-END*/;

const STYLE_OPTIONS = ['spotlights', 'marquee', 'curtain'];
const TEXTURE_OPTIONS = ['default', 'grain', 'stripes', 'bricks'];
const ACCENT_OPTIONS = ['#e02c2c', '#d97755', '#c2185b', '#e8a317', '#3a8f6f'];

function getParam(name) {
  const m = new URLSearchParams(window.location.search).get(name);
  return m ? m.toLowerCase() : null;
}

function App() {
  const [tw, setTw] = useTweaks(LETTER_TWEAKS);
  const [open, setOpen] = React.useState(false);
  const [showSheet, setShowSheet] = React.useState(false);

  // Allow URL to force initial style preview
  React.useEffect(() => {
    const sParam = getParam('style');
    if (sParam && STYLE_OPTIONS.includes(sParam) && sParam !== tw.style) {
      setTw('style', sParam);
    }
    // Pull saved from-name
    try {
      const saved = localStorage.getItem('mt_letter_from');
      if (saved && !tw.fromName) setTw('fromName', saved);
    } catch(_){}
  // eslint-disable-next-line
  }, []);

  // Reveal sheet quickly — overlap with flap opening for continuous motion
  React.useEffect(() => {
    if (open) {
      const t = setTimeout(() => setShowSheet(true), 320 / Math.max(tw.speed, 0.5));
      return () => clearTimeout(t);
    } else {
      setShowSheet(false);
    }
  }, [open, tw.speed]);

  // Allow Esc to close
  React.useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') { setShowSheet(false); setOpen(false); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  // Set --speed on root so CSS animations pick it up
  React.useEffect(() => {
    document.documentElement.style.setProperty('--speed', String(tw.speed));
  }, [tw.speed]);

  const toParam = getParam('to');
  const recipient = toParam && window.LETTERS[toParam];

  if (!recipient) {
    return <Picker />;
  }

  const Stage = tw.style === 'marquee' ? MarqueeStage
              : tw.style === 'curtain' ? CurtainStage
              : SpotlightsStage;

  return (
    <div className="shell">
      <TextureLayer texture={tw.texture} style={tw.style} />
      <Stage open={open} accent={tw.accent}>
        <Envelope
          open={open}
          onOpen={() => setOpen(true)}
          to={recipient}
          fromName={tw.fromName}
          accent={tw.accent}
          soundOn={tw.sound}
        />
      </Stage>

      <header className="chrome">
        <div className="left chrome-mark">
          <span className="dot" />
          <img src="assets/master-tour-logo-darkmode.png" alt="Master Tour" className="chrome-logo" />
        </div>
        <div className="right">
          <a href="index.html">All letters →</a>
        </div>
      </header>

      {!open && (
        <div className="hint">
          <span className="key">click</span> &nbsp; the envelope to open
        </div>
      )}

      <LetterCard
        visible={showSheet}
        to={recipient}
        fromName={tw.fromName}
        accent={tw.accent}
        onClose={() => { setShowSheet(false); setTimeout(() => setOpen(false), 400 / Math.max(tw.speed, .5)); }}
      />

      <TweaksPanel title="Tweaks">
        <TweakSection label="Style" />
        <TweakRadio label="Direction" value={tw.style}
                    options={STYLE_OPTIONS}
                    onChange={(v) => { setTw('style', v); setOpen(false); setShowSheet(false); }} />
        <TweakSection label="Motion" />
        <TweakSlider label="Animation speed" value={tw.speed} min={0.4} max={2.5} step={0.1} unit="×"
                     onChange={(v) => setTw('speed', v)} />
        <TweakToggle label="Sound" value={tw.sound}
                     onChange={(v) => setTw('sound', v)} />
        <TweakSection label="Look" />
        <TweakColor label="Accent" value={tw.accent}
                    options={ACCENT_OPTIONS}
                    onChange={(v) => setTw('accent', v)} />
        <TweakSelect label="Background texture" value={tw.texture}
                     options={TEXTURE_OPTIONS}
                     onChange={(v) => setTw('texture', v)} />
        <TweakSection label="Signature" />
        <TweakText label="From" value={tw.fromName}
                   placeholder="Your name"
                   onChange={(v) => { setTw('fromName', v); try { localStorage.setItem('mt_letter_from', v); } catch(_){} }} />
        <TweakSection label="" />
        <TweakButton label={open ? 'Re-seal envelope' : 'Open envelope'}
                     onClick={() => { setOpen(!open); }} />
      </TweaksPanel>
    </div>
  );
}

// Subtle additive texture overlay
function TextureLayer({ texture, style }) {
  if (texture === 'default') return null;
  const cls = `bg-base bg-${texture}`;
  return <div className={cls} style={{opacity:.6, mixBlendMode: texture === 'velvet' ? 'multiply' : 'screen'}} />;
}

function Picker() {
  const keys = Object.keys(window.LETTERS);
  return (
    <div className="shell">
      <div className="bg-base bg-haze" />
      <div className="bg-base bg-grain" />
      <div className="spot s3" />
      <div className="spot s1" />
      <div className="spot s2" />
      <div className="picker">
        <MTMark className="mark" style={{ width: 38, height: 38, color: 'var(--red)' }} />
        <h1>Pick up your letter</h1>
        <p>Backstage · By name</p>
        <div className="names">
          {keys.map(k => (
            <a key={k} href={`?to=${k}`}>
              {window.LETTERS[k].name} {window.LETTERS[k].emoji}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

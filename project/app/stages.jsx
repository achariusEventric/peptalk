// Three animation directions that wrap the <Envelope>.
// Each receives `open`, children (the envelope), and `accent`.

function SpotlightsStage({ open, accent, children }) {
  const motes = Array.from({ length: 18 }, (_, i) => {
    const left = 10 + Math.random() * 80;
    const top = 40 + Math.random() * 50;
    const delay = -Math.random() * 8;
    const dur = 6 + Math.random() * 5;
    return <span key={i} className="mote" style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s`, animationDuration: `${dur}s` }} />;
  });
  return (
    <>
      <div className="bg-base bg-haze" />
      <div className="bg-base bg-grain" />
      <div className="spot s3" style={{ background: `linear-gradient(180deg, rgba(255,236,200,.7) 0%, rgba(255,236,200,.2) 38%, transparent 78%)` }} />
      <div className="spot s1" />
      <div className="spot s2" />
      <div className="motes">{motes}</div>
      <div className="stage-floor" />
      <div className="scene">{children}</div>
    </>
  );
}

function MarqueeStage({ open, accent, children }) {
  // 36 bulbs around a rectangle
  const W = 12, H = 8; // bulbs per side
  const bulbs = [];
  for (let i = 0; i < W; i++) {
    bulbs.push({ x: (i / (W-1)) * 100, y: 0, n: i });
    bulbs.push({ x: (i / (W-1)) * 100, y: 100, n: i + 100 });
  }
  for (let j = 1; j < H-1; j++) {
    bulbs.push({ x: 0, y: (j / (H-1)) * 100, n: j + 200 });
    bulbs.push({ x: 100, y: (j / (H-1)) * 100, n: j + 300 });
  }
  return (
    <>
      <div className="bg-base bg-bricks" />
      <div className="bg-base bg-grain" />
      <div className="scene" style={{ width: 'min(900px, 92vw)' }}>
        <div className="marquee" style={{
          width: '100%', padding: '56px 64px', position:'relative',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          minHeight: 'min(540px, 60vh)'
        }}>
          <div className="bulb-frame">
            {bulbs.map((b, i) => (
              <span
                key={i}
                className="bulb"
                style={{
                  left: `${b.x}%`,
                  top: `${b.y}%`,
                  animation: `chase ${1.6 / 1}s ease-in-out infinite`,
                  animationDelay: `${(b.n % 8) * 0.12}s`
                }}
              />
            ))}
          </div>
          {children}
        </div>
      </div>
    </>
  );
}

function CurtainStage({ open, accent, children }) {
  // Curtains start closed, then part as intro animation to reveal envelope
  const [parted, setParted] = React.useState(false);
  React.useEffect(() => {
    const t = setTimeout(() => setParted(true), 450);
    return () => clearTimeout(t);
  }, []);
  // When envelope is re-sealed (open=false again after view), keep curtains parted
  return (
    <>
      <div className="bg-base bg-velvet" />
      <div className="bg-base bg-grain" />
      <div className="stage-floor" />
      <div className="scene">{children}</div>
      <div className="curtain-rod" />
      <div className={`curtain left ${parted ? 'parted' : ''}`} />
      <div className={`curtain right ${parted ? 'parted' : ''}`} />
    </>
  );
}

Object.assign(window, { SpotlightsStage, MarqueeStage, CurtainStage });

// <Envelope> — the sealed envelope visual, with addressing + wax seal.
// Opens (flap rotates) when `open` is true. Static markup; animation in CSS.

const MT_MARK_PATH_SOFT = "M327.91,203.62c-33.66-35.55-88.42-35.55-122.06,0l-115.26,121.76c-1.9,2.01-.48,5.32,2.29,5.32h53.12c3.46,0,6.77-1.42,9.15-3.94l83.63-88.35c15.5-16.37,40.71-16.37,56.21,0l17.98,18.99,32.93-34.79-17.98-18.99Z";

const MT_MARK_PATHS = [
  "M312.96,257.4l-64.35,67.98c-1.9,2.01-.48,5.32,2.29,5.32h53.12c3.46,0,6.77-1.42,9.15-3.94l32.72-34.57-32.82-34.67-.11-.12Z",
  "M363.86,203.62l-17.98,18.99.18.19,32.76,34.6,17.97-18.99c14.47-15.28,37.41-16.29,53-3.02l-51.2-54.05c-12.71,4.27-24.67,11.65-34.73,22.28Z",
  "M482.26,200.11l-99.9-105.48c-2.38-2.51-5.69-3.94-9.15-3.94h-53.15c-2.77,0-4.19,3.31-2.29,5.32l80.82,85.32c28.3-9.52,60.3-3.24,83.66,18.78Z"
];

const MT_MARK_PATHS_DEEP = [
  "M406.97,325.38c-1.91,2.01-.48,5.32,2.29,5.32h52.84c3.45,0,6.76-1.42,9.14-3.92l62.53-65.77c1.73-1.82,1.74-4.68,0-6.51l-51.51-54.39c-23.37-22.02-55.36-28.3-83.66-18.78l51.2,54.05c1.1.94,2.18,1.94,3.2,3.02l16.41,17.66c.85.91.84,2.33-.01,3.23l-62.43,66.08Z"
];

function MTMark({ className, solid = false, style }) {
  if (solid) {
    // Solid silhouette — for use on colored (red) backgrounds where layered opacities muddy out
    return (
      <svg className={className} viewBox="88 90 446 242" xmlns="http://www.w3.org/2000/svg" fill="currentColor" aria-hidden="true" style={style}>
        <path d={MT_MARK_PATH_SOFT} />
        {MT_MARK_PATHS.map((d, i) => <path key={i} d={d} />)}
        {MT_MARK_PATHS_DEEP.map((d, i) => <path key={'d'+i} d={d} />)}
        <polygon points="345.89 222.61 312.96 257.4 313.06 257.51 345.88 292.19 378.82 257.4 346.06 222.79 345.89 222.61" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="88 90 446 242" xmlns="http://www.w3.org/2000/svg" fill="currentColor" aria-hidden="true" style={style}>
      <path d={MT_MARK_PATH_SOFT} opacity={0.55} />
      {MT_MARK_PATHS.map((d, i) => <path key={i} d={d} />)}
      {MT_MARK_PATHS_DEEP.map((d, i) => <path key={'d'+i} d={d} opacity={0.8} />)}
      <polygon points="345.89 222.61 312.96 257.4 313.06 257.51 345.88 292.19 378.82 257.4 346.06 222.79 345.89 222.61" opacity={0.8} />
    </svg>
  );
}

function Envelope({ open, onOpen, to, fromName, accent, soundOn }) {
  const handleClick = () => {
    if (!open) {
      // Both layers play immediately — chime is the "ah!" beat
      window.playUnsealSound && window.playUnsealSound(soundOn);
      window.playOpenSound && window.playOpenSound(soundOn);
      onOpen();
    }
  };

  return (
    <div className={`env-wrap env-float ${open ? 'is-open' : ''}`}>
      {/* The letter peeking out inside */}
      <div className="env-letter">
        <div style={{position:'absolute', top: '14%', left: '8%', right:'8%', color: 'rgba(36,28,22,.4)', fontFamily:'var(--font-mono)', fontSize: 10, letterSpacing:'.16em', textTransform:'uppercase'}}>
          ☞ A note inside
        </div>
      </div>

      {/* Body */}
      <div className="env-body">
        <div className="env-addr">
          <div className="from">From the desk of {fromName || '____'}</div>
          <div style={{fontSize:11, color:'var(--paper-ink-faint)'}}>To</div>
          <div className="to">{to.name} {to.emoji}</div>
          <div style={{marginTop:10, fontSize:10, color:'var(--paper-ink-faint)', letterSpacing:'.18em', textTransform:'uppercase'}}>c/o the team · backstage</div>
        </div>
        <div className="env-postmark">
          MASTER<br/>TOUR<br/>· {new Date().toLocaleDateString('en-US', { month:'short', day:'2-digit' }).toUpperCase()} ·
        </div>
        <div className="env-stamp">
          <div className="env-stamp-inner" style={{background: `linear-gradient(180deg, ${accent} 0%, ${shade(accent, -.35)} 100%)`}}>
            <MTMark className="mark" solid={true} />
            <div className="denom">FIRST CLASS</div>
          </div>
        </div>
      </div>

      {/* Flap */}
      <div className="env-flap" />

      {/* Wax seal */}
      <div className="env-seal" style={{background: `radial-gradient(circle at 38% 32%, ${tint(accent,.35)} 0%, ${accent} 38%, ${shade(accent,-.45)} 85%)`}}>
        <MTMark className="mark" solid={true} />
      </div>

      {/* Click target */}
      <button className="env-click" onClick={handleClick} aria-label={open ? 'Letter is open' : 'Open letter'} />
    </div>
  );
}

// Color helpers — shade/tint a hex color
function shade(hex, amount) {
  const c = hex.replace('#','');
  const r = parseInt(c.substr(0,2),16), g = parseInt(c.substr(2,2),16), b = parseInt(c.substr(4,2),16);
  const f = amount < 0 ? 0 : 255;
  const t = Math.abs(amount);
  const nr = Math.round((f - r) * t + r);
  const ng = Math.round((f - g) * t + g);
  const nb = Math.round((f - b) * t + b);
  return `rgb(${nr},${ng},${nb})`;
}
function tint(hex, amount) { return shade(hex, amount); }

Object.assign(window, { Envelope, MTMark, shade, tint });

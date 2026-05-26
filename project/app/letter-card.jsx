// <LetterCard> — the day-sheet styled letter that appears after envelope opens.

const SLOTS = [
  { time: '17:00', label: 'LOBBY' },
  { time: '19:00', label: 'DOORS' },
  { time: '21:00', label: 'HEADLINE' },
  { time: '23:30', label: 'ENCORE' },
  { time: '00:15', label: 'AFTER' }
];

function formatDate() {
  const d = new Date();
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
}

function linkifyUrls(text) {
  const re = /(https?:\/\/[^\s]+)/g;
  const parts = [];
  let last = 0; let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<a key={m.index} href={m[1]} target="_blank" rel="noopener noreferrer">{m[1]}</a>);
    last = m.index + m[1].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

// Pick the last-N slots so short letters land on the most "headline" beats.
function slotsFor(count) {
  return SLOTS.slice(Math.max(0, SLOTS.length - count));
}

function LetterCard({ visible, to, fromName, onClose, accent }) {
  const dayOf = React.useMemo(() => formatDate(), []);
  const usedSlots = to.slots && to.slots.length ? to.slots : slotsFor(to.setList.length);
  const rows = to.setList.map((para, i) => {
    const slot = usedSlots[i] || SLOTS[SLOTS.length - 1];
    return (
      <div className="ds-row" key={i}>
        <div className="slot">
          <b>{slot.time}</b>
          {slot.label}
        </div>
        <div className="note">{linkifyUrls(para)}</div>
      </div>
    );
  });

  // Encore special row (Chris)
  if (to.encoreUrl) {
    const encoreSlot = (to.slots && to.slots[to.setList.length])
      || { time: '23:30', label: 'ENCORE' };
    rows.push(
      <div className="ds-row" key="encore-link">
        <div className="slot">
          <b>{encoreSlot.time}</b>
          {encoreSlot.label}
        </div>
        <div className="note">
          🎵 <a href={to.encoreUrl} target="_blank" rel="noopener noreferrer">{to.encore || 'Encore'}</a>
        </div>
      </div>
    );
  }

  return (
    <div className={`daysheet-overlay ${visible ? 'show' : ''}`} onClick={(e) => { if (e.target.classList.contains('daysheet-overlay')) onClose(); }}>
      <div className={`daysheet ${visible ? 'show' : ''}`}>
        <button className="ds-close" onClick={onClose} aria-label="Close letter">✕</button>

        <div className="ds-head">
          <img src="assets/master-tour-logo.png" alt="Master Tour" className="ds-logo" />
          <div className="title">
            A Note for {to.name}
          </div>
          <div className="ds-spacer" aria-hidden="true" />
        </div>

        <div className="ds-meta ds-meta-2">
          <div>
            <label>Date</label>
            <span>{dayOf}</span>
          </div>
          <div>
            <label>Venue</label>
            <span>{to.venue}</span>
          </div>
        </div>

        <div className="ds-body">
          {rows}
        </div>

        <div className="ds-foot">
          <div>
            <label>Signed</label>
            <div className="ds-sig">
              <input
                type="text"
                defaultValue={fromName || ''}
                placeholder="(your name)"
                onChange={(e) => {
                  try { localStorage.setItem('mt_letter_from', e.target.value); } catch(_){}
                }}
                style={{fontFamily: "'Caveat', cursive"}}
              />
            </div>
          </div>
          <div className="stamp" style={{borderColor: accent, color: accent}}>
            Confidential — Tour Manager
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { LetterCard });

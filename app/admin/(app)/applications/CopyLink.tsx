'use client';

import { useState } from 'react';

const URL = 'https://www.nexxradigitals.com/free-website';

export default function CopyLink() {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="btn-ghost" style={{ minHeight: '38px', padding: '0 1rem', fontSize: '0.8125rem' }}
      onClick={() => navigator.clipboard.writeText(URL).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); })}>
      {done ? 'Copied ✓' : 'Copy public link'}
    </button>
  );
}

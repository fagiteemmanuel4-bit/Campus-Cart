import { useState } from 'react';
import Card from '../Card';
import { categories, listings } from '../data';
import type { Saved } from '../useSaved';
export default function Feed(props: Saved) {
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const shown = listings.filter(l => (cat === 'All' || l.c === cat) && l.t.toLowerCase().includes(q.toLowerCase()));
  return (
    <main>
      <h1>Campus Cart</h1>
      <input type="search" aria-label="Search" placeholder="What do you need?" value={q} onChange={e => setQ(e.target.value)} />
      <nav className="chips">
        {categories.map(c => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}
      </nav>
      <div className="grid">{shown.map(l => <Card key={l.id} item={l} {...props} />)}</div>
      {!shown.length && <p>No listings match. Try another word or category.</p>}
    </main>
  );
}

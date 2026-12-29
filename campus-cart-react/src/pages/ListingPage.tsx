import { useState } from 'react';
import { listings, naira } from '../data';
export default function ListingPage({ id }: { id: number }) {
  const item = listings.find(l => l.id === id);
  const [pick, setPick] = useState(0);
  if (!item) return <main><p>This listing is gone.</p><a href="#/">Back home</a></main>;
  const price = item.opts?.[pick]?.p ?? item.p;
  return (
    <main>
      <a href="#/">‹ Back</a>
      <img className="photo" src={item.img} alt={item.t} />
      <h1>{item.t}</h1>
      <h2>{naira(price)}</h2>
      <p>{item.by}{item.at ? `, ${item.at}` : ''}</p>
      <div className="chips">
        {item.opts?.map((o, i) => <button key={o.n} aria-pressed={i === pick} onClick={() => setPick(i)}>{o.n}</button>)}
      </div>
      <p>{item.d}</p>
    </main>
  );
}

import { Listing, naira } from './data';
import type { Saved } from './useSaved';
export default function Card({ item, saved, toggle }: { item: Listing } & Saved) {
  const on = saved.includes(item.id);
  return (
    <div className="tile">
      <figure>
        <a href={`#/listing/${item.id}`}><img src={item.img} alt={item.t} loading="lazy" /></a>
        {item.ad && <em>Ad</em>}
        <button className={on ? 'heart on' : 'heart'} aria-label="Save" aria-pressed={on} onClick={() => toggle(item.id)}>
          <svg viewBox="0 0 24 24"><path d="M19 5.5a4.6 4.6 0 00-7 .7 4.6 4.6 0 00-7-.7c-2 2-1.8 5 0 7L12 20l7-7.5c1.8-2 2-5 0-7z" /></svg>
        </button>
      </figure>
      <b>{item.t}</b>
      <strong>{naira(item.p)}</strong>
      <small>{item.by}</small>
    </div>
  );
}

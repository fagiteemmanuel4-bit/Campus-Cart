import { useEffect, useState } from 'react';
import Card from './Card';
import { listings } from './data';
import Feed from './pages/Feed';
import ListingPage from './pages/ListingPage';
import { useSaved } from './useSaved';
import './app.css';
export default function App() {
  const [path, setPath] = useState(location.hash.slice(1) || '/');
  const store = useSaved();
  useEffect(() => {
    const on = () => { setPath(location.hash.slice(1) || '/'); scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const [, page, id] = path.split('/');
  return (
    <div id="app">
      {page === 'listing' ? <ListingPage key={id} id={Number(id)} />
        : page === 'saved' ? (
          <main>
            <h1>Saved</h1>
            <div className="grid">{listings.filter(l => store.saved.includes(l.id)).map(l => <Card key={l.id} item={l} {...store} />)}</div>
            {!store.saved.length && <p>Tap the heart on a listing to save it.</p>}
          </main>
        ) : <Feed {...store} />}
      <footer className="tabs"><a href="#/">Home</a><a href="#/saved">Saved</a></footer>
    </div>
  );
}

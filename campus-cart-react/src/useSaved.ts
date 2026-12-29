import { useState } from 'react';
const read = (): number[] => {
  try { return JSON.parse(localStorage.getItem('saved') ?? '[]'); } catch { return []; }
};
export function useSaved() {
  const [saved, setSaved] = useState(read);
  const toggle = (id: number) => {
    const next = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem('saved', JSON.stringify(next)); } catch { /* storage full */ }
  };
  return { saved, toggle };
}
export type Saved = ReturnType<typeof useSaved>;

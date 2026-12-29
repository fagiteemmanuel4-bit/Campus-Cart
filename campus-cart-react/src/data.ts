import raw from './listings.json';
export interface Option { n: string; p: number; t?: string }
export interface Listing {
  id: number; t: string; p: number; c: string; img: string; by: string; d: string;
  at?: string; ad?: boolean; v?: boolean; was?: number; opts?: Option[]; colors?: string[];
}
export const listings: Listing[] = raw;
export const categories = ['All', 'Services', 'Food', 'Fashion', 'Resources', 'Gadgets'];
export const naira = (n: number) => '₦' + n.toLocaleString();

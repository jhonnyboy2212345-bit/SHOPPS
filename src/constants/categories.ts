import { Apple, Beef, Milk, ShoppingCart } from 'lucide-react';
import { Category, QuickAddItem } from '../types';

export const categories: Category[] = [
  { id: 'produce', name: 'Produce', icon: Apple, color: 'bg-green-100 text-green-700' },
  { id: 'meat', name: 'Meat & Seafood', icon: Beef, color: 'bg-red-100 text-red-700' },
  { id: 'dairy', name: 'Dairy', icon: Milk, color: 'bg-blue-100 text-blue-700' },
  { id: 'other', name: 'Other', icon: ShoppingCart, color: 'bg-gray-100 text-gray-700' }
];

export const commonItems: QuickAddItem[] = [
  { name: 'Milk', category: 'dairy' },
  { name: 'Bread', category: 'other' },
  { name: 'Eggs', category: 'dairy' },
  { name: 'Apples', category: 'produce' },
  { name: 'Chicken', category: 'meat' },
  { name: 'Bananas', category: 'produce' }
];
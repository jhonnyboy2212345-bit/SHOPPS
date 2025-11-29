import React from 'react';
import { ShoppingCart } from 'lucide-react';

interface HeaderProps {
  itemCount: number;
  purchasedCount: number;
  onClearPurchased: () => void;
}

export const Header: React.FC<HeaderProps> = ({ itemCount, purchasedCount, onClearPurchased }) => {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-3">
        <div className="bg-indigo-600 p-3 rounded-xl">
          <ShoppingCart className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Shopping List</h1>
          <p className="text-sm text-gray-500">
            {itemCount} items • {purchasedCount} purchased
          </p>
        </div>
      </div>
      {purchasedCount > 0 && (
        <button
          onClick={onClearPurchased}
          className="text-sm text-red-600 hover:text-red-700 font-medium"
        >
          Clear purchased
        </button>
      )}
    </div>
  );
};
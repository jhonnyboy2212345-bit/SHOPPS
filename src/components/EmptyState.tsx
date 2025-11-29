import React from 'react';
import { ShoppingCart } from 'lucide-react';

export const EmptyState: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
      <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <p className="text-gray-500 text-lg">Your shopping list is empty</p>
      <p className="text-gray-400 text-sm mt-2">Add items above to get started</p>
    </div>
  );
};
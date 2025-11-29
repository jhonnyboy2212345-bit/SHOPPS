import React from 'react';
import { Sparkles } from 'lucide-react';
import { commonItems } from '../constants/categories';

interface QuickAddProps {
  show: boolean;
  onToggle: () => void;
  onAddItem: (name: string, category: string) => void;
}

export const QuickAdd: React.FC<QuickAddProps> = ({ show, onToggle, onAddItem }) => {
  return (
    <>
      <button
        onClick={onToggle}
        className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
      >
        <Sparkles className="w-4 h-4" />
        {show ? 'Hide' : 'Show'} quick add
      </button>

      {show && (
        <div className="grid grid-cols-2 gap-2 pt-2">
          {commonItems.map((item, idx) => (
            <button
              key={idx}
              onClick={() => onAddItem(item.name, item.category)}
              className="px-3 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-100 transition"
            >
              + {item.name}
            </button>
          ))}
        </div>
      )}
    </>
  );
};
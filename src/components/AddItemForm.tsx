import React from 'react';
import { Plus } from 'lucide-react';

interface AddItemFormProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export const AddItemForm: React.FC<AddItemFormProps> = ({ value, onChange, onSubmit }) => {
  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyPress={(e) => e.key === 'Enter' && onSubmit()}
        placeholder="Add an item..."
        className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none"
      />
      <button
        onClick={onSubmit}
        className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 transition"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
};

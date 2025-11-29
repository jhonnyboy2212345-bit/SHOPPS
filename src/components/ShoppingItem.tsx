import React from 'react';
import { Check, Edit2, Trash2, Save, X } from 'lucide-react';
import { ShoppingItem as ShoppingItemType } from '../types';
import { categories } from '../constants/categories';

interface ShoppingItemProps {
  item: ShoppingItemType;
  isEditing: boolean;
  editName: string;
  editCategory: string;
  onTogglePurchased: () => void;
  onStartEdit: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onDelete: () => void;
  onEditNameChange: (name: string) => void;
  onEditCategoryChange: (category: string) => void;
}

export const ShoppingItem: React.FC<ShoppingItemProps> = ({
  item,
  isEditing,
  editName,
  editCategory,
  onTogglePurchased,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
  onEditNameChange,
  onEditCategoryChange
}) => {
  return (
    <div
      className={`flex items-center gap-3 p-4 hover:bg-gray-50 transition ${
        item.purchased ? 'opacity-50' : ''
      }`}
    >
      {isEditing ? (
        <>
          <div className="flex-1 space-y-2">
            <input
              type="text"
              value={editName}
              onChange={(e) => onEditNameChange(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && onSaveEdit()}
              className="w-full px-3 py-2 border-2 border-indigo-500 rounded-lg focus:outline-none"
              autoFocus
            />
            <div className="flex gap-1 flex-wrap">
              {categories.map(cat => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => onEditCategoryChange(cat.id)}
                    className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition ${
                      editCategory === cat.id 
                        ? cat.color 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            onClick={onSaveEdit}
            className="text-green-600 hover:text-green-700 transition"
          >
            <Save className="w-5 h-5" />
          </button>
          <button
            onClick={onCancelEdit}
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </>
      ) : (
        <>
          <button
            onClick={onTogglePurchased}
            className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
              item.purchased
                ? 'bg-green-500 border-green-500'
                : 'border-gray-300 hover:border-green-500'
            }`}
          >
            {item.purchased && <Check className="w-4 h-4 text-white" />}
          </button>
          <span
            className={`flex-1 font-medium ${
              item.purchased ? 'line-through text-gray-500' : 'text-gray-800'
            }`}
          >
            {item.name}
          </span>
          <button
            onClick={onStartEdit}
            className="text-blue-500 hover:text-blue-700 transition"
          >
            <Edit2 className="w-5 h-5" />
          </button>
          <button
            onClick={onDelete}
            className="text-red-500 hover:text-red-700 transition"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </>
      )}
    </div>
  );
};
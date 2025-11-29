import React from 'react';
import { Category, ShoppingItem as ShoppingItemType } from '../types';
import { ShoppingItem } from './ShoppingItem';

interface CategoryGroupProps {
  category: Category;
  items: ShoppingItemType[];
  editingId: number | null;
  editName: string;
  editCategory: string;
  onTogglePurchased: (id: number) => void;
  onStartEdit: (item: ShoppingItemType) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onDeleteItem: (id: number) => void;
  onEditNameChange: (name: string) => void;
  onEditCategoryChange: (category: string) => void;
}

export const CategoryGroup: React.FC<CategoryGroupProps> = ({
  category,
  items,
  editingId,
  editName,
  editCategory,
  onTogglePurchased,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDeleteItem,
  onEditNameChange,
  onEditCategoryChange
}) => {
  const Icon = category.icon;

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className={`${category.color} px-4 py-2 flex items-center gap-2`}>
        <Icon className="w-5 h-5" />
        <span className="font-semibold">{category.name}</span>
        <span className="text-sm opacity-75">({items.length})</span>
      </div>
      <div className="divide-y divide-gray-100">
        {items.map(item => (
          <ShoppingItem
            key={item.id}
            item={item}
            isEditing={editingId === item.id}
            editName={editName}
            editCategory={editCategory}
            onTogglePurchased={() => onTogglePurchased(item.id)}
            onStartEdit={() => onStartEdit(item)}
            onSaveEdit={onSaveEdit}
            onCancelEdit={onCancelEdit}
            onDelete={() => onDeleteItem(item.id)}
            onEditNameChange={onEditNameChange}
            onEditCategoryChange={onEditCategoryChange}
          />
        ))}
      </div>
    </div>
  );
};

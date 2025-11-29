import React from 'react';
import { Category, ShoppingItem } from '../types';
import { CategoryGroup } from './CategoryGroup';

interface ShoppingListProps {
  groupedItems: (Category & { items: ShoppingItem[] })[];
  editingId: number | null;
  editName: string;
  editCategory: string;
  onTogglePurchased: (id: number) => void;
  onStartEdit: (item: ShoppingItem) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onDeleteItem: (id: number) => void;
  onEditNameChange: (name: string) => void;
  onEditCategoryChange: (category: string) => void;
}

export const ShoppingList: React.FC<ShoppingListProps> = ({
  groupedItems,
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
  return (
    <div className="space-y-4">
      {groupedItems.map(category => (
        <CategoryGroup
          key={category.id}
          category={category}
          items={category.items}
          editingId={editingId}
          editName={editName}
          editCategory={editCategory}
          onTogglePurchased={onTogglePurchased}
          onStartEdit={onStartEdit}
          onSaveEdit={onSaveEdit}
          onCancelEdit={onCancelEdit}
          onDeleteItem={onDeleteItem}
          onEditNameChange={onEditNameChange}
          onEditCategoryChange={onEditCategoryChange}
        />
      ))}
    </div>
  );
};
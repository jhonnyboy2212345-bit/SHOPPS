export interface ShoppingItem {
  id: number;
  name: string;
  category: string;
  purchased: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: any;
  color: string;
}

export interface QuickAddItem {
  name: string;
  category: string;
}
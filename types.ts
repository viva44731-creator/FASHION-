
export type ClothingType = 'top' | 'bottom' | 'full' | 'shoes' | 'outerwear' | 'accessory';

export interface ClothingItem {
  id: string;
  image: string; // Base64 or URL
  type: ClothingType;
  category: string; // e.g., "T-Shirt", "Jeans"
  color: string;
  tags: string[];
  season?: string;
  brand?: string;
  price?: number;
  location?: string; // e.g., "Bedroom Closet", "Box 1"
  createdAt?: Date;
}

export interface Outfit {
  id: string;
  name: string;
  items: ClothingItem[]; // Items included in this outfit
  createdAt: Date;
  occasion?: string;
}

export interface UserStats {
  totalItems: number;
  totalOutfits: number;
  styleScore: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  stats: UserStats;
  bodyStats?: {
    height?: number;
    weight?: number;
    chest?: number;
    waist?: number;
    hips?: number;
  }
}

export type ViewState = 'dashboard' | 'wardrobe' | 'studio' | 'analysis' | 'profile';

export interface DragItem {
  id: string;
  type: string;
}

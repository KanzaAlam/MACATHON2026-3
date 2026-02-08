
export interface ClothingItem {
  id: string;
  name: string;
  category: string;
  color: string;
  material?: string;
  wearCount: number;
  lastWorn?: string; // ISO Date
  isReserved: boolean;
  status: 'active' | 'donated' | 'restyle' | 'reserved';
  image?: string;
  addedDate: string;
}

export interface UserProfile {
  name: string;
  preferredStyles: string[];
  preferredColors: string[];
}

export interface WardrobeAnalysis {
  itemId: string;
  predictedFrequency: string;
  reason: string;
}

export type SwipeDirection = 'left' | 'right' | 'down';

export interface ActionHistory {
  itemId: string;
  prevStatus: ClothingItem['status'];
  newStatus: ClothingItem['status'];
}

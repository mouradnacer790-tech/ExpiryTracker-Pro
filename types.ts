
export enum MainCategory {
  FRAIS = 'frais',
  SEC = 'sec'
}

export type ProductUnit = 'pièce' | 'kg' | 'g' | 'l' | 'ml' | 'boîte' | 'pack';

export interface Product {
  id: string;
  barcode: string;
  name: string;
  mainCategory: MainCategory;
  subcategory: string;
  quantity: number;
  unit: ProductUnit;
  expiryDate: string; // ISO format
  alertThreshold: number; // New property: days before expiry to show alert
  notes?: string;
  image?: string; // base64
  dateAdded: string;
  lastModified: string;
}

export interface CategoryStructure {
  [key: string]: {
    name: { fr: string, ar: string };
    subcategories: { fr: string, ar: string }[];
    color: string;
  }
}

export enum ExpiryStatus {
  EXPIRED = 'expired', 
  WARNING = 'warning', 
  SAFE = 'safe'       
}

export interface AppSettings {
  oneHandMode: boolean;
  darkMode: boolean;
  batterySaving: boolean;
  continuousScan: boolean;
  lang: 'fr' | 'ar';
}

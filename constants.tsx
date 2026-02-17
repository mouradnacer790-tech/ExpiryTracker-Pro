
import { MainCategory, CategoryStructure } from './types';

export const DEFAULT_CATEGORIES: CategoryStructure = {
  [MainCategory.FRAIS]: {
    name: { fr: 'Frais', ar: 'طازج' },
    subcategories: [
      { fr: 'Produits Laitiers', ar: 'الألبان' },
      { fr: 'Viande', ar: 'لحوم' },
      { fr: 'Volaille', ar: 'دواجن' },
      { fr: 'Fruits', ar: 'فواكه' },
      { fr: 'Légumes', ar: 'خضروات' },
      { fr: 'Charcuterie', ar: 'مقبلات' },
      { fr: 'Boulangerie', ar: 'مخبوزات' }
    ],
    color: 'bg-blue-600'
  },
  [MainCategory.SEC]: {
    name: { fr: 'Sec', ar: 'جاف' },
    subcategories: [
      { fr: 'Biscuits', ar: 'بسكويت' },
      { fr: 'Farine', ar: 'دقيق' },
      { fr: 'Boissons', ar: 'مشروبات' },
      { fr: 'Épices', ar: 'توابل' },
      { fr: 'Conserves', ar: 'معلبات' },
      { fr: 'Pâtes', ar: 'معكرونة' },
      { fr: 'Riz', ar: 'أرز' },
      { fr: 'Hygiène', ar: 'منظفات' }
    ],
    color: 'bg-amber-600'
  }
};

export const STATUS_THRESHOLD_DAYS = {
  WARNING: 30,
  DANGER: 3
};

export const UNITS = ['pièce', 'kg', 'g', 'l', 'ml', 'boîte', 'pack'];
export const UNITS_AR = ['قطعة', 'كجم', 'جم', 'لتر', 'مل', 'علبة', 'باقة'];

import { Dexie, type Table } from 'dexie';
import { Product } from './types';

/**
 * Using the named import for Dexie ensures that instance methods like 'version'
 * are correctly inherited and recognized by the TypeScript compiler on subclasses.
 */
export class ExpiryDatabase extends Dexie {
  products!: Table<Product>;
  categories!: Table<{ id: string; name: string; parent: string }>;

  constructor() {
    super('ExpiryTrackerDB');
    
    // Define the database schema
    // The version method is an inherited instance method of the Dexie class
    this.version(1).stores({
      products: 'id, barcode, name, expiryDate, mainCategory, subcategory',
      categories: 'id, name, parent'
    });
  }
}

export const db = new ExpiryDatabase();

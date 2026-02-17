
import { differenceInDays, isPast, isToday } from 'date-fns';
import { ExpiryStatus, Product } from './types';
import { STATUS_THRESHOLD_DAYS } from './constants';

export const getExpiryStatus = (expiryDateStr: string, customThreshold?: number): ExpiryStatus => {
  const expiryDate = new Date(expiryDateStr);
  const today = new Date();
  
  if (isPast(expiryDate) || isToday(expiryDate)) return ExpiryStatus.EXPIRED;
  
  const daysRemaining = differenceInDays(expiryDate, today);
  
  // Danger zone is constant (3 days), Warning zone is dynamic (alertThreshold)
  if (daysRemaining <= STATUS_THRESHOLD_DAYS.DANGER) return ExpiryStatus.EXPIRED;
  
  const threshold = customThreshold ?? STATUS_THRESHOLD_DAYS.WARNING;
  if (daysRemaining <= threshold) return ExpiryStatus.WARNING;
  
  return ExpiryStatus.SAFE;
};

export const getStatusLabel = (status: ExpiryStatus) => {
  switch (status) {
    case ExpiryStatus.EXPIRED: return 'Urgent / Expiré';
    case ExpiryStatus.WARNING: return 'Alerte';
    case ExpiryStatus.SAFE: return 'Sûr';
  }
};

export const getStatusColorClass = (status: ExpiryStatus) => {
  switch (status) {
    case ExpiryStatus.EXPIRED: return 'bg-red-500';
    case ExpiryStatus.WARNING: return 'bg-yellow-500';
    case ExpiryStatus.SAFE: return 'bg-green-500';
  }
};

export const formatBarcode = (barcode: string) => {
  return barcode.replace(/\s/g, '').slice(0, 13);
};

export const generateUUID = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

export const compressImage = (base64Str: string, maxWidth = 800, maxHeight = 800): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height *= maxWidth / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width *= maxHeight / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
  });
};

export const fetchProductFromOFF = async (barcode: string) => {
  try {
    const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
    const data = await response.json();
    if (data.status === 1) {
      return {
        name: data.product.product_name || '',
        image: data.product.image_url || null,
        brand: data.product.brands || ''
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching from Open Food Facts:', error);
    return null;
  }
};

/**
 * Sends a browser notification if permitted
 */
export const sendExpiryNotification = (product: Product, t: any) => {
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  const daysRemaining = differenceInDays(new Date(product.expiryDate), new Date());
  
  let title = t.notificationTitle;
  let body = "";

  if (daysRemaining <= 0) {
    body = t.notificationExpired.replace('{name}', product.name);
  } else {
    body = t.notificationBody
      .replace('{name}', product.name)
      .replace('{days}', daysRemaining.toString());
  }

  try {
    new Notification(title, {
      body: body,
      icon: product.image || '/icon-192.png' // Fallback icon
    });
  } catch (e) {
    console.warn("Notification failed", e);
  }
};

import { resolveAssetUrl } from './imagePath';

const appetiserImg = '/images/rashoi_appetisers_platter_1794141766142.jpg';
const tandoorImg = '/images/rashoi_signature_dish_1794139812970.jpg';
const curryImg = '/images/rashoi_rich_curry_1794141781153.jpg';
const biriyaniImg = '/images/rashoi_royal_biriyani_1794141795126.jpg';
const seafoodImg = '/images/rashoi_seafood_special_1794141808693.jpg';
const thaliImg = '/images/rashoi_thali_banquet_1794141821766.jpg';
const breadsImg = '/images/rashoi_naan_breads_1794141835693.jpg';
const feastImg = '/images/rashoi_hero_cuisine_1794139786997.jpg';

export interface DishVisualMeta {
  imageUrl: string | null;
  spiceLevel: 'mild' | 'medium' | 'hot';
  pairing: string;
  tags: string[];
}

/**
 * Resolves dish culinary metadata and returns photos only for explicitly
 * uploaded admin images or the retained showcase dishes (Chicken Tikka,
 * Prawn Puree, Thali items, and Sheek Kebab).
 */
export function getDishVisualMeta(dish: {
  id: string;
  name: string;
  categoryId?: string;
  categoryName?: string;
  imageUrl?: string;
  isVegetarian?: boolean;
}): DishVisualMeta {
  const nameLower = dish.name.trim().toLowerCase();
  const catLower = (dish.categoryName || dish.categoryId || '').trim().toLowerCase();

  // Always honor an explicit admin-uploaded or custom dish image URL
  let resolvedImage: string | null =
    dish.imageUrl && dish.imageUrl.trim() ? resolveAssetUrl(dish.imageUrl) : null;

  // Otherwise, only show default stock photos for Chicken Tikka, Prawn Puree, Thali items, and Sheek Kebab
  if (!resolvedImage) {
    if (nameLower === 'prawn puree') {
      resolvedImage = seafoodImg;
    } else if (catLower.includes('thali') || nameLower.includes('thali')) {
      resolvedImage = thaliImg;
    } else if (nameLower === 'chicken tikka' || nameLower.startsWith('sheek kebab')) {
      resolvedImage = tandoorImg;
    } else {
      resolvedImage = null;
    }
  }

  // Determine spice level
  let spiceLevel: 'mild' | 'medium' | 'hot' = 'medium';
  if (
    nameLower.includes('korma') ||
    nameLower.includes('butter chicken') ||
    nameLower.includes('makani') ||
    nameLower.includes('passanda') ||
    nameLower.includes('mulligatawny') ||
    nameLower.includes('kashmiri') ||
    nameLower.includes('peshwari') ||
    nameLower.includes('raita')
  ) {
    spiceLevel = 'mild';
  } else if (
    nameLower.includes('vindaloo') ||
    nameLower.includes('madras') ||
    nameLower.includes('nagga') ||
    nameLower.includes('chilli') ||
    nameLower.includes('jalfrezi') ||
    nameLower.includes('acheri') ||
    nameLower.includes('pathia')
  ) {
    spiceLevel = 'hot';
  }

  // Determine pairing recommendation
  let pairing = 'Pairs beautifully with Garlic Naan and Pilau Rice';
  if (catLower.includes('tandoori') || nameLower.includes('tikka') || nameLower.includes('kebab')) {
    pairing = 'Best enjoyed with fresh Onion Salad and Peshwari Naan';
  } else if (catLower.includes('biriyani') || nameLower.includes('biriyani')) {
    pairing = 'Served with cooling Cucumber Raita and fresh Mixed Vegetable Curry';
  } else if (catLower.includes('seafood') || nameLower.includes('prawn') || nameLower.includes('seabass')) {
    pairing = 'Complements fragrant Lemon Rice or Steamed Basmati';
  } else if (catLower.includes('sundries') || nameLower.includes('naan')) {
    pairing = 'Perfect companion to our rich Clay-Oven Curries and Balti Sauces';
  } else if (spiceLevel === 'hot') {
    pairing = 'Cool your palate with our handcrafted Cucumber Raita or Mango Chutney';
  }

  // Tags
  const tags: string[] = [];
  if (dish.isVegetarian) tags.push('Vegetarian');
  if (nameLower.includes('special') || nameLower.includes('chef')) tags.push("Chef's Pick");
  if (catLower.includes('tandoori')) tags.push('Clay-Oven');
  if (spiceLevel === 'hot') tags.push('Spicy');
  if (spiceLevel === 'mild') tags.push('Mild & Creamy');

  return {
    imageUrl: resolvedImage,
    spiceLevel,
    pairing,
    tags,
  };
}

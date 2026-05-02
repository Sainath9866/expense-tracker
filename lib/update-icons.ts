import { db } from './db';
import { categories } from './schema';
import { eq } from 'drizzle-orm';

const iconMapping: Record<string, string> = {
  'Banknote': '💵',
  'CirclePlus': '💰',
  'Home': '🏠',
  'Phone': '📱',
  'Carrot': '🥕',
  'ShoppingCart': '🛒',
  'Tv': '📺',
  'Laptop': '💻',
  'Smartphone': '📲',
  'TrendingUp': '📈',
  'Fuel': '⛽',
  'CreditCard': '💳',
  'Utensils': '🍽️',
  'ShoppingBag': '🛍️',
  'PiggyBank': '🐷',
  'CircleMinus': '❌',
};

async function updateIcons() {
  console.log('Updating category icons...');
  
  const allCategories = await db.select().from(categories);
  
  for (const category of allCategories) {
    const emojiIcon = iconMapping[category.icon];
    if (emojiIcon && emojiIcon !== category.icon) {
      await db
        .update(categories)
        .set({ icon: emojiIcon })
        .where(eq(categories.id, category.id));
      console.log(`Updated ${category.name}: ${category.icon} → ${emojiIcon}`);
    }
  }
  
  console.log('Icons updated successfully!');
}

updateIcons().catch(console.error);

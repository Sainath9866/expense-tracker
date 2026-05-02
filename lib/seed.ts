import { db } from './db';
import { categories } from './schema';

const incomeCategories = [
  { name: 'Salary', type: 'income' as const, icon: '💵', color: '#10b981', budgetAmount: null },
  { name: 'Others', type: 'income' as const, icon: '💰', color: '#10b981', budgetAmount: null },
];

const expenseCategories = [
  { name: 'Rent', type: 'expense' as const, icon: '🏠', color: '#ef4444', budgetAmount: '0' },
  { name: 'Mobile Recharge', type: 'expense' as const, icon: '📱', color: '#ef4444', budgetAmount: '0' },
  { name: 'Vegetables', type: 'expense' as const, icon: '🥕', color: '#ef4444', budgetAmount: '0' },
  { name: 'Groceries', type: 'expense' as const, icon: '🛒', color: '#ef4444', budgetAmount: '0' },
  { name: 'TV EMI', type: 'expense' as const, icon: '📺', color: '#ef4444', budgetAmount: '0' },
  { name: 'Laptop EMI', type: 'expense' as const, icon: '💻', color: '#ef4444', budgetAmount: '0' },
  { name: 'Mobile EMI', type: 'expense' as const, icon: '📲', color: '#ef4444', budgetAmount: '0' },
  { name: 'SIP', type: 'expense' as const, icon: '📈', color: '#ef4444', budgetAmount: '0' },
  { name: 'Petrol', type: 'expense' as const, icon: '⛽', color: '#ef4444', budgetAmount: '0' },
  { name: 'Kotak EMI', type: 'expense' as const, icon: '💳', color: '#ef4444', budgetAmount: '0' },
  { name: 'Ayyarmalai Annathanam', type: 'expense' as const, icon: '🍽️', color: '#ef4444', budgetAmount: '0' },
  { name: 'Shopping', type: 'expense' as const, icon: '🛍️', color: '#ef4444', budgetAmount: '0' },
  { name: 'Undiyal', type: 'expense' as const, icon: '🐷', color: '#ef4444', budgetAmount: '0' },
  { name: 'Others', type: 'expense' as const, icon: '❌', color: '#ef4444', budgetAmount: '0' },
];

async function seed() {
  console.log('Seeding categories...');
  
  await db.insert(categories).values([...incomeCategories, ...expenseCategories]);
  
  console.log('Categories seeded successfully!');
}

seed().catch(console.error);

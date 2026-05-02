import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { categories } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const allCategories = await db.select().from(categories).orderBy(categories.createdAt);
    return NextResponse.json(allCategories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, type, icon, color, budgetAmount } = body;

    if (!name || !type || !icon || !color) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const [newCategory] = await db
      .insert(categories)
      .values({
        name,
        type,
        icon,
        color,
        budgetAmount: budgetAmount ? String(budgetAmount) : null,
      })
      .returning();

    return NextResponse.json(newCategory, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}

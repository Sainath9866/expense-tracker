import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { transactions, categories } from '@/lib/schema';
import { eq, and, gte, lte, sql } from 'drizzle-orm';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    if (!month || !year) {
      return NextResponse.json({ error: 'Month and year are required' }, { status: 400 });
    }

    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
    const endDate = new Date(parseInt(year), parseInt(month), 0);

    // Get total income
    const incomeResult = await db
      .select({
        total: sql<number>`COALESCE(SUM(${transactions.amount}), 0)`,
      })
      .from(transactions)
      .innerJoin(categories, eq(transactions.categoryId, categories.id))
      .where(
        and(
          eq(categories.type, 'income'),
          gte(transactions.date, startDate.toISOString().split('T')[0]),
          lte(transactions.date, endDate.toISOString().split('T')[0])
        )
      );

    // Get total expenses
    const expenseResult = await db
      .select({
        total: sql<number>`COALESCE(SUM(${transactions.amount}), 0)`,
      })
      .from(transactions)
      .innerJoin(categories, eq(transactions.categoryId, categories.id))
      .where(
        and(
          eq(categories.type, 'expense'),
          gte(transactions.date, startDate.toISOString().split('T')[0]),
          lte(transactions.date, endDate.toISOString().split('T')[0])
        )
      );

    // Get category-wise spending
    const categorySpending = await db
      .select({
        categoryId: categories.id,
        categoryName: categories.name,
        categoryIcon: categories.icon,
        categoryColor: categories.color,
        budgetAmount: categories.budgetAmount,
        spent: sql<number>`COALESCE(SUM(${transactions.amount}), 0)`,
      })
      .from(categories)
      .leftJoin(
        transactions,
        and(
          eq(transactions.categoryId, categories.id),
          gte(transactions.date, startDate.toISOString().split('T')[0]),
          lte(transactions.date, endDate.toISOString().split('T')[0])
        )
      )
      .where(eq(categories.type, 'expense'))
      .groupBy(categories.id);

    const totalIncome = parseFloat(String(incomeResult[0]?.total || '0'));
    const totalExpenses = parseFloat(String(expenseResult[0]?.total || '0'));
    const savings = totalIncome - totalExpenses;

    const categorySummary = categorySpending.map((cat) => ({
      ...cat,
      budgetAmount: cat.budgetAmount ? parseFloat(cat.budgetAmount as string) : 0,
      spent: parseFloat(String(cat.spent)),
      remaining: cat.budgetAmount ? parseFloat(cat.budgetAmount as string) - parseFloat(String(cat.spent)) : 0,
    }));

    return NextResponse.json({
      totalIncome,
      totalExpenses,
      savings,
      categorySummary,
    });
  } catch (error) {
    console.error('Error calculating summary:', error);
    return NextResponse.json({ error: 'Failed to calculate summary' }, { status: 500 });
  }
}

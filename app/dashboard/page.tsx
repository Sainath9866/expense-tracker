'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Plus, Settings, Trash2 } from 'lucide-react';
import Link from 'next/link';

interface SummaryData {
  totalIncome: number;
  totalExpenses: number;
  savings: number;
  categorySummary: Array<{
    categoryId: string;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    budgetAmount: number;
    spent: number;
    remaining: number;
  }>;
}

interface Transaction {
  id: string;
  categoryId: string;
  amount: string;
  date: string;
  description: string | null;
  categoryName: string;
  categoryType: string;
  categoryIcon: string;
  categoryColor: string;
}

export default function DashboardPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const month = currentDate.getMonth() + 1;
  const year = currentDate.getFullYear();

  useEffect(() => {
    fetchSummary();
    fetchTransactions();
  }, [month, year]);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/summary?month=${month}&year=${year}`);
      if (response.ok) {
        const data = await response.json();
        setSummary(data);
      }
    } catch (error) {
      console.error('Error fetching summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await fetch(`/api/transactions?month=${month}&year=${year}`);
      if (response.ok) {
        const data = await response.json();
        setTransactions(data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchTransactions();
        fetchSummary();
      }
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Expense Tracker</h1>
            <p className="text-gray-600 mt-1">Track your finances</p>
          </div>
          <Link href="/categories">
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Manage Categories
            </Button>
          </Link>
        </div>

        {/* Month Navigation */}
        <Card className="mb-6 bg-white border-gray-200 rounded-2xl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateMonth('prev')}
                className="text-gray-600 hover:text-gray-900"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <h2 className="text-xl font-semibold text-gray-900">
                {format(currentDate, 'MMMM yyyy')}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateMonth('next')}
                className="text-gray-600 hover:text-gray-900"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white border-gray-200 rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Total Income</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {formatCurrency(summary?.totalIncome || 0)}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200 rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Total Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">
                {formatCurrency(summary?.totalExpenses || 0)}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200 rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Savings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${(summary?.savings || 0) >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                {formatCurrency(summary?.savings || 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Category Budget Cards */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Category Budgets</h3>
            <Link href="/dashboard/add-transaction">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Transaction
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary?.categorySummary.map((cat) => (
              <Card key={cat.categoryId} className="bg-white border-gray-200 rounded-2xl">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: cat.categoryColor + '20' }}
                      >
                        <span style={{ color: cat.categoryColor }}>{cat.categoryIcon}</span>
                      </div>
                      <span className="font-medium text-gray-900">{cat.categoryName}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Budget</span>
                      <span className="font-medium text-gray-900">{formatCurrency(cat.budgetAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Spent</span>
                      <span className="font-medium text-gray-900">{formatCurrency(cat.spent)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Remaining</span>
                      <span
                        className={`font-medium ${cat.remaining < 0 ? 'text-red-600' : 'text-gray-900'}`}
                      >
                        {formatCurrency(cat.remaining)}
                      </span>
                    </div>
                    {cat.budgetAmount > 0 && (
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div
                          className={`h-2 rounded-full ${
                            cat.spent > cat.budgetAmount ? 'bg-red-500' : 'bg-blue-500'
                          }`}
                          style={{
                            width: `${Math.min((cat.spent / cat.budgetAmount) * 100, 100)}%`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Transaction History */}
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Transaction History</h3>
          <Card className="bg-white border-gray-200 rounded-2xl">
            <CardContent className="p-4">
              {transactions.length === 0 ? (
                <div className="text-center text-gray-500 py-8">No transactions yet</div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {transactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: transaction.categoryColor + '20' }}
                        >
                          <span style={{ color: transaction.categoryColor }}>
                            {transaction.categoryIcon}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{transaction.categoryName}</div>
                          <div className="text-sm text-gray-500">
                            {format(new Date(transaction.date), 'MMM dd, yyyy')}
                            {transaction.description && ` • ${transaction.description}`}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className={
                            transaction.categoryType === 'income'
                              ? 'text-green-600 border-green-600'
                              : 'text-red-600 border-red-600'
                          }
                        >
                          {transaction.categoryType === 'income' ? '+' : '-'}
                          {formatCurrency(parseFloat(transaction.amount))}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteTransaction(transaction.id)}
                          className="text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

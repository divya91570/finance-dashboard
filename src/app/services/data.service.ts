import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { Transaction, FinancialSummary, SpendingCategory, BalanceTrend } from '../models/transaction.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private transactions: Transaction[] = [];
  private transactionsSubject = new BehaviorSubject<Transaction[]>([]);

  constructor(private storageService: StorageService) {
    this.loadData();
  }

  private loadData(): void {
    const savedTransactions = this.storageService.loadTransactions();
    if (savedTransactions.length > 0) {
      this.transactions = savedTransactions;
    } else {
      this.generateMockData();
      this.saveToStorage();
    }
    
    this.transactions.sort((a, b) => b.date.getTime() - a.date.getTime());
    this.transactionsSubject.next(this.transactions);
  }

  private saveToStorage(): void {
    this.storageService.saveTransactions(this.transactions);
  }

  private generateMockData(): void {
    const categories = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Healthcare', 'Education'];
    
    // Generate transactions for the last 6 months - 15 per category
    const now = new Date();
    let transactionId = 0;
    
    // Generate 15 transactions for each expense category
    categories.forEach(category => {
      for (let i = 0; i < 15; i++) {
        const date = new Date(now);
        date.setDate(date.getDate() - Math.floor(Math.random() * 180)); // Random date within last 6 months
        
        // Choose description based on category for better logic
        let description;
        switch (category) {
          case 'Food':
            const foodDescriptions = ['Grocery shopping', 'Restaurant dinner', 'Coffee shop', 'Fast food', 'Pizza delivery'];
            description = foodDescriptions[Math.floor(Math.random() * foodDescriptions.length)];
            break;
          case 'Transport':
            const transportDescriptions = ['Gas station', 'Uber ride', 'Bus pass', 'Car maintenance', 'Parking fee'];
            description = transportDescriptions[Math.floor(Math.random() * transportDescriptions.length)];
            break;
          case 'Entertainment':
            const entertainmentDescriptions = ['Movie tickets', 'Concert tickets', 'Streaming service', 'Gaming subscription', 'Bowling'];
            description = entertainmentDescriptions[Math.floor(Math.random() * entertainmentDescriptions.length)];
            break;
          case 'Shopping':
            const shoppingDescriptions = ['Online purchase', 'Clothing', 'Electronics', 'Home decor', 'Books'];
            description = shoppingDescriptions[Math.floor(Math.random() * shoppingDescriptions.length)];
            break;
          case 'Bills':
            const billDescriptions = ['Electric bill', 'Internet bill', 'Phone bill', 'Insurance', 'Rent payment'];
            description = billDescriptions[Math.floor(Math.random() * billDescriptions.length)];
            break;
          case 'Healthcare':
            const healthcareDescriptions = ['Doctor visit', 'Pharmacy', 'Dental checkup', 'Eye exam', 'Vitamins'];
            description = healthcareDescriptions[Math.floor(Math.random() * healthcareDescriptions.length)];
            break;
          case 'Education':
            const educationDescriptions = ['Course subscription', 'Textbooks', 'Online course', 'Workshop', 'Certification'];
            description = educationDescriptions[Math.floor(Math.random() * educationDescriptions.length)];
            break;
          default:
            description = 'Other expense';
        }
        
        const transaction: Transaction = {
          id: `txn_${transactionId++}`,
          date,
          amount: Math.round((Math.random() * 500 + 10) * 100) / 100,
          category: category,
          description: description,
          type: 'expense'
        };
        
        this.transactions.push(transaction);
      }
    });
    
    // Generate 20 income transactions (salary)
    for (let i = 0; i < 20; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - Math.floor(Math.random() * 180));
      
      const transaction: Transaction = {
        id: `txn_${transactionId++}`,
        date,
        amount: Math.round((Math.random() * 3000 + 1000) * 100) / 100,
        category: 'Salary',
        description: 'Monthly salary',
        type: 'income'
      };
      
      this.transactions.push(transaction);
    }

    // Sort by date (newest first)
    this.transactions.sort((a, b) => b.date.getTime() - a.date.getTime());
    this.transactionsSubject.next(this.transactions);
  }

  getTransactions(): Observable<Transaction[]> {
    return this.transactionsSubject.asObservable();
  }

  addTransaction(transaction: Transaction): void {
    transaction.id = `txn_${Date.now()}`;
    this.transactions.unshift(transaction);
    this.saveToStorage();
    this.transactionsSubject.next(this.transactions);
  }

  updateTransaction(id: string, updatedTransaction: Transaction): void {
    const index = this.transactions.findIndex(t => t.id === id);
    if (index !== -1) {
      this.transactions[index] = { ...updatedTransaction, id };
      this.saveToStorage();
      this.transactionsSubject.next(this.transactions);
    }
  }

  deleteTransaction(id: string): void {
    this.transactions = this.transactions.filter(t => t.id !== id);
    this.saveToStorage();
    this.transactionsSubject.next(this.transactions);
  }

  // Export methods
  exportToJSON(): void {
    this.storageService.exportToJSON(this.transactions);
  }

  exportToCSV(): void {
    this.storageService.exportToCSV(this.transactions);
  }

  clearAllData(): void {
    this.storageService.clearAllData();
    this.transactions = [];
    this.generateMockData();
    this.saveToStorage();
  }

  getFinancialSummary(): FinancialSummary {
    const income = this.transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = this.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalBalance = income - expenses;

    // Calculate monthly change (last 30 days vs previous 30 days)
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const last30Days = this.transactions
      .filter(t => t.date >= thirtyDaysAgo)
      .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);

    const previous30Days = this.transactions
      .filter(t => t.date >= sixtyDaysAgo && t.date < thirtyDaysAgo)
      .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);

    const monthlyChange = previous30Days === 0 ? 0 : ((last30Days - previous30Days) / previous30Days) * 100;

    return {
      totalBalance,
      totalIncome: income,
      totalExpenses: expenses,
      monthlyChange
    };
  }

  getSpendingByCategory(): SpendingCategory[] {
    const expensesByCategory = this.transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    const totalExpenses = Object.values(expensesByCategory).reduce((sum, amount) => sum + amount, 0);

    return Object.entries(expensesByCategory)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalExpenses === 0 ? 0 : (amount / totalExpenses) * 100
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  getBalanceTrend(): BalanceTrend[] {
    const trend: BalanceTrend[] = [];
    const now = new Date();
    
    // Generate daily balance for the last 30 days
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      
      const dayTransactions = this.transactions.filter(t => 
        t.date >= date && t.date < nextDay
      );
      
      const dayBalance = dayTransactions.reduce((sum, t) => 
        sum + (t.type === 'income' ? t.amount : -t.amount), 0
      );
      
      const previousBalance = trend.length > 0 ? trend[trend.length - 1].balance : 0;
      
      trend.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        balance: previousBalance + dayBalance
      });
    }
    
    return trend;
  }
}

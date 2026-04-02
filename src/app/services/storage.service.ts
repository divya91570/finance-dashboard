import { Injectable } from '@angular/core';
import { Transaction } from '../models/transaction.model';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly TRANSACTIONS_KEY = 'finance_transactions';
  private readonly USER_PREFERENCES_KEY = 'finance_preferences';

  constructor() {
    this.initializeStorage();
  }

  private initializeStorage(): void {
    if (!localStorage.getItem(this.TRANSACTIONS_KEY)) {
      // Initialize with empty array if no data exists
      localStorage.setItem(this.TRANSACTIONS_KEY, JSON.stringify([]));
    }
  }

  // Transactions storage
  saveTransactions(transactions: Transaction[]): void {
    try {
      localStorage.setItem(this.TRANSACTIONS_KEY, JSON.stringify(transactions));
    } catch (error) {
      console.error('Error saving transactions to localStorage:', error);
    }
  }

  loadTransactions(): Transaction[] {
    try {
      const data = localStorage.getItem(this.TRANSACTIONS_KEY);
      if (!data) return [];
      
      const parsed = JSON.parse(data);
      return parsed.map((t: any) => ({
        ...t,
        date: new Date(t.date)
      }));
    } catch (error) {
      console.error('Error loading transactions from localStorage:', error);
      return [];
    }
  }

  // Export functionality
  exportToJSON(transactions: Transaction[]): void {
    try {
      const dataStr = JSON.stringify(transactions, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      
      const link = document.createElement('a');
      link.href = URL.createObjectURL(dataBlob);
      link.download = `finance-transactions-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error('Error exporting to JSON:', error);
    }
  }

  exportToCSV(transactions: Transaction[]): void {
    try {
      const headers = ['Date', 'Description', 'Category', 'Amount', 'Type'];
      const csvContent = [
        headers.join(','),
        ...transactions.map(t => [
          t.date.toISOString().split('T')[0],
          `"${t.description}"`,
          `"${t.category}"`,
          t.amount.toString(),
          t.type
        ].join(','))
      ].join('\n');

      const dataBlob = new Blob([csvContent], { type: 'text/csv' });
      
      const link = document.createElement('a');
      link.href = URL.createObjectURL(dataBlob);
      link.download = `finance-transactions-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error('Error exporting to CSV:', error);
    }
  }

  // User preferences
  savePreferences(preferences: any): void {
    try {
      localStorage.setItem(this.USER_PREFERENCES_KEY, JSON.stringify(preferences));
    } catch (error) {
      console.error('Error saving preferences:', error);
    }
  }

  loadPreferences(): any {
    try {
      const data = localStorage.getItem(this.USER_PREFERENCES_KEY);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error('Error loading preferences:', error);
      return {};
    }
  }

  // Clear all data
  clearAllData(): void {
    try {
      localStorage.removeItem(this.TRANSACTIONS_KEY);
      localStorage.removeItem(this.USER_PREFERENCES_KEY);
      this.initializeStorage();
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }

  // Force data regeneration
  regenerateData(): void {
    this.clearAllData();
    console.log('Data cleared - Refresh page to regenerate with proper categorization');
  }

  // Get storage usage
  getStorageUsage(): { used: number; available: number; percentage: number } {
    try {
      const transactionsData = localStorage.getItem(this.TRANSACTIONS_KEY) || '';
      const preferencesData = localStorage.getItem(this.USER_PREFERENCES_KEY) || '';
      const used = (transactionsData.length + preferencesData.length) * 2; // Rough estimate
      const available = 5 * 1024 * 1024; // 5MB typical localStorage limit
      
      return {
        used,
        available,
        percentage: (used / available) * 100
      };
    } catch (error) {
      console.error('Error calculating storage usage:', error);
      return { used: 0, available: 0, percentage: 0 };
    }
  }
}

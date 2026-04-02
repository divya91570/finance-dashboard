import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DataService } from './data.service';
import { StorageService } from './storage.service';
import { Transaction } from '../models/transaction.model';

describe('DataService', () => {
  let service: DataService;
  let mockStorageService: any;

  beforeEach(() => {
    const spy = vi.fn();
    mockStorageService = {
      loadTransactions: vi.fn(),
      saveTransactions: vi.fn(),
      exportToJSON: vi.fn(),
      exportToCSV: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        DataService,
        { provide: StorageService, useValue: mockStorageService }
      ]
    });

    service = TestBed.inject(DataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTransactions', () => {
    it('should return observable of transactions', () => {
      const transactions: Transaction[] = [
        {
          id: '1',
          date: new Date(),
          amount: 100,
          category: 'Food',
          description: 'Test transaction',
          type: 'expense'
        }
      ];

      mockStorageService.loadTransactions.mockReturnValue(transactions);

      service.getTransactions().subscribe(result => {
        expect(result).toEqual(transactions);
      });

      expect(mockStorageService.loadTransactions).toHaveBeenCalled();
    });
  });

  describe('addTransaction', () => {
    it('should add a new transaction', () => {
      const transaction: Transaction = {
        id: '1',
        date: new Date(),
        amount: 100,
        category: 'Food',
        description: 'Test transaction',
        type: 'expense'
      };

      mockStorageService.loadTransactions.mockReturnValue([]);

      service.addTransaction(transaction);

      expect(mockStorageService.saveTransactions).toHaveBeenCalled();
    });

    it('should generate ID for new transaction', () => {
      const transaction: Partial<Transaction> = {
        date: new Date(),
        amount: 100,
        category: 'Food',
        description: 'Test transaction',
        type: 'expense'
      };

      mockStorageService.loadTransactions.mockReturnValue([]);

      service.addTransaction(transaction as Transaction);

      expect(transaction.id).toMatch(/^txn_\d+$/);
    });
  });

  describe('updateTransaction', () => {
    it('should update existing transaction', () => {
      const existingTransaction: Transaction = {
        id: '1',
        date: new Date(),
        amount: 100,
        category: 'Food',
        description: 'Test transaction',
        type: 'expense'
      };

      const updatedTransaction: Transaction = {
        ...existingTransaction,
        amount: 150
      };

      mockStorageService.loadTransactions.mockReturnValue([existingTransaction]);

      service.updateTransaction('1', updatedTransaction);

      expect(mockStorageService.saveTransactions).toHaveBeenCalled();
    });
  });

  describe('deleteTransaction', () => {
    it('should delete transaction by ID', () => {
      const transaction: Transaction = {
        id: '1',
        date: new Date(),
        amount: 100,
        category: 'Food',
        description: 'Test transaction',
        type: 'expense'
      };

      mockStorageService.loadTransactions.mockReturnValue([transaction]);

      service.deleteTransaction('1');

      expect(mockStorageService.saveTransactions).toHaveBeenCalled();
    });
  });

  describe('getFinancialSummary', () => {
    it('should calculate correct financial summary', () => {
      const transactions: Transaction[] = [
        {
          id: '1',
          date: new Date(),
          amount: 3000,
          category: 'Salary',
          description: 'Monthly salary',
          type: 'income'
        },
        {
          id: '2',
          date: new Date(),
          amount: 100,
          category: 'Food',
          description: 'Grocery shopping',
          type: 'expense'
        },
        {
          id: '3',
          date: new Date(),
          amount: 50,
          category: 'Transport',
          description: 'Gas station',
          type: 'expense'
        }
      ];

      mockStorageService.loadTransactions.mockReturnValue(transactions);

      const summary = service.getFinancialSummary();

      expect(summary.totalIncome).toBe(3000);
      expect(summary.totalExpenses).toBe(150);
      expect(summary.totalBalance).toBe(2850);
    });
  });

  describe('getSpendingByCategory', () => {
    it('should group expenses by category', () => {
      const transactions: Transaction[] = [
        {
          id: '1',
          date: new Date(),
          amount: 100,
          category: 'Food',
          description: 'Grocery shopping',
          type: 'expense'
        },
        {
          id: '2',
          date: new Date(),
          amount: 50,
          category: 'Food',
          description: 'Restaurant',
          type: 'expense'
        },
        {
          id: '3',
          date: new Date(),
          amount: 75,
          category: 'Transport',
          description: 'Gas station',
          type: 'expense'
        }
      ];

      mockStorageService.loadTransactions.mockReturnValue(transactions);

      const spendingByCategory = service.getSpendingByCategory();

      expect(spendingByCategory.length).toBe(2);
      expect(spendingByCategory.find(cat => cat.category === 'Food')?.amount).toBe(150);
      expect(spendingByCategory.find(cat => cat.category === 'Transport')?.amount).toBe(75);
    });
  });

  describe('export functions', () => {
    it('should export to JSON', () => {
      const transactions: Transaction[] = [{
        id: '1',
        date: new Date(),
        amount: 100,
        category: 'Food',
        description: 'Test',
        type: 'expense'
      }];

      mockStorageService.loadTransactions.mockReturnValue(transactions);

      service.exportToJSON();

      expect(mockStorageService.exportToJSON).toHaveBeenCalledWith(transactions);
    });

    it('should export to CSV', () => {
      const transactions: Transaction[] = [{
        id: '1',
        date: new Date(),
        amount: 100,
        category: 'Food',
        description: 'Test',
        type: 'expense'
      }];

      mockStorageService.loadTransactions.mockReturnValue(transactions);

      service.exportToCSV();

      expect(mockStorageService.exportToCSV).toHaveBeenCalledWith(transactions);
    });
  });
});

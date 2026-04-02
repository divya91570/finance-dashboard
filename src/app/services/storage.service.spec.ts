import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { StorageService } from './storage.service';
import { Transaction } from '../models/transaction.model';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    service = new StorageService();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('saveTransactions', () => {
    it('should save transactions to localStorage', () => {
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

      service.saveTransactions(transactions);

      const savedData = localStorage.getItem('finance_transactions');
      expect(savedData).toBeTruthy();
      expect(JSON.parse(savedData!)).toEqual(transactions);
    });
  });

  describe('loadTransactions', () => {
    it('should load transactions from localStorage', () => {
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

      localStorage.setItem('finance_transactions', JSON.stringify(transactions));

      const loadedTransactions = service.loadTransactions();
      expect(loadedTransactions).toEqual(transactions);
    });

    it('should return empty array when no data exists', () => {
      const loadedTransactions = service.loadTransactions();
      expect(loadedTransactions).toEqual([]);
    });

    it('should handle corrupted data', () => {
      localStorage.setItem('finance_transactions', 'invalid json');

      const loadedTransactions = service.loadTransactions();
      expect(loadedTransactions).toEqual([]);
    });
  });

  describe('getStorageUsage', () => {
    it('should return storage usage information', () => {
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

      service.saveTransactions(transactions);

      const usage = service.getStorageUsage();
      expect(usage.used).toBeGreaterThan(0);
      expect(usage.available).toBeGreaterThan(0);
      expect(usage.percentage).toBeGreaterThanOrEqual(0);
      expect(usage.percentage).toBeLessThanOrEqual(100);
    });
  });

  describe('clearAllData', () => {
    it('should clear all data from localStorage', () => {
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

      service.saveTransactions(transactions);
      service.clearAllData();

      expect(localStorage.getItem('finance_transactions')).toBeNull();
    });
  });
});

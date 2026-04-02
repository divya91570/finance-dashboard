import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DataService } from '../../services/data.service';
import { Transaction } from '../../models/transaction.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.css']
})
export class TransactionsComponent implements OnInit {
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  
  // Filters
  searchTerm: string = '';
  selectedCategory: string = 'all';
  selectedType: 'income' | 'expense' | 'all' = 'all';
  sortBy: 'date' | 'amount' = 'date';
  sortOrder: 'asc' | 'desc' = 'desc';
  
  // Form for adding/editing transactions
  showAddForm: boolean = false;
  editingTransaction: Transaction | null = null;
  formData: Partial<Transaction> = {
    date: new Date(),
    amount: 0,
    category: '',
    description: '',
    type: 'expense'
  };

  constructor(
    private dataService: DataService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.dataService.getTransactions().subscribe(transactions => {
      this.transactions = transactions;
      this.applyFilters();
    });
  }

  applyFilters(): void {
    let filtered = [...this.transactions];

    // Search filter
    if (this.searchTerm) {
      filtered = filtered.filter(t => 
        t.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        t.category.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(t => t.category === this.selectedCategory);
    }

    // Type filter
    if (this.selectedType !== 'all') {
      filtered = filtered.filter(t => t.type === this.selectedType);
    }

    // Sorting
    filtered.sort((a, b) => {
      let comparison = 0;
      
      if (this.sortBy === 'date') {
        comparison = a.date.getTime() - b.date.getTime();
      } else if (this.sortBy === 'amount') {
        comparison = a.amount - b.amount;
      }
      
      return this.sortOrder === 'asc' ? comparison : -comparison;
    });

    this.filteredTransactions = filtered;
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = 'all';
    this.selectedType = 'all';
    this.sortBy = 'date';
    this.sortOrder = 'desc';
    this.applyFilters();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getTransactionIcon(category: string): string {
    const icons: Record<string, string> = {
      'Food': 'utensils',
      'Transport': 'car',
      'Entertainment': 'film',
      'Shopping': 'shopping-bag',
      'Bills': 'file-text',
      'Healthcare': 'heart',
      'Education': 'book',
      'Salary': 'briefcase'
    };
    return icons[category] || 'circle';
  }

  // Admin functions
  showAddTransactionForm(): void {
    this.showAddForm = true;
    this.editingTransaction = null;
    this.formData = {
      date: new Date(),
      amount: 0,
      category: '',
      description: '',
      type: 'expense'
    };
  }

  editTransaction(transaction: Transaction): void {
    this.showAddForm = true;
    this.editingTransaction = transaction;
    this.formData = { ...transaction };
  }

  saveTransaction(): void {
    if (!this.formData.category || !this.formData.description || !this.formData.amount) {
      return;
    }

    const transaction: Transaction = {
      id: this.editingTransaction?.id || '',
      date: this.formData.date || new Date(),
      amount: this.formData.amount || 0,
      category: this.formData.category || '',
      description: this.formData.description || '',
      type: this.formData.type || 'expense'
    };

    if (this.editingTransaction) {
      this.dataService.updateTransaction(this.editingTransaction.id, transaction);
    } else {
      this.dataService.addTransaction(transaction);
    }

    this.cancelForm();
  }

  deleteTransaction(id: string): void {
    if (confirm('Are you sure you want to delete this transaction?')) {
      this.dataService.deleteTransaction(id);
    }
  }

  cancelForm(): void {
    this.showAddForm = false;
    this.editingTransaction = null;
    this.formData = {
      date: new Date(),
      amount: 0,
      category: '',
      description: '',
      type: 'expense'
    };
  }
}

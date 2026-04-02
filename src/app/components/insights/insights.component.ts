import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../services/data.service';
import { SpendingCategory, Transaction } from '../../models/transaction.model';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-insights',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './insights.component.html',
  styleUrls: ['./insights.component.css']
})
export class InsightsComponent implements OnInit {
  insights: Insight[] = [];
  private transactions: Transaction[] = [];

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.dataService.getTransactions().pipe(take(1)).subscribe(transactions => {
      this.transactions = transactions;
      this.generateInsights();
    });
  }

  private generateInsights(): void {
    const spendingByCategory = this.dataService.getSpendingByCategory();
    const summary = this.dataService.getFinancialSummary();

    this.insights = [
      {
        type: 'warning',
        icon: 'trending-up',
        title: 'Highest Spending Category',
        description: spendingByCategory.length > 0 
          ? `You spent the most on ${spendingByCategory[0].category} (${this.formatCurrency(spendingByCategory[0].amount)})`
          : 'No spending data available',
        value: spendingByCategory.length > 0 ? this.formatCurrency(spendingByCategory[0].amount) : null,
        trend: null
      },
      {
        type: 'info',
        icon: 'calendar',
        title: 'Monthly Comparison',
        description: this.getMonthlyComparison(this.transactions),
        value: null,
        trend: this.getMonthlyTrend(this.transactions)
      },
      {
        type: 'success',
        icon: 'piggy-bank',
        title: 'Savings Rate',
        description: this.getSavingsRate(summary),
        value: this.getSavingsPercentage(summary),
        trend: null
      },
      {
        type: 'alert',
        icon: 'alert-circle',
        title: 'Budget Alert',
        description: this.getBudgetAlert(spendingByCategory),
        value: null,
        trend: null
      },
      {
        type: 'tip',
        icon: 'lightbulb',
        title: 'Spending Tip',
        description: this.getSpendingTip(spendingByCategory),
        value: null,
        trend: null
      }
    ];
  }

  private getMonthlyComparison(transactions: any[]): string {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const currentMonthTransactions = transactions.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
    
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    
    const lastMonthTransactions = transactions.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear;
    });
    
    const currentSpending = currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const lastSpending = lastMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    if (lastSpending === 0) {
      return `This month you spent ${this.formatCurrency(currentSpending)}`;
    }
    
    const change = ((currentSpending - lastSpending) / lastSpending) * 100;
    const direction = change > 0 ? 'more' : 'less';
    return `You spent ${Math.abs(change).toFixed(1)}% ${direction} than last month`;
  }

  private getMonthlyTrend(transactions: any[]): 'up' | 'down' | 'neutral' {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const currentMonthTransactions = transactions.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
    
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    
    const lastMonthTransactions = transactions.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear;
    });
    
    const currentSpending = currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const lastSpending = lastMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    if (currentSpending > lastSpending) return 'up';
    if (currentSpending < lastSpending) return 'down';
    return 'neutral';
  }

  private getSavingsRate(summary: any): string {
    if (summary.totalIncome === 0) {
      return 'Start tracking your income to see your savings rate';
    }
    const savingsRate = ((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100;
    return `You're saving ${savingsRate.toFixed(1)}% of your income`;
  }

  private getSavingsPercentage(summary: any): string {
    if (summary.totalIncome === 0) return '0%';
    const savingsRate = ((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100;
    return `${savingsRate.toFixed(1)}%`;
  }

  private getBudgetAlert(spendingByCategory: SpendingCategory[]): string {
    const highSpendingCategories = spendingByCategory.filter(cat => cat.percentage > 30);
    
    if (highSpendingCategories.length > 0) {
      return `${highSpendingCategories[0].category} represents ${highSpendingCategories[0].percentage.toFixed(1)}% of your spending`;
    }
    
    return 'Your spending is well distributed across categories';
  }

  private getSpendingTip(spendingByCategory: SpendingCategory[]): string {
    if (spendingByCategory.length === 0) {
      return 'Start categorizing your expenses to get personalized tips';
    }
    
    const topCategory = spendingByCategory[0];
    if (topCategory.category === 'Food' && topCategory.percentage > 25) {
      return 'Consider meal planning to reduce food expenses';
    }
    
    if (topCategory.category === 'Entertainment' && topCategory.percentage > 15) {
      return 'Look for free entertainment options to save money';
    }
    
    if (topCategory.category === 'Transport' && topCategory.percentage > 20) {
      return 'Consider public transport or carpooling to reduce transport costs';
    }
    
    return `Your ${topCategory.category} spending is within reasonable limits`;
  }

  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  getInsightIcon(type: string): string {
    const icons: Record<string, string> = {
      'success': 'check-circle',
      'warning': 'alert-triangle',
      'info': 'info',
      'alert': 'alert-circle',
      'tip': 'lightbulb'
    };
    return icons[type] || 'info';
  }

  getInsightColor(type: string): string {
    const colors: Record<string, string> = {
      'success': 'text-green-600 bg-green-50 border-green-200',
      'warning': 'text-yellow-600 bg-yellow-50 border-yellow-200',
      'info': 'text-blue-600 bg-blue-50 border-blue-200',
      'alert': 'text-red-600 bg-red-50 border-red-200',
      'tip': 'text-purple-600 bg-purple-50 border-purple-200'
    };
    return colors[type] || 'text-gray-600 bg-gray-50 border-gray-200';
  }

  exportData(format: 'json' | 'csv'): void {
    if (format === 'json') {
      this.dataService.exportToJSON();
    } else if (format === 'csv') {
      this.dataService.exportToCSV();
    }
  }

  clearData(): void {
    if (confirm('Are you sure you want to clear all data? This will regenerate the demo data with proper categorization.')) {
      this.dataService.clearAllData();
      setTimeout(() => {
        window.location.reload();
      }, 100);
    }
  }
}

interface Insight {
  type: 'success' | 'warning' | 'info' | 'alert' | 'tip';
  icon: string;
  title: string;
  description: string;
  value: string | null;
  trend: 'up' | 'down' | 'neutral' | null;
}

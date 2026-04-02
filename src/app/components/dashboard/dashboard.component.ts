import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../services/data.service';
import { FinancialSummary, SpendingCategory, BalanceTrend } from '../../models/transaction.model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  summary: FinancialSummary | null = null;
  spendingByCategory: SpendingCategory[] = [];
  balanceTrend: BalanceTrend[] = [];
  
  // Chart data
  balanceChartData: any;
  spendingChartData: any;
  
  // Chart options
  balanceChartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => this.formatCurrency(value as number)
        }
      }
    }
  };

  spendingChartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    }
  };
  
  private destroy$ = new Subject<void>();

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDashboardData(): void {
    this.summary = this.dataService.getFinancialSummary();
    this.spendingByCategory = this.dataService.getSpendingByCategory();
    this.balanceTrend = this.dataService.getBalanceTrend();
    
    this.setupBalanceChart();
    this.setupSpendingChart();
  }

  private setupBalanceChart(): void {
    this.balanceChartData = {
      labels: this.balanceTrend.map(t => t.date),
      datasets: [{
        label: 'Balance',
        data: this.balanceTrend.map(t => t.balance),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      }]
    };
  }

  private setupSpendingChart(): void {
    const topCategories = this.spendingByCategory.slice(0, 6);
    
    this.spendingChartData = {
      labels: topCategories.map(c => c.category),
      datasets: [{
        data: topCategories.map(c => c.amount),
        backgroundColor: [
          '#ef4444', '#f97316', '#eab308', '#84cc16', 
          '#06b6d4', '#8b5cf6'
        ],
        borderWidth: 0
      }]
    };
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  getChangeColor(change: number): string {
    return change >= 0 ? 'text-green-600' : 'text-red-600';
  }

  getChangeIcon(change: number): string {
    return change >= 0 ? '↑' : '↓';
  }

  getCategoryColor(category: string): string {
    const colors: Record<string, string> = {
      'Food': '#ef4444',
      'Transport': '#f97316',
      'Entertainment': '#eab308',
      'Shopping': '#84cc16',
      'Bills': '#06b6d4',
      'Healthcare': '#8b5cf6',
      'Education': '#ec4899',
      'Salary': '#10b981'
    };
    return colors[category] || '#6b7280';
  }

  abs(value: number): number {
    return Math.abs(value);
  }
}

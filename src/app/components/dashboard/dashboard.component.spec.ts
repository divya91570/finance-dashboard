import { TestBed } from '@angular/core/testing';
import { ComponentFixture } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { DataService } from '../../services/data.service';
import { FinancialSummary, SpendingCategory, BalanceTrend } from '../../models/transaction.model';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let mockDataService: jasmine.SpyObj<DataService>;

  const mockSummary: FinancialSummary = {
    totalBalance: 2850,
    totalIncome: 3000,
    totalExpenses: 150,
    monthlyChange: 5.2
  };

  const mockSpendingByCategory: SpendingCategory[] = [
    { category: 'Food', amount: 150, percentage: 66.7 },
    { category: 'Transport', amount: 75, percentage: 33.3 }
  ];

  const mockBalanceTrend: BalanceTrend[] = [
    { date: '2024-01-01', balance: 2500 },
    { date: '2024-01-02', balance: 2600 }
  ];

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('DataService', [
      'getFinancialSummary',
      'getSpendingByCategory',
      'getBalanceTrend'
    ]);

    spy.getFinancialSummary.and.returnValue(mockSummary);
    spy.getSpendingByCategory.and.returnValue(mockSpendingByCategory);
    spy.getBalanceTrend.and.returnValue(mockBalanceTrend);

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        { provide: DataService, useValue: spy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    mockDataService = TestBed.inject(DataService) as jasmine.SpyObj<DataService>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load dashboard data on init', () => {
    expect(mockDataService.getFinancialSummary).toHaveBeenCalled();
    expect(mockDataService.getSpendingByCategory).toHaveBeenCalled();
    expect(mockDataService.getBalanceTrend).toHaveBeenCalled();
  });

  it('should set summary data', () => {
    expect(component.summary).toEqual(mockSummary);
  });

  it('should set spending by category data', () => {
    expect(component.spendingByCategory).toEqual(mockSpendingByCategory);
  });

  it('should set balance trend data', () => {
    expect(component.balanceTrend).toEqual(mockBalanceTrend);
  });

  describe('formatCurrency', () => {
    it('should format currency correctly', () => {
      const result = component.formatCurrency(1234.56);
      expect(result).toBe('$1,234.56');
    });

    it('should format zero correctly', () => {
      const result = component.formatCurrency(0);
      expect(result).toBe('$0.00');
    });

    it('should format negative numbers', () => {
      const result = component.formatCurrency(-100);
      expect(result).toBe('-$100.00');
    });
  });

  describe('getChangeColor', () => {
    it('should return green class for positive change', () => {
      const result = component.getChangeColor(5.2);
      expect(result).toBe('text-green-600');
    });

    it('should return red class for negative change', () => {
      const result = component.getChangeColor(-2.5);
      expect(result).toBe('text-red-600');
    });

    it('should return green class for zero change', () => {
      const result = component.getChangeColor(0);
      expect(result).toBe('text-green-600');
    });
  });

  describe('getChangeIcon', () => {
    it('should return up arrow for positive change', () => {
      const result = component.getChangeIcon(5.2);
      expect(result).toBe('↑');
    });

    it('should return down arrow for negative change', () => {
      const result = component.getChangeIcon(-2.5);
      expect(result).toBe('↓');
    });

    it('should return up arrow for zero change', () => {
      const result = component.getChangeIcon(0);
      expect(result).toBe('↑');
    });
  });

  describe('getCategoryColor', () => {
    it('should return correct color for known categories', () => {
      expect(component.getCategoryColor('Food')).toBe('#ef4444');
      expect(component.getCategoryColor('Transport')).toBe('#f97316');
      expect(component.getCategoryColor('Salary')).toBe('#10b981');
    });

    it('should return default color for unknown categories', () => {
      const result = component.getCategoryColor('Unknown');
      expect(result).toBe('#6b7280');
    });
  });

  describe('abs', () => {
    it('should return absolute value for positive numbers', () => {
      const result = component.abs(5.2);
      expect(result).toBe(5.2);
    });

    it('should return absolute value for negative numbers', () => {
      const result = component.abs(-2.5);
      expect(result).toBe(2.5);
    });

    it('should return zero for zero', () => {
      const result = component.abs(0);
      expect(result).toBe(0);
    });
  });

  describe('chart data setup', () => {
    it('should set up balance chart data', () => {
      expect(component.balanceChartData).toBeDefined();
      expect(component.balanceChartData.labels).toEqual(['2024-01-01', '2024-01-02']);
      expect(component.balanceChartData.datasets[0].data).toEqual([2500, 2600]);
    });

    it('should set up spending chart data', () => {
      expect(component.spendingChartData).toBeDefined();
      expect(component.spendingChartData.labels).toEqual(['Food', 'Transport']);
      expect(component.spendingChartData.datasets[0].data).toEqual([150, 75]);
    });

    it('should set up chart options', () => {
      expect(component.balanceChartOptions).toBeDefined();
      expect(component.spendingChartOptions).toBeDefined();
      expect(component.balanceChartOptions.responsive).toBe(true);
      expect(component.spendingChartOptions.responsive).toBe(true);
    });
  });
});

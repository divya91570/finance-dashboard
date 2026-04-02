# Finance Dashboard

A comprehensive finance tracking application built with Angular that helps users monitor their financial activity, track transactions, and gain insights into their spending patterns.

## Features

### 📊 Dashboard Overview
- **Summary Cards**: View total balance, income, and expenses at a glance
- **Balance Trend**: Visualize your financial balance over the last 30 days
- **Spending Breakdown**: Pie chart showing expenses by category
- **Top Categories**: Quick view of your highest spending categories

### 💳 Transactions Management
- **Complete CRUD Operations**: Add, edit, and delete transactions
- **Advanced Filtering**: Filter by category, type, date range, and search terms
- **Sorting Options**: Sort by date or amount in ascending/descending order
- **Transaction Categories**: Organize expenses into meaningful categories

### 🎭 Role-Based Access Control
- **Viewer Role**: Read-only access to view financial data
- **Admin Role**: Full access to add, edit, and delete transactions
- **Easy Role Switching**: Toggle between roles for demonstration

### 💡 Financial Insights
- **Spending Analysis**: Automated insights about your financial habits
- **Monthly Comparisons**: Compare spending month-over-month
- **Savings Rate**: Track your savings percentage
- **Budget Alerts**: Get notified about high-spending categories
- **Smart Tips**: Personalized recommendations based on your spending

### 🎨 User Experience
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Modern UI**: Clean, intuitive interface with smooth animations
- **Data Persistence**: All data saved to local storage

### 📤 Export Functionality
- **JSON Export**: Download transaction data in JSON format
- **CSV Export**: Export data for use in spreadsheet applications

## Technology Stack

- **Frontend**: Angular 21 with TypeScript
- **Charts**: Chart.js with ng2-charts
- **Icons**: Lucide Angular
- **Styling**: Custom CSS with CSS variables for theming
- **Data Storage**: LocalStorage for persistence

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm start
   ```

3. **Open your browser**
   Navigate to `http://localhost:4200`

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── dashboard/          # Main dashboard component
│   │   ├── transactions/       # Transaction management
│   │   ├── insights/           # Financial insights
│   │   ├── header/            # Application header
│   │   └── navigation/        # Navigation menu
│   ├── services/
│   │   ├── data.service.ts     # Data management
│   │   ├── auth.service.ts     # Role management
│   │   └── storage.service.ts  # Local storage operations
│   ├── models/
│   │   └── transaction.model.ts # Data models
│   ├── app.config.ts          # Angular configuration
│   ├── app.routes.ts          # Routing configuration
│   ├── app.html               # Main template
│   └── app.ts                # Root component
└── styles.css                # Global styles
```

## Data Models

### Transaction
```typescript
interface Transaction {
  id: string;
  date: Date;
  amount: number;
  category: string;
  description: string;
  type: 'income' | 'expense';
}
```

## Role-Based Access

### Viewer Role
- ✅ View dashboard and financial summaries
- ✅ Browse and filter transactions
- ✅ Export data
- ❌ Cannot add, edit, or delete transactions

### Admin Role
- ✅ All viewer permissions
- ✅ Add new transactions
- ✅ Edit existing transactions
- ✅ Delete transactions
- ✅ Access to all management features

## Data Persistence

The application uses localStorage to persist:
- All transaction data
- User preferences (theme, role selection)
- Filter settings

---

**Built with ❤️ using Angular**

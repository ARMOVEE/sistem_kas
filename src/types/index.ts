export type PeriodType = "week" | "month" | "year";

export interface Student {
  id: string;
  nim: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
}

export interface Payment {
  id: string;
  student_id: string;
  amount: number;
  paid_at: string; // YYYY-MM-DD
  note: string | null;
  created_by: string | null;
  created_at: string;
  student?: {
    nim: string;
    full_name: string;
  };
}

export interface Expense {
  id: string;
  amount: number;
  spent_at: string; // YYYY-MM-DD
  category: string;
  description: string;
  created_by: string | null;
  created_at: string;
}

export interface KasSettings {
  id: number;
  weekly_amount: number;
  start_date: string; // YYYY-MM-DD
  class_name: string;
  updated_at: string;
  initial_balance?: number; // Saldo awal kas fisik (opening balance)
  initial_balance_note?: string | null; // Catatan asal saldo awal
}

export type StudentKasStatus = "LUNAS" | "SEBAGIAN" | "BELUM_BAYAR" | "MENUNGGAK";

export interface MonthStatusBreakdown {
  monthIndex: number;
  monthKey: string;
  monthLabel: string;
  requiredAmount: number;
  allocatedAmount: number;
  shortfallAmount: number;
  status: "LUNAS" | "SEBAGIAN" | "BELUM_BAYAR";
}

export interface StudentStatusResult {
  studentId: string;
  nim: string;
  fullName: string;
  isActive: boolean;
  status: StudentKasStatus;
  shortfallAmount?: number;
  elapsedWeeks: number;
  weeklyAmount: number;
  startDate: string;
  totalRequired: number;
  totalPaid: number;
  arrearsAmount: number;
  unpaidWeeks: number;
  advanceAmount: number;
  advanceWeeks: number;
  recentPayments: Array<{
    id: string;
    amount: number;
    paid_at: string;
    note: string | null;
  }>;
  monthBreakdowns?: MonthStatusBreakdown[];
}

export interface ChartBucket {
  label: string;
  key: string;
  amount: number;
  count: number;
}

export interface DashboardSummary {
  period: PeriodType;
  refDate: string;
  periodLabel: string;
  startDate: string;
  endDate: string;
  totalIncomePeriod: number;
  transactionCountPeriod: number;
  totalExpensePeriod: number;
  expenseCountPeriod: number;
  netBalancePeriod: number;
  totalAllTimeIncome: number;
  totalAllTimeExpense: number;
  totalAllTimeBalance: number;
  initialBalance?: number;
  activeStudentCount: number;
  lunasCount: number;
  menunggakCount: number;
  totalArrears: number;
  chartData: ChartBucket[];
  recentTransactions: Payment[];
  recentExpenses: Expense[];
}

export interface ArrearItem {
  student: Student;
  totalRequired: number;
  totalPaid: number;
  arrearsAmount: number;
  unpaidWeeks: number;
  lastPaymentDate: string | null;
}

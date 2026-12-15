import { useMemo, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { calculateFinanceSummary } from '@/engines/calculations';
import { useAppStore } from '@/stores/app-store';

interface FinTransaction {
  id: string;
  tx_type: string;
  amount_inr: number;
}

export function FinanceWorkspace() {
  const [tab, setTab] = useState<'transactions' | 'budgets'>('transactions');
  const { hideFinancialBalances, setHideFinancialBalances } = useAppStore();
  const txs = useSupabaseTable<FinTransaction>('fin_transactions');

  const summary = useMemo(() => calculateFinanceSummary(txs.data), [txs.data]);
  const fmt = (val: number) => (hideFinancialBalances ? '₹ •••••' : `₹${val.toLocaleString('en-IN')}`);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab('transactions')}
            className={`px-3 py-1.5 rounded text-xs font-medium border ${
              tab === 'transactions'
                ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
            }`}
          >
            Personal Transactions
          </button>
          <button
            type="button"
            onClick={() => setTab('budgets')}
            className={`px-3 py-1.5 rounded text-xs font-medium border ${
              tab === 'budgets'
                ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
            }`}
          >
            Budgets, Savings, FD/RD & Loans
          </button>
        </div>

        <button
          type="button"
          onClick={() => setHideFinancialBalances(!hideFinancialBalances)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--m360-border)] text-xs"
        >
          {hideFinancialBalances ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {hideFinancialBalances ? 'Show Balances' : 'Hide Balances'}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)]">Personal Income</div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">{fmt(summary.income)}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)]">Personal Expenses</div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">{fmt(summary.expenses)}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)]">Net Cash Flow</div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">{fmt(summary.netCashFlow)}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)]">Savings Rate</div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">
            {summary.savingsRate !== null ? `${summary.savingsRate}%` : '—'}
          </div>
        </div>
      </div>

      {tab === 'transactions' ? (
        <ModuleCrudPage
          moduleId="finance"
          title="Personal Finance Ledger"
          subtitle="Strictly separate from ZENTRO business finance · Zero bank passwords, UPI PINs, or OTPs"
          tableName="fin_transactions"
          fields={[
            { key: 'title', label: 'Description', type: 'text', required: true },
            {
              key: 'tx_type',
              label: 'Type',
              type: 'select',
              options: [
                { value: 'expense', label: 'Expense' },
                { value: 'income', label: 'Income' },
                { value: 'investment', label: 'Investment' },
                { value: 'loan_repayment', label: 'Loan / EMI' },
              ],
            },
            { key: 'category', label: 'Category', type: 'text', required: true, placeholder: 'Food, Travel, Books' },
            { key: 'amount_inr', label: 'Amount (INR)', type: 'number', required: true },
            {
              key: 'payment_method',
              label: 'Method',
              type: 'select',
              options: [
                { value: 'upi', label: 'UPI' },
                { value: 'cash', label: 'Cash' },
                { value: 'bank', label: 'Bank' },
                { value: 'card', label: 'Card' },
              ],
            },
            { key: 'tx_date', label: 'Date', type: 'date' },
          ]}
          columns={[
            { key: 'title', label: 'Description' },
            { key: 'tx_type', label: 'Type' },
            { key: 'category', label: 'Category' },
            { key: 'amount_inr', label: 'Amount ₹', isNumeric: true },
            { key: 'payment_method', label: 'Method' },
            { key: 'tx_date', label: 'Date' },
          ]}
        />
      ) : (
        <ModuleCrudPage
          moduleId="finance"
          title="Budgets, Emergency Fund, FD/RD & Loans"
          subtitle="Savings targets, category limits, lent & borrowed tracking"
          tableName="fin_budgets_goals"
          fields={[
            { key: 'title', label: 'Title', type: 'text', required: true },
            {
              key: 'kind',
              label: 'Kind',
              type: 'select',
              options: [
                { value: 'monthly_budget', label: 'Monthly Budget' },
                { value: 'savings_goal', label: 'Savings Goal' },
                { value: 'emergency_fund', label: 'Emergency Fund' },
                { value: 'fd', label: 'Fixed Deposit' },
                { value: 'rd', label: 'Recurring Deposit' },
                { value: 'loan', label: 'Loan / EMI' },
                { value: 'lent', label: 'Money Lent' },
                { value: 'borrowed', label: 'Money Borrowed' },
              ],
            },
            { key: 'target_amount_inr', label: 'Target ₹', type: 'number', required: true },
            { key: 'current_amount_inr', label: 'Current ₹', type: 'number' },
            { key: 'due_date', label: 'Target Date', type: 'date' },
          ]}
          columns={[
            { key: 'title', label: 'Title' },
            { key: 'kind', label: 'Kind' },
            { key: 'current_amount_inr', label: 'Current ₹', isNumeric: true },
            { key: 'target_amount_inr', label: 'Target ₹', isNumeric: true },
          ]}
        />
      )}
    </div>
  );
}

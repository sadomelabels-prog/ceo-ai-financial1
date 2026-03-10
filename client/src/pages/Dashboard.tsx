import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, TrendingDown, DollarSign, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: financials, isLoading: financialsLoading } = trpc.financials.summary.useQuery();
  const { data: transactions, isLoading: transactionsLoading } = trpc.transactions.list.useQuery();
  const { data: complianceEvents } = trpc.compliance.events.useQuery();

  // Calculate cash flow data
  const getCashFlowData = () => {
    if (!transactions) return [];
    
    const monthlyData: Record<string, { income: number; expenses: number }> = {};
    
    transactions.forEach(tx => {
      const date = new Date(tx.transactionDate);
      const monthKey = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { income: 0, expenses: 0 };
      }
      
      if (tx.type === 'income') {
        monthlyData[monthKey].income += tx.amount / 100;
      } else {
        monthlyData[monthKey].expenses += tx.amount / 100;
      }
    });

    return Object.entries(monthlyData).map(([month, data]) => ({
      month,
      income: Math.round(data.income),
      expenses: Math.round(data.expenses),
      net: Math.round(data.income - data.expenses),
    }));
  };

  // Calculate expense breakdown
  const getExpenseBreakdown = () => {
    if (!transactions) return [];
    
    const expenseData: Record<string, number> = {};
    
    transactions.forEach(tx => {
      if (tx.type === 'expense') {
        expenseData[tx.category] = (expenseData[tx.category] || 0) + (tx.amount / 100);
      }
    });

    return Object.entries(expenseData).map(([category, amount]) => ({
      name: category,
      value: Math.round(amount),
    }));
  };

  const COLORS = ['#06b6d4', '#f97316', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b'];

  const upcomingCompliance = complianceEvents?.filter(e => !e.completed).slice(0, 3) || [];

  const cashFlowData = getCashFlowData();
  const expenseBreakdown = getExpenseBreakdown();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-8">
      {/* Background glow effect */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-2 gradient-text">Financial Dashboard</h1>
          <p className="text-slate-400">Welcome back, {user?.name || 'User'}</p>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Revenue Card */}
          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                Total Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              {financialsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-white mb-2">
                    R{(financials?.income || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-slate-400">
                    {(financials?.transactionCount || 0)} transactions
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Expenses Card */}
          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-orange-400" />
                Total Expenses
              </CardTitle>
            </CardHeader>
            <CardContent>
              {financialsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-white mb-2">
                    R{(financials?.expenses || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-slate-400">
                    {financials && financials.expenses > 0 ? `${Math.round((financials.expenses / financials.income) * 100)}% of revenue` : 'No expenses'}
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Net Profit Card */}
          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-green-400" />
                Net Profit
              </CardTitle>
            </CardHeader>
            <CardContent>
              {financialsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className={`text-3xl font-bold mb-2 ${(financials?.netProfit || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    R{(financials?.netProfit || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-slate-400">
                    {financials && financials.netProfit >= 0 ? 'Profitable' : 'Loss'}
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Tax Estimate Card */}
          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-400" />
                Tax Estimate
              </CardTitle>
            </CardHeader>
            <CardContent>
              {financialsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-white mb-2">
                    R{(financials?.estimatedTax || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-slate-400">
                    28% corporate tax
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Cash Flow Chart */}
          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl lg:col-span-2">
            <CardHeader>
              <CardTitle>Cash Flow Trend</CardTitle>
              <CardDescription>Income vs Expenses over time</CardDescription>
            </CardHeader>
            <CardContent>
              {transactionsLoading ? (
                <Skeleton className="h-80 w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={cashFlowData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="month" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                    <Legend />
                    <Bar dataKey="income" fill="#06b6d4" />
                    <Bar dataKey="expenses" fill="#f97316" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Expense Breakdown */}
          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl">
            <CardHeader>
              <CardTitle>Expense Breakdown</CardTitle>
              <CardDescription>By category</CardDescription>
            </CardHeader>
            <CardContent>
              {transactionsLoading ? (
                <Skeleton className="h-80 w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: R${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {expenseBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Compliance Events */}
        <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl">
          <CardHeader>
            <CardTitle>Upcoming Compliance Deadlines</CardTitle>
            <CardDescription>Important dates you need to remember</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingCompliance.length > 0 ? (
              <div className="space-y-4">
                {upcomingCompliance.map((event) => (
                  <div key={event.id} className="flex items-start gap-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
                    <div className={`w-3 h-3 rounded-full mt-1.5 ${event.category === 'sars' ? 'bg-cyan-500' : event.category === 'cipc' ? 'bg-orange-500' : 'bg-slate-500'}`}></div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-white">{event.title}</h4>
                      <p className="text-sm text-slate-400 mt-1">{event.description}</p>
                      <p className="text-xs text-slate-500 mt-2">
                        Due: {new Date(event.dueDate).toLocaleDateString('en-ZA')}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${event.category === 'sars' ? 'bg-cyan-500/20 text-cyan-300' : event.category === 'cipc' ? 'bg-orange-500/20 text-orange-300' : 'bg-slate-500/20 text-slate-300'}`}>
                      {event.category.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400">No upcoming compliance events</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

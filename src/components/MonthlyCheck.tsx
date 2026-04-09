import React, { useMemo } from 'react';
import { format, isSameMonth, subMonths, startOfMonth } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { IndianRupee, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { Transaction } from '../types';

interface MonthlyCheckProps {
  transactions: Transaction[];
}

export function MonthlyCheck({ transactions }: MonthlyCheckProps) {
  const now = new Date();
  
  const stats = useMemo(() => {
    const currentMonth = transactions.filter(t => isSameMonth(new Date(t.date), now));
    const previousMonth = transactions.filter(t => isSameMonth(new Date(t.date), subMonths(now, 1)));

    const currentTotal = currentMonth.reduce((sum, t) => sum + t.amount, 0);
    const previousTotal = previousMonth.reduce((sum, t) => sum + t.amount, 0);
    
    const percentageChange = previousTotal === 0 
      ? (currentTotal > 0 ? 100 : 0) 
      : ((currentTotal - previousTotal) / previousTotal) * 100;

    return {
      currentTotal,
      previousTotal,
      percentageChange
    };
  }, [transactions, now]);

  const monthlyData = useMemo(() => {
    const dataMap = new Map<string, number>();
    
    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = subMonths(now, i);
      dataMap.set(format(d, 'MMM yyyy'), 0);
    }

    transactions.forEach(t => {
      const monthKey = format(new Date(t.date), 'MMM yyyy');
      if (dataMap.has(monthKey)) {
        dataMap.set(monthKey, (dataMap.get(monthKey) || 0) + t.amount);
      }
    });

    return Array.from(dataMap.entries()).map(([name, total]) => ({
      name,
      total
    }));
  }, [transactions, now]);

  const modeData = useMemo(() => {
    const currentMonth = transactions.filter(t => isSameMonth(new Date(t.date), now));
    const upi = currentMonth.filter(t => t.mode === 'UPI').reduce((sum, t) => sum + t.amount, 0);
    const cash = currentMonth.filter(t => t.mode === 'Cash').reduce((sum, t) => sum + t.amount, 0);
    
    return [
      { name: 'UPI', value: upi },
      { name: 'Cash', value: cash }
    ];
  }, [transactions, now]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-navy-900 border border-white/10 p-3 rounded-xl shadow-xl">
          <p className="text-slate-300 text-sm mb-1">{label}</p>
          <p className="text-emerald-400 font-semibold flex items-center">
            <IndianRupee className="w-3 h-3 mr-1" />
            {payload[0].value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-bl-full pointer-events-none" />
          <p className="text-slate-400 text-sm font-medium mb-1">This Month</p>
          <h3 className="text-3xl font-bold text-white flex items-center">
            <IndianRupee className="w-6 h-6 mr-1 text-emerald-400" />
            {stats.currentTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </h3>
          <div className="mt-4 flex items-center text-sm">
            {stats.percentageChange > 0 ? (
              <span className="text-red-400 flex items-center bg-red-400/10 px-2 py-1 rounded-lg">
                <TrendingUp className="w-4 h-4 mr-1" />
                +{stats.percentageChange.toFixed(1)}%
              </span>
            ) : (
              <span className="text-emerald-400 flex items-center bg-emerald-400/10 px-2 py-1 rounded-lg">
                <TrendingDown className="w-4 h-4 mr-1" />
                {stats.percentageChange.toFixed(1)}%
              </span>
            )}
            <span className="text-slate-500 ml-2">vs last month</span>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl">
          <p className="text-slate-400 text-sm font-medium mb-1">Previous Month</p>
          <h3 className="text-2xl font-bold text-slate-200 flex items-center">
            <IndianRupee className="w-5 h-5 mr-1 text-slate-400" />
            {stats.previousTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </h3>
          <div className="mt-4 flex items-center text-sm text-slate-500">
            <Activity className="w-4 h-4 mr-1" />
            Historical baseline
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-center">
          <p className="text-slate-400 text-sm font-medium mb-4">Current Month Split</p>
          <div className="space-y-3">
            {modeData.map(mode => (
              <div key={mode.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">{mode.name}</span>
                  <span className="text-white font-medium">
                    ₹{mode.value.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="w-full bg-black/20 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${mode.name === 'UPI' ? 'bg-emerald-500' : 'bg-blue-500'}`}
                    style={{ 
                      width: stats.currentTotal > 0 
                        ? `${(mode.value / stats.currentTotal) * 100}%` 
                        : '0%' 
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="glass-panel p-6 rounded-3xl">
        <h3 className="text-lg font-semibold text-white mb-6">6-Month Trend</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#94a3b8" 
                fontSize={12} 
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                stroke="#94a3b8" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `₹${value}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="total" 
                stroke="#10b981" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorTotal)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

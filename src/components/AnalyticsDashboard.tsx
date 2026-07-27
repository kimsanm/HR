import React from 'react';
import { Employee, AttendanceRecord, LeaveRequest, PayrollRecord } from '../types';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  DollarSign, 
  Users, 
  CheckCircle2, 
  AlertCircle,
  PieChart,
  ShieldCheck
} from 'lucide-react';

interface AnalyticsDashboardProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  payrollRecords: PayrollRecord[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  employees,
  attendanceRecords,
  leaveRequests,
  payrollRecords,
}) => {
  const totalEmployees = employees.length || 1;
  const totalLogs = attendanceRecords.length || 1;
  const onTimeCount = attendanceRecords.filter((a) => a.status === 'On Time').length;
  const lateCount = attendanceRecords.filter((a) => a.status === 'Late').length;
  const attendanceRate = Math.round((onTimeCount / totalLogs) * 100);

  const totalPayrollUSD = payrollRecords.reduce((sum, p) => sum + p.netSalaryUSD, 0);
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending').length;

  // Departmental breakdown data
  const deptData: Record<string, { count: number; payroll: number }> = {};
  employees.forEach((emp) => {
    if (!deptData[emp.department]) {
      deptData[emp.department] = { count: 0, payroll: 0 };
    }
    deptData[emp.department].count += 1;
    deptData[emp.department].payroll += emp.baseSalary;
  });

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-md flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 sm:p-3 bg-indigo-950 border border-indigo-800 text-indigo-400 rounded-xl shrink-0">
            <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-xl font-bold text-white">HR & Payroll Analytics</h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              Attendance rates, tardiness trends, monthly payroll costs, and department metrics.
            </p>
          </div>
        </div>
      </div>

      {/* Top KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Overall Attendance Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{attendanceRate}%</p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-2">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${attendanceRate}%` }} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Monthly Payroll Expenditure</span>
            <DollarSign className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">${totalPayrollUSD.toLocaleString()}</p>
          <p className="text-xs text-slate-500">៛{(totalPayrollUSD * 4100).toLocaleString()} KHR</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Tardiness / Lateness Rate</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold text-amber-600">{Math.round((lateCount / totalLogs) * 100)}%</p>
          <p className="text-xs text-slate-500">{lateCount} late arrivals flagged</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Leave Applications</span>
            <AlertCircle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{pendingLeaves}</p>
          <p className="text-xs text-slate-500">Awaiting HR manager review</p>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Department Payroll Distribution */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-base">Departmental Payroll Allocation</h3>
            <span className="text-xs text-slate-500">Base Salary USD</span>
          </div>

          <div className="space-y-4 pt-2">
            {Object.entries(deptData).map(([dept, data]) => {
              const pct = Math.round((data.payroll / (totalPayrollUSD || 1)) * 100);
              return (
                <div key={dept} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-800">
                    <span>{dept} ({data.count} Staff)</span>
                    <span className="font-mono font-bold">${data.payroll} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-sky-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(pct, 15)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Attendance Punctuality Breakdown */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">
            Attendance Punctuality Ratio
          </h3>

          <div className="flex items-center justify-center py-4">
            <div className="relative w-36 h-36 rounded-full border-8 border-emerald-500 border-t-amber-500 flex items-center justify-center">
              <div className="text-center">
                <p className="text-2xl font-extrabold text-slate-900">{attendanceRate}%</p>
                <p className="text-[10px] text-slate-500 uppercase font-bold">On-Time</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-2">
            <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 flex items-center space-x-2">
              <span className="w-3 h-3 bg-emerald-500 rounded-full" />
              <div>
                <p className="font-bold text-emerald-900">On Time</p>
                <p className="text-[11px] text-emerald-700">{onTimeCount} Logs</p>
              </div>
            </div>

            <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200 flex items-center space-x-2">
              <span className="w-3 h-3 bg-amber-500 rounded-full" />
              <div>
                <p className="font-bold text-amber-900">Late Arrival</p>
                <p className="text-[11px] text-amber-700">{lateCount} Logs</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

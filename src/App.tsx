import React, { useState } from 'react';
import { ActiveView, Employee, AttendanceRecord, LeaveRequest, PayrollRecord, GeofenceConfig } from './types';
import { 
  INITIAL_EMPLOYEES, 
  INITIAL_ATTENDANCE, 
  INITIAL_LEAVE_REQUESTS, 
  DEFAULT_GEOFENCE 
} from './mockData';
import { generateKHQRString } from './utils/khqr';
import { Navbar } from './components/Navbar';
import { ScannerView } from './components/ScannerView';
import { SelfServicePortal } from './components/SelfServicePortal';
import { PayrollAutomation } from './components/PayrollAutomation';
import { KHQRDisbursal } from './components/KHQRDisbursal';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { EmployeeDirectory } from './components/EmployeeDirectory';
import { SettingsView } from './components/SettingsView';
import { Sparkles, Shield, Cpu, Heart } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('scanner');

  // Application Global State
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [geofence, setGeofence] = useState<GeofenceConfig>(DEFAULT_GEOFENCE);

  // Initial Payroll records state
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>(() => {
    return INITIAL_EMPLOYEES.map((emp) => {
      const netUSD = emp.baseSalary + 72 - 5 - 35;
      return {
        id: `pay-${emp.id}`,
        employeeId: emp.id,
        employeeName: emp.name,
        monthYear: 'July 2026',
        baseSalary: emp.baseSalary,
        workedDays: 21,
        totalWorkingDays: 22,
        otHours: 6,
        otPay: 72,
        lateCount: 1,
        lateDeduction: 5,
        taxWithholding: 35,
        netSalaryUSD: netUSD,
        netSalaryKHR: Math.round(netUSD * 4100),
        status: 'Approved',
        khqrString: generateKHQRString({
          accountName: emp.name.toUpperCase(),
          bakongAccountId: emp.khqrAccount,
          bankName: emp.khqrBankName,
          amountUSD: netUSD,
          merchantName: 'AURA HR SERVICES',
        }),
      };
    });
  });

  // Handlers
  const handleAddAttendance = (record: AttendanceRecord) => {
    setAttendanceRecords((prev) => [record, ...prev]);
  };

  const handleAddLeaveRequest = (req: LeaveRequest) => {
    setLeaveRequests((prev) => [req, ...prev]);
  };

  const handleAddEmployee = (emp: Employee) => {
    setEmployees((prev) => [...prev, emp]);
  };

  const handleUpdatePayroll = (updated: PayrollRecord[]) => {
    setPayrollRecords(updated);
  };

  const handleMarkPayrollAsPaid = (payrollId: string, txnRef: string) => {
    setPayrollRecords((prev) =>
      prev.map((p) => (p.id === payrollId ? { ...p, status: 'Paid', transactionRef: txnRef } : p))
    );
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const todayCheckIns = attendanceRecords.filter((a) => a.date === todayStr);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        employeeCount={employees.length}
        todayCheckInsCount={todayCheckIns.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-20 lg:pb-6">
        {activeView === 'scanner' && (
          <ScannerView
            employees={employees}
            attendanceRecords={attendanceRecords}
            onAddAttendance={handleAddAttendance}
            geofence={geofence}
          />
        )}

        {activeView === 'self_service' && (
          <SelfServicePortal
            employees={employees}
            attendanceRecords={attendanceRecords}
            leaveRequests={leaveRequests}
            onAddLeaveRequest={handleAddLeaveRequest}
            payrollRecords={payrollRecords}
          />
        )}

        {activeView === 'payroll' && (
          <PayrollAutomation
            employees={employees}
            attendanceRecords={attendanceRecords}
            payrollRecords={payrollRecords}
            onUpdatePayroll={handleUpdatePayroll}
            onNavigateToKHQR={() => setActiveView('khqr')}
          />
        )}

        {activeView === 'khqr' && (
          <KHQRDisbursal
            employees={employees}
            payrollRecords={payrollRecords}
            onMarkAsPaid={handleMarkPayrollAsPaid}
          />
        )}

        {activeView === 'leave_requests' && (
          <SelfServicePortal
            employees={employees}
            attendanceRecords={attendanceRecords}
            leaveRequests={leaveRequests}
            onAddLeaveRequest={handleAddLeaveRequest}
            payrollRecords={payrollRecords}
          />
        )}

        {activeView === 'analytics' && (
          <AnalyticsDashboard
            employees={employees}
            attendanceRecords={attendanceRecords}
            leaveRequests={leaveRequests}
            payrollRecords={payrollRecords}
          />
        )}

        {activeView === 'employees' && (
          <EmployeeDirectory employees={employees} onAddEmployee={handleAddEmployee} />
        )}

        {activeView === 'settings' && (
          <SettingsView geofence={geofence} onUpdateGeofence={setGeofence} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <div className="p-1 rounded bg-indigo-950 text-indigo-400 border border-indigo-800/50">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-slate-200">Smart HR & Payroll System</span>
            <span className="text-slate-600">|</span>
            <span>Gemini 3.6 Flash & Bakong KHQR Standard</span>
          </div>

          <div className="flex items-center space-x-4 text-slate-500">
            <div className="flex items-center space-x-1">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>Geofence GPS Protected</span>
            </div>
            <div className="flex items-center space-x-1">
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              <span>Face AI Verification Active</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

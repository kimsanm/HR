import React, { useState, useEffect } from 'react';
import { Employee, AttendanceRecord, LeaveRequest, PayrollRecord } from '../types';
import { renderQRCodeDataUrl } from '../utils/khqr';
import { 
  UserCheck, 
  QrCode, 
  CalendarDays, 
  FileText, 
  Clock, 
  DollarSign, 
  Plus, 
  Printer, 
  CheckCircle2, 
  AlertCircle, 
  Download,
  Building2
} from 'lucide-react';

interface SelfServicePortalProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  onAddLeaveRequest: (req: LeaveRequest) => void;
  payrollRecords: PayrollRecord[];
}

export const SelfServicePortal: React.FC<SelfServicePortalProps> = ({
  employees,
  attendanceRecords,
  leaveRequests,
  onAddLeaveRequest,
  payrollRecords,
}) => {
  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[0]?.id || '');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  
  // Leave Request Form state
  const [leaveType, setLeaveType] = useState<LeaveRequest['leaveType']>('Annual Leave');
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState<string>('');
  const [leaveSuccessMsg, setLeaveSuccessMsg] = useState<string>('');

  // Payslip modal state
  const [showPayslipModal, setShowPayslipModal] = useState<boolean>(false);

  const selectedEmp = employees.find((e) => e.id === selectedEmpId) || employees[0];

  // Filter personal attendance logs
  const personalLogs = attendanceRecords.filter((a) => a.employeeId === selectedEmp.id);
  const personalLeaves = leaveRequests.filter((l) => l.employeeId === selectedEmp.id);
  const personalPayroll = payrollRecords.find((p) => p.employeeId === selectedEmp.id) || {
    id: `pay-${selectedEmp.id}`,
    employeeId: selectedEmp.id,
    employeeName: selectedEmp.name,
    monthYear: 'July 2026',
    baseSalary: selectedEmp.baseSalary,
    workedDays: 21,
    totalWorkingDays: 22,
    otHours: 6,
    otPay: 72,
    lateCount: 1,
    lateDeduction: 5,
    taxWithholding: 45,
    netSalaryUSD: selectedEmp.baseSalary + 72 - 5 - 45,
    netSalaryKHR: Math.round((selectedEmp.baseSalary + 72 - 5 - 45) * 4100),
    status: 'Approved',
    khqrString: '',
  };

  useEffect(() => {
    if (selectedEmp?.qrBadgeCode) {
      renderQRCodeDataUrl(selectedEmp.qrBadgeCode).then((url) => setQrDataUrl(url));
    }
  }, [selectedEmp]);

  const handleSubmitLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    const newLeave: LeaveRequest = {
      id: `lv-${Date.now()}`,
      employeeId: selectedEmp.id,
      employeeName: selectedEmp.name,
      leaveType,
      startDate,
      endDate,
      totalDays,
      reason,
      status: 'Pending',
      requestedAt: new Date().toISOString().split('T')[0],
    };

    onAddLeaveRequest(newLeave);
    setReason('');
    setLeaveSuccessMsg('Leave request submitted successfully for manager approval.');
    setTimeout(() => setLeaveSuccessMsg(''), 4000);
  };

  const handlePrintPayslip = () => {
    window.print();
  };

  const onTimeCount = personalLogs.filter((l) => l.status === 'On Time').length;
  const totalLogs = personalLogs.length || 1;
  const onTimePercentage = Math.round((onTimeCount / totalLogs) * 100);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Top Employee Switcher Header */}
      <div className="bg-slate-900 text-white p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <img
            src={selectedEmp.avatarUrl}
            alt={selectedEmp.name}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover border-2 border-indigo-500 shadow-md shrink-0"
          />
          <div>
            <div className="flex items-center space-x-2 flex-wrap">
              <h2 className="text-base sm:text-xl font-bold text-white">{selectedEmp.name}</h2>
              {selectedEmp.nameKhmer && (
                <span className="text-xs sm:text-sm font-semibold text-indigo-300 font-serif">
                  ({selectedEmp.nameKhmer})
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400">
              {selectedEmp.position} • <strong className="text-slate-300">{selectedEmp.department}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Switch Portal Account
            </label>
            <select
              id="switch-portal-employee"
              value={selectedEmpId}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-xs font-semibold text-white rounded-xl px-3 py-2 focus:outline-hidden w-full sm:w-auto"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} - {emp.department}
                </option>
              ))}
            </select>
          </div>

          <button
            id="open-payslip-btn"
            onClick={() => setShowPayslipModal(true)}
            className="flex items-center justify-center space-x-1.5 px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition-all shrink-0"
          >
            <FileText className="w-4 h-4" />
            <span>View Salary Slip</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Attendance</span>
            <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{onTimePercentage}%</p>
          <p className="text-[10px] sm:text-xs text-slate-500 truncate">{onTimeCount} On-time logs</p>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Base Salary</span>
            <DollarSign className="w-4 h-4 text-indigo-600 shrink-0" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">${selectedEmp.baseSalary}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 truncate">KHR ~{(selectedEmp.baseSalary * 4100).toLocaleString()}</p>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Leave Quota</span>
            <CalendarDays className="w-4 h-4 text-amber-600 shrink-0" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">14 Days</p>
          <p className="text-[10px] sm:text-xs text-slate-500 truncate">Out of 18 total</p>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Net Salary</span>
            <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-600">${personalPayroll.netSalaryUSD}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 truncate">Status: {personalPayroll.status}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Digital QR Badge & Leave Request Form */}
        <div className="lg:col-span-5 space-y-6">
          {/* Digital Employee QR Badge */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col items-center text-center space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 w-full justify-center">
              <QrCode className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-white text-sm">Mobile Digital QR Access Badge</h3>
            </div>

            {qrDataUrl && (
              <div className="bg-white p-3 rounded-2xl shadow-xl border-4 border-indigo-500/30">
                <img src={qrDataUrl} alt="Employee QR Badge" className="w-48 h-48" />
              </div>
            )}

            <div>
              <p className="font-mono text-xs font-bold text-indigo-300">{selectedEmp.qrBadgeCode}</p>
              <p className="text-[11px] text-slate-400 mt-1">
                Scan at company entry kiosk or present to HR scanner for instant check-in.
              </p>
            </div>
          </div>

          {/* Submit Leave Request Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <CalendarDays className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-slate-900 text-base">Submit Leave Request</h3>
            </div>

            <form onSubmit={handleSubmitLeave} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 uppercase block mb-1">Leave Type</label>
                <select
                  id="leave-type-select"
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as LeaveRequest['leaveType'])}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium focus:outline-hidden"
                >
                  <option value="Annual Leave">Annual Leave</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Unpaid Leave">Unpaid Leave</option>
                  <option value="Maternity Leave">Maternity Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 uppercase block mb-1">Start Date</label>
                  <input
                    id="leave-start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 uppercase block mb-1">End Date</label>
                  <input
                    id="leave-end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 uppercase block mb-1">Reason / Notes</label>
                <textarea
                  id="leave-reason-input"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Provide reason for leave request..."
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-medium focus:outline-hidden"
                  required
                />
              </div>

              <button
                id="submit-leave-btn"
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl transition-all shadow-md shadow-indigo-600/20 text-xs flex items-center justify-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Submit Leave Application</span>
              </button>

              {leaveSuccessMsg && (
                <p className="text-xs text-emerald-600 font-semibold bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                  {leaveSuccessMsg}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Right Column: Attendance Records & Leave Status */}
        <div className="lg:col-span-7 space-y-6">
          {/* My Leave Applications */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">
              My Leave Applications & Approval Status
            </h3>

            {personalLeaves.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No recent leave requests submitted.</p>
            ) : (
              <div className="space-y-3">
                {personalLeaves.map((l) => (
                  <div
                    key={l.id}
                    className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900">{l.leaveType}</span>
                        <span className="text-slate-500">({l.totalDays} Days)</span>
                      </div>
                      <p className="text-slate-600 text-[11px] mt-0.5">{l.startDate} to {l.endDate}</p>
                      <p className="text-slate-500 text-[11px] italic mt-1">"{l.reason}"</p>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full font-bold text-[11px] ${
                        l.status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : l.status === 'Pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {l.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Attendance History */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">
              Personal Attendance Logs ({personalLogs.length})
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="p-3 rounded-l-xl">Date & Time</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">GPS Geofence</th>
                    <th className="p-3 rounded-r-xl">Face Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                  {personalLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="p-3 font-mono">{log.date} {log.time}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${log.type === 'Check-In' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {log.type}
                        </span>
                      </td>
                      <td className="p-3 font-bold">{log.status}</td>
                      <td className="p-3 font-mono text-slate-600">{log.geofenceDistMeters}m from HQ</td>
                      <td className="p-3 font-semibold text-emerald-600">
                        {log.faceVerified ? `AI ${log.faceConfidenceScore}%` : 'Manual'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Salary Slip Modal */}
      {showPayslipModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-8 shadow-2xl space-y-4 sm:space-y-6 border border-slate-200 max-h-[92vh] overflow-y-auto animate-scaleUp">
            {/* Header Voucher Banner */}
            <div className="flex items-start justify-between border-b border-slate-200 pb-3 sm:pb-4 gap-2">
              <div className="flex items-center space-x-2.5 sm:space-x-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shrink-0">
                  <Building2 className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-lg font-bold text-slate-900 leading-tight">AURA HR SERVICES CO., LTD</h2>
                  <p className="text-[10px] sm:text-xs text-slate-500">Official Monthly Employee Salary Voucher</p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] sm:text-xs font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full">
                  {personalPayroll.monthYear}
                </span>
                <p className="text-[9px] sm:text-[10px] font-mono text-slate-400 mt-1">REF: {personalPayroll.id}</p>
              </div>
            </div>

            {/* Employee Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <p className="text-slate-500 font-semibold text-[11px]">Employee Name:</p>
                <p className="font-bold text-slate-900 text-xs sm:text-sm">{selectedEmp.name} ({selectedEmp.nameKhmer || ''})</p>
                <p className="text-slate-600 text-[11px]">{selectedEmp.position}</p>
              </div>
              <div>
                <p className="text-slate-500 font-semibold text-[11px]">Department & Bank:</p>
                <p className="font-bold text-slate-900 text-xs">{selectedEmp.department}</p>
                <p className="text-slate-600 font-mono text-[11px]">{selectedEmp.khqrBankName}: {selectedEmp.khqrAccount}</p>
              </div>
            </div>

            {/* Salary Calculation Breakdown */}
            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px] border-b pb-1">
                Earnings & Deductions Summary
              </h4>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">Base Salary (Monthly)</span>
                <span className="font-mono font-bold">${personalPayroll.baseSalary.toFixed(2)}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">Overtime Pay ({personalPayroll.otHours} hours @ $12/hr)</span>
                <span className="font-mono font-bold text-emerald-600">+${personalPayroll.otPay.toFixed(2)}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">Late Attendance Penalty ({personalPayroll.lateCount} incidents)</span>
                <span className="font-mono font-bold text-rose-600">-${personalPayroll.lateDeduction.toFixed(2)}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">Estimated Tax Withholding</span>
                <span className="font-mono font-bold text-slate-700">-${personalPayroll.taxWithholding.toFixed(2)}</span>
              </div>

              <div className="flex justify-between py-2 bg-indigo-50 p-3 rounded-xl border border-indigo-100 text-sm font-bold text-slate-900">
                <span>NET PAYOUT AMOUNT</span>
                <div className="text-right">
                  <p className="text-indigo-700">${personalPayroll.netSalaryUSD.toFixed(2)} USD</p>
                  <p className="text-xs text-slate-500 font-normal">
                    KHR {personalPayroll.netSalaryKHR.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Actions Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <button
                id="close-payslip-modal"
                onClick={() => setShowPayslipModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
              >
                Close
              </button>

              <button
                id="print-payslip-btn"
                onClick={handlePrintPayslip}
                className="flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-md"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save Salary Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

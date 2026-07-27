export type ActiveView = 
  | 'scanner' 
  | 'self_service' 
  | 'payroll' 
  | 'khqr' 
  | 'analytics' 
  | 'leave_requests' 
  | 'employees' 
  | 'settings';

export interface Employee {
  id: string;
  name: string;
  nameKhmer?: string;
  position: string;
  department: string;
  email: string;
  phone: string;
  baseSalary: number; // in USD
  khqrAccount: string; // e.g. "sophea_chan@acleda"
  khqrBankName: string; // e.g. "ACLEDA Bank" / "ABA Bank"
  avatarUrl: string;
  qrBadgeCode: string;
  joinDate: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'Check-In' | 'Check-Out';
  timestamp: string; // ISO string
  date: string; // YYYY-MM-DD
  time: string; // HH:mm:ss
  status: 'On Time' | 'Late' | 'Early Leave' | 'Overtime';
  geofenceDistMeters: number;
  isGeofenceValid: boolean;
  latitude: number;
  longitude: number;
  faceVerified: boolean;
  faceConfidenceScore: number;
  snapshotUrl?: string;
  qrCodeScanned: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'Annual Leave' | 'Sick Leave' | 'Unpaid Leave' | 'Maternity Leave';
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
  approvedBy?: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  monthYear: string; // e.g. "July 2026"
  baseSalary: number;
  workedDays: number;
  totalWorkingDays: number;
  otHours: number;
  otPay: number;
  lateCount: number;
  lateDeduction: number;
  taxWithholding: number;
  netSalaryUSD: number;
  netSalaryKHR: number;
  status: 'Draft' | 'Approved' | 'Paid';
  paidAt?: string;
  khqrString: string;
  transactionRef?: string;
}

export interface GeofenceConfig {
  officeName: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  enabled: boolean;
}

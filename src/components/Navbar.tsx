import React from 'react';
import { ActiveView } from '../types';
import { 
  Camera, 
  UserCheck, 
  DollarSign, 
  QrCode, 
  BarChart3, 
  Users, 
  MapPin, 
  Sparkles,
  CalendarDays
} from 'lucide-react';

interface NavbarProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  employeeCount: number;
  todayCheckInsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  employeeCount,
  todayCheckInsCount,
}) => {
  const navItems: { id: ActiveView; label: string; shortLabel: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'scanner', label: 'QR & Face Check-In', shortLabel: 'Check-In', icon: <Camera className="w-4 h-4 sm:w-5 sm:h-5" />, badge: `${todayCheckInsCount}` },
    { id: 'self_service', label: 'Employee Portal', shortLabel: 'Portal', icon: <UserCheck className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'payroll', label: 'Payroll Automation', shortLabel: 'Payroll', icon: <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'khqr', label: 'KHQR Disbursal', shortLabel: 'KHQR Pay', icon: <QrCode className="w-4 h-4 sm:w-5 sm:h-5" />, badge: 'Bakong' },
    { id: 'leave_requests', label: 'Leave Requests', shortLabel: 'Leaves', icon: <CalendarDays className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', icon: <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'employees', label: 'Staff Directory', shortLabel: 'Staff', icon: <Users className="w-4 h-4 sm:w-5 sm:h-5" />, badge: `${employeeCount}` },
    { id: 'settings', label: 'GPS Geofence', shortLabel: 'GPS', icon: <MapPin className="w-4 h-4 sm:w-5 sm:h-5" /> },
  ];

  // Primary mobile bottom navigation items
  const primaryMobileItems = navItems.filter((item) =>
    ['scanner', 'self_service', 'payroll', 'khqr', 'analytics'].includes(item.id)
  );

  return (
    <>
      <header className="bg-slate-900 text-slate-100 border-b border-slate-800 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Brand Logo & Title */}
            <div className="flex items-center space-x-2.5 sm:space-x-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-sky-500 to-emerald-400 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
                <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 animate-pulse" />
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5 sm:space-x-2">
                  <span className="font-bold text-sm sm:text-lg tracking-tight text-white truncate">Smart HR & Payroll</span>
                  <span className="bg-emerald-950 text-emerald-400 border border-emerald-800/60 text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded-full font-semibold shrink-0">
                    KHQR & GPS
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-400 hidden sm:block">
                  CamHR Enterprise Attendance, Geofencing & Bakong Disbursal System
                </p>
              </div>
            </div>

            {/* Desktop Navigation Bar Tabs */}
            <nav className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => {
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-tab-${item.id}`}
                    onClick={() => setActiveView(item.id)}
                    className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 relative ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Mobile View Selector Dropdown */}
            <div className="lg:hidden flex items-center">
              <select
                id="mobile-nav-select"
                value={activeView}
                onChange={(e) => setActiveView(e.target.value as ActiveView)}
                className="bg-slate-800 text-xs font-bold text-white border border-slate-700 rounded-xl px-2.5 py-1.5 focus:outline-hidden max-w-[140px] truncate"
              >
                {navItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Fixed Mobile Phone Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-2 py-1.5 flex items-center justify-around shadow-2xl">
        {primaryMobileItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              id={`mobile-bottom-tab-${item.id}`}
              onClick={() => setActiveView(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all min-w-[56px] ${
                isActive
                  ? 'text-indigo-400 font-bold bg-slate-800/80'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                {item.icon}
                {item.badge && (
                  <span className="absolute -top-1 -right-2 bg-indigo-600 text-white text-[8px] font-mono px-1 rounded-full font-bold">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};

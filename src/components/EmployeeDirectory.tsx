import React, { useState } from 'react';
import { Employee } from '../types';
import { renderQRCodeDataUrl } from '../utils/khqr';
import { 
  Users, 
  UserPlus, 
  QrCode, 
  Mail, 
  Phone, 
  DollarSign, 
  Building2, 
  Search,
  CheckCircle2,
  X
} from 'lucide-react';

interface EmployeeDirectoryProps {
  employees: Employee[];
  onAddEmployee: (emp: Employee) => void;
}

export const EmployeeDirectory: React.FC<EmployeeDirectoryProps> = ({
  employees,
  onAddEmployee,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [selectedQrEmp, setSelectedQrEmp] = useState<Employee | null>(null);
  const [qrModalImg, setQrModalImg] = useState<string>('');

  // Add form state
  const [name, setName] = useState('');
  const [nameKhmer, setNameKhmer] = useState('');
  const [position, setPosition] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [baseSalary, setBaseSalary] = useState(1000);
  const [khqrAccount, setKhqrAccount] = useState('');
  const [khqrBankName, setKhqrBankName] = useState('ABA Bank');

  const filteredEmployees = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenQrBadge = (emp: Employee) => {
    setSelectedQrEmp(emp);
    renderQRCodeDataUrl(emp.qrBadgeCode).then((url) => setQrModalImg(url));
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !position || !email) return;

    const newEmp: Employee = {
      id: `emp-00${employees.length + 1}`,
      name,
      nameKhmer,
      position,
      department,
      email,
      phone: phone || '+855 12 000 111',
      baseSalary: Number(baseSalary) || 1000,
      khqrAccount: khqrAccount || `${name.toLowerCase().replace(/\s+/g, '')}@aba`,
      khqrBankName,
      avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
      qrBadgeCode: `EMP-00${employees.length + 1}-${name.toUpperCase().replace(/\s+/g, '-')}-2026`,
      joinDate: new Date().toISOString().split('T')[0],
    };

    onAddEmployee(newEmp);
    setShowAddModal(false);

    // Reset form
    setName('');
    setNameKhmer('');
    setPosition('');
    setEmail('');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Top Bar */}
      <div className="bg-slate-900 text-white p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 sm:p-3 bg-indigo-950 border border-indigo-800 text-indigo-400 rounded-xl shrink-0">
            <Users className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-xl font-bold text-white">Employee Directory ({employees.length})</h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              Staff profiles, base salaries, KHQR Bakong bank accounts, and digital badges.
            </p>
          </div>
        </div>

        <button
          id="add-staff-btn"
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition-all shrink-0 w-full sm:w-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Employee</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          id="search-employee-input"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search staff by name, department, or role..."
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500 shadow-xs"
        />
      </div>

      {/* Staff Roster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEmployees.map((emp) => (
          <div
            key={emp.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-indigo-300 transition-all space-y-4"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <img
                  src={emp.avatarUrl}
                  alt={emp.name}
                  className="w-12 h-12 rounded-2xl object-cover border-2 border-indigo-500"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{emp.name}</h4>
                  {emp.nameKhmer && <p className="text-xs font-semibold text-indigo-600 font-serif">{emp.nameKhmer}</p>}
                  <p className="text-xs text-slate-500">{emp.position}</p>
                </div>
              </div>

              <button
                id={`view-qr-badge-${emp.id}`}
                onClick={() => handleOpenQrBadge(emp)}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors"
                title="View Digital Access Badge"
              >
                <QrCode className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between">
                <span>Department:</span>
                <span className="font-bold text-slate-800">{emp.department}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Base Salary:</span>
                <span className="font-mono font-bold text-emerald-600">${emp.baseSalary}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>KHQR Account:</span>
                <span className="font-mono text-slate-800">{emp.khqrBankName}: {emp.khqrAccount}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-2xl space-y-4 border border-slate-200 max-h-[92vh] overflow-y-auto animate-scaleUp">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base">Add New Staff Member</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Full Name (English)</label>
                  <input
                    id="new-emp-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sokheng Meas"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Full Name (Khmer)</label>
                  <input
                    id="new-emp-name-kh"
                    type="text"
                    value={nameKhmer}
                    onChange={(e) => setNameKhmer(e.target.value)}
                    placeholder="e.g. មាស សុខហេង"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Job Position</label>
                  <input
                    id="new-emp-pos"
                    type="text"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="e.g. UI/UX Designer"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Department</label>
                  <select
                    id="new-emp-dept"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Operations">Operations</option>
                    <option value="Finance">Finance</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Email</label>
                  <input
                    id="new-emp-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sokheng@company.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Base Monthly Salary (USD)</label>
                  <input
                    id="new-emp-salary"
                    type="number"
                    value={baseSalary}
                    onChange={(e) => setBaseSalary(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Bakong KHQR Bank</label>
                  <select
                    id="new-emp-bank"
                    value={khqrBankName}
                    onChange={(e) => setKhqrBankName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium"
                  >
                    <option value="ABA Bank">ABA Bank</option>
                    <option value="ACLEDA Bank">ACLEDA Bank</option>
                    <option value="Wing Bank">Wing Bank</option>
                    <option value="Sathapana Bank">Sathapana Bank</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Bakong Account ID</label>
                  <input
                    id="new-emp-khqr-acc"
                    type="text"
                    value={khqrAccount}
                    onChange={(e) => setKhqrAccount(e.target.value)}
                    placeholder="000999888@aba"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium font-mono"
                  />
                </div>
              </div>

              <button
                id="save-new-employee-btn"
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all shadow-md text-xs mt-2"
              >
                Save Employee Profile
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Digital QR Badge Preview Modal */}
      {selectedQrEmp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center space-y-4 border border-slate-200 animate-scaleUp">
            <h3 className="font-bold text-slate-900 text-base">Digital Access QR Badge</h3>
            <div className="bg-slate-900 text-white p-5 rounded-2xl space-y-3">
              <img src={selectedQrEmp.avatarUrl} alt="" className="w-16 h-16 rounded-full mx-auto border-2 border-indigo-400 object-cover" />
              <div>
                <h4 className="font-bold text-sm">{selectedQrEmp.name}</h4>
                <p className="text-xs text-indigo-300">{selectedQrEmp.position}</p>
              </div>

              {qrModalImg && (
                <div className="bg-white p-2 rounded-xl inline-block">
                  <img src={qrModalImg} alt="QR Badge" className="w-40 h-40" />
                </div>
              )}
              <p className="font-mono text-[10px] text-slate-400">{selectedQrEmp.qrBadgeCode}</p>
            </div>

            <button
              id="close-qr-badge-modal"
              onClick={() => setSelectedQrEmp(null)}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 rounded-xl text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

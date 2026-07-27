import React, { useState, useEffect } from 'react';
import { Employee, PayrollRecord } from '../types';
import { renderQRCodeDataUrl } from '../utils/khqr';
import { 
  QrCode, 
  CheckCircle2, 
  Copy, 
  Building2, 
  ExternalLink, 
  Download, 
  Send, 
  Check, 
  Sparkles,
  Smartphone
} from 'lucide-react';

interface KHQRDisbursalProps {
  employees: Employee[];
  payrollRecords: PayrollRecord[];
  onMarkAsPaid: (payrollId: string, txnRef: string) => void;
}

export const KHQRDisbursal: React.FC<KHQRDisbursalProps> = ({
  employees,
  payrollRecords,
  onMarkAsPaid,
}) => {
  const [qrImages, setQrImages] = useState<Record<string, string>>({});
  const [selectedRecord, setSelectedRecord] = useState<PayrollRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [simulatingPaid, setSimulatingPaid] = useState<boolean>(false);

  // Render QR codes for all payroll items
  useEffect(() => {
    payrollRecords.forEach((record) => {
      if (record.khqrString) {
        renderQRCodeDataUrl(record.khqrString).then((dataUrl) => {
          setQrImages((prev) => ({ ...prev, [record.id]: dataUrl }));
        });
      }
    });
  }, [payrollRecords]);

  const handleCopyKhqr = (id: string, khqrStr: string) => {
    navigator.clipboard.writeText(khqrStr);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleSimulatePayment = () => {
    if (!selectedRecord) return;
    setSimulatingPaid(true);

    setTimeout(() => {
      const txn = `TXN-BAKONG-${Math.floor(100000 + Math.random() * 900000)}`;
      onMarkAsPaid(selectedRecord.id, txn);
      setSelectedRecord((prev) => prev ? { ...prev, status: 'Paid', transactionRef: txn } : null);
      setSimulatingPaid(false);
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Top Header */}
      <div className="bg-slate-900 text-white p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 sm:p-3 bg-red-950 border border-red-800/80 text-red-400 rounded-xl shrink-0">
            <QrCode className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2 flex-wrap">
              <h2 className="text-base sm:text-xl font-bold text-white">KHQR Bakong Disbursal</h2>
              <span className="bg-red-900/60 text-red-300 border border-red-700 text-[9px] sm:text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
                NBC Standard
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              Direct payroll settlement via Cambodia Bakong KHQR across ABA, ACLEDA, Wing & Sathapana.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 bg-slate-800 p-2 rounded-xl border border-slate-700 text-[11px] sm:text-xs text-slate-300 shrink-0">
          <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Scan with any Mobile Banking App</span>
        </div>
      </div>

      {/* Grid of KHQR Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {payrollRecords.map((record) => {
          const emp = employees.find((e) => e.id === record.employeeId);
          const qrImg = qrImages[record.id];
          const isPaid = record.status === 'Paid';

          return (
            <div
              key={record.id}
              className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-xs space-y-3.5 sm:space-y-4 transition-all relative overflow-hidden ${
                isPaid ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200 hover:border-indigo-300'
              }`}
            >
              {/* Bakong Top Header Line */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 sm:pb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-red-600 text-white font-bold flex items-center justify-center text-[9px] sm:text-[10px] font-mono tracking-tighter">
                    KHQR
                  </div>
                  <span className="font-bold text-slate-900 text-xs">{emp?.khqrBankName || 'Bakong Bank'}</span>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {isPaid ? 'paid' : 'pending'}
                </span>
              </div>

              {/* Employee & Amount Details */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{record.employeeName}</h4>
                  <p className="text-xs text-slate-500 font-mono">{emp?.khqrAccount}</p>
                </div>

                <div className="text-right">
                  <p className="font-extrabold text-slate-900 text-base">${record.netSalaryUSD.toFixed(2)}</p>
                  <p className="text-[11px] text-slate-500 font-medium">៛{record.netSalaryKHR.toLocaleString()}</p>
                </div>
              </div>

              {/* Rendered KHQR Code Container */}
              <div className="flex justify-center bg-slate-50 p-3 rounded-2xl border border-slate-200 relative">
                {qrImg ? (
                  <img src={qrImg} alt="KHQR Code" className="w-40 h-40 object-contain rounded-xl" />
                ) : (
                  <div className="w-40 h-40 flex items-center justify-center text-slate-400 text-xs font-mono">
                    Generating KHQR...
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 pt-1">
                <button
                  id={`scan-khqr-btn-${record.id}`}
                  onClick={() => setSelectedRecord(record)}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Scan & Pay</span>
                </button>

                <button
                  id={`copy-khqr-btn-${record.id}`}
                  onClick={() => handleCopyKhqr(record.id, record.khqrString)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                  title="Copy KHQR Code String"
                >
                  {copiedId === record.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Scan KHQR Payment Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-sm sm:max-w-md w-full p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 border border-slate-200 text-center max-h-[92vh] overflow-y-auto animate-scaleUp">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 bg-red-600 text-white text-[10px] font-mono font-bold rounded flex items-center justify-center">
                  KHQR
                </span>
                <span className="font-bold text-slate-900 text-xs sm:text-sm">Bakong KHQR Disbursal</span>
              </div>
              <button
                id="close-khqr-modal"
                onClick={() => setSelectedRecord(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg p-1"
              >
                ✕
              </button>
            </div>

            {/* Large KHQR Display */}
            <div className="bg-red-50/50 p-4 sm:p-6 rounded-2xl border-2 border-red-500/30 flex flex-col items-center space-y-2.5 sm:space-y-3">
              {qrImages[selectedRecord.id] && (
                <img
                  src={qrImages[selectedRecord.id]}
                  alt="KHQR"
                  className="w-44 h-44 sm:w-56 sm:h-56 rounded-xl border border-slate-200 shadow-md object-contain"
                />
              )}
              <div>
                <p className="font-extrabold text-xl sm:text-2xl text-slate-900">${selectedRecord.netSalaryUSD.toFixed(2)} USD</p>
                <p className="text-xs text-slate-600 font-bold">៛{selectedRecord.netSalaryKHR.toLocaleString()} KHR</p>
              </div>
            </div>

            <div className="text-left bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
              <p className="text-slate-500">Beneficiary: <strong className="text-slate-900">{selectedRecord.employeeName}</strong></p>
              <p className="text-slate-500">Account ID: <strong className="text-slate-900 font-mono">{selectedRecord.khqrString.slice(0, 24)}...</strong></p>
              {selectedRecord.transactionRef && (
                <p className="text-emerald-600 font-mono font-bold">TXN Ref: {selectedRecord.transactionRef}</p>
              )}
            </div>

            {/* Action simulation */}
            {selectedRecord.status !== 'Paid' ? (
              <button
                id="confirm-khqr-payout-btn"
                disabled={simulatingPaid}
                onClick={handleSimulatePayment}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all shadow-md text-xs flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>{simulatingPaid ? 'Processing Bakong Settlement...' : 'Simulate Bakong Bank Payment Success'}</span>
              </button>
            ) : (
              <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl border border-emerald-200 font-bold text-xs flex items-center justify-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Salary Disbursed Successfully via Bakong</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

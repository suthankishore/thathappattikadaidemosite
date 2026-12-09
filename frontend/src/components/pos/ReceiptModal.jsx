import React from 'react';
import { Printer, PlusCircle, CheckCircle2, X } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { UpiQrCard } from './UpiQrCard';

export const ReceiptModal = ({ isOpen, bill, onClose, onStartNewBill }) => {
  if (!isOpen || !bill) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden flex flex-col border border-zinc-200">
        {/* Top Success Banner */}
        <div className="bg-emerald-600 text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={20} className="stroke-[2.5]" />
            <span className="font-bold text-sm">Bill Completed Successfully!</span>
          </div>
          <button
            onClick={onClose}
            className="text-emerald-100 hover:text-white p-1 rounded-lg hover:bg-emerald-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Receipt Paper Area (Target for print) */}
        <div className="p-5 max-h-[70vh] overflow-y-auto bg-zinc-50">
          <div
            id="thermal-receipt"
            className="bg-white p-5 rounded-2xl border border-zinc-300 shadow-sm text-zinc-900 font-mono text-xs leading-relaxed"
          >
            {/* Header / Logo */}
            <div className="text-center pb-3 border-b border-dashed border-zinc-300">
              <img
                src="/logo.png"
                alt="Logo"
                className="w-14 h-14 mx-auto rounded-full mb-1.5 object-cover ring-2 ring-brand-yellow"
              />
              <h2 className="font-black text-sm tracking-tight text-zinc-950 uppercase">
                தாத்தா பாட்டி கடை
              </h2>
              <p className="text-[11px] font-bold text-zinc-700">
                THATHA PATTI KADAI
              </p>
              <p className="text-[10px] text-zinc-500 mt-0.5">
                No. 12, South Street, Madurai
              </p>
              <p className="text-[10px] text-zinc-500">
                Phone: +91 98765 43210
              </p>
            </div>

            {/* Bill Metadata */}
            <div className="py-2.5 border-b border-dashed border-zinc-300 flex justify-between text-[11px]">
              <div>
                <span className="text-zinc-500">Bill No: </span>
                <span className="font-bold text-zinc-950">
                  {bill.bill_number_formatted || `#${String(bill.bill_number).padStart(6, '0')}`}
                </span>
              </div>
              <div className="text-right text-[10px] text-zinc-600">
                {formatDateTime(bill.completed_at)}
              </div>
            </div>

            {/* Items Table */}
            <div className="py-2.5 border-b border-dashed border-zinc-300 space-y-1.5">
              <div className="flex justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-wider pb-1">
                <span>Item</span>
                <span className="text-center">Qty</span>
                <span className="text-right">Total</span>
              </div>

              {bill.items && bill.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-[11px]">
                  <div className="truncate pr-2 max-w-[130px] font-medium text-zinc-900">
                    {item.product_name || item.name}
                  </div>
                  <div className="text-zinc-600 font-semibold text-center w-8">
                    {item.quantity}
                  </div>
                  <div className="font-bold text-right text-zinc-950">
                    {formatCurrency(item.line_total)}
                  </div>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="py-2.5 border-b border-dashed border-zinc-300 space-y-1 text-[11px]">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>{formatCurrency(bill.subtotal)}</span>
              </div>
              {bill.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount</span>
                  <span>-{formatCurrency(bill.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-black text-zinc-950 pt-1 border-t border-zinc-200">
                <span>TOTAL</span>
                <span>{formatCurrency(bill.total)}</span>
              </div>
            </div>

            {/* Payment Details */}
            <div className="py-2.5 border-b border-dashed border-zinc-300 text-[10px] space-y-0.5 text-zinc-600">
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <span className="font-bold uppercase text-zinc-900">{bill.payment_method}</span>
              </div>
              {bill.payment_method === 'CASH' && bill.cash_received !== null && (
                <>
                  <div className="flex justify-between">
                    <span>Cash Received:</span>
                    <span className="font-semibold">{formatCurrency(bill.cash_received)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-zinc-900">
                    <span>Change:</span>
                    <span>{formatCurrency(bill.change_amount)}</span>
                  </div>
                </>
              )}
              {bill.payment_method === 'UPI' && (
                <UpiQrCard amount={bill.total} variant="receipt" />
              )}
            </div>

            {/* Receipt Footer */}
            <div className="text-center pt-3 text-[10px] text-zinc-600 space-y-0.5">
              <p className="font-bold text-zinc-800">சாப்பிடலாம் வாங்க!</p>
              <p>Thank you! Visit again!</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-white border-t border-zinc-200 grid grid-cols-2 gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 py-3 rounded-xl border border-zinc-300 hover:bg-zinc-100 font-bold text-sm text-zinc-800 transition-colors shadow-sm"
          >
            <Printer size={17} />
            <span>Print Receipt</span>
          </button>

          <button
            onClick={onStartNewBill}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-yellow hover:bg-brand-yellowHover text-zinc-950 font-black text-sm shadow-brand ring-1 ring-yellow-400 transition-all active:scale-95"
          >
            <PlusCircle size={17} />
            <span>Start New Bill</span>
          </button>
        </div>
      </div>
    </div>
  );
};

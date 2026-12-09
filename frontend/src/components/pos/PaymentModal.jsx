import React, { useState, useEffect } from 'react';
import { Banknote, QrCode, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { formatCurrency, formatCurrencyExact } from '../../utils/formatters';
import { api } from '../../services/api';
import { UpiQrCard } from './UpiQrCard';

export const PaymentModal = ({ isOpen, onClose, onBillCompleted }) => {
  const { items, discount, subtotal, total, clearCart } = useCart();
  const [method, setMethod] = useState('CASH'); // 'CASH' | 'UPI'
  const [cashReceived, setCashReceived] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setCashReceived('');
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const numCashReceived = Number(cashReceived) || 0;
  const change = Math.max(0, numCashReceived - total);
  const remaining = Math.max(0, total - numCashReceived);
  const isCashValid = method === 'CASH' ? numCashReceived >= total : true;

  const quickDenominations = [
    { label: 'Exact', value: total },
    { label: '₹50', value: 50 },
    { label: '₹100', value: 100 },
    { label: '₹200', value: 200 },
    { label: '₹500', value: 500 },
  ].filter(d => d.value >= total || d.label === 'Exact');

  const handleComplete = async () => {
    if (!isCashValid) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const payload = {
        payment_method: method,
        discount: discount || 0,
        cash_received: method === 'CASH' ? numCashReceived : null,
        items: items.map(i => ({
          product_id: i.product_id,
          quantity: i.quantity,
        })),
      };

      const res = await api.createBill(payload);
      clearCart();
      onBillCompleted(res.bill);
    } catch (err) {
      setError(err.message || 'Failed to complete bill. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full max-h-[92vh] shadow-2xl border border-zinc-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-zinc-950 text-white flex items-center justify-between border-b border-zinc-800 shrink-0">
          <div>
            <h3 className="font-bold text-lg text-white">Payment & Checkout</h3>
            <p className="text-xs text-brand-yellow font-medium">தாத்தா பாட்டி கடை</p>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
          {/* Total Box */}
          <div className="p-4 rounded-2xl bg-zinc-900 text-white text-center border border-zinc-800 shadow-inner">
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Total Amount to Pay
            </p>
            <p className="text-4xl font-black text-brand-yellow tracking-tight mt-1">
              {formatCurrency(total)}
            </p>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-bold text-zinc-600 uppercase tracking-wider mb-2">
              Select Payment Method
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMethod('CASH')}
                className={`flex items-center justify-center gap-2.5 py-3 rounded-2xl font-bold text-sm border-2 transition-all ${
                  method === 'CASH'
                    ? 'border-brand-yellow bg-yellow-50 text-zinc-950 shadow-sm'
                    : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
                }`}
              >
                <Banknote size={20} className={method === 'CASH' ? 'text-amber-600' : 'text-zinc-400'} />
                <span>CASH</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod('UPI')}
                className={`flex items-center justify-center gap-2.5 py-3 rounded-2xl font-bold text-sm border-2 transition-all ${
                  method === 'UPI'
                    ? 'border-brand-yellow bg-yellow-50 text-zinc-950 shadow-sm'
                    : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
                }`}
              >
                <QrCode size={20} className={method === 'UPI' ? 'text-amber-600' : 'text-zinc-400'} />
                <span>UPI</span>
              </button>
            </div>
          </div>

          {/* CASH Form */}
          {method === 'CASH' && (
            <div className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Cash Received (₹)
                </label>
                <input
                  type="number"
                  autoFocus
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  placeholder={`Min ${total}`}
                  className="w-full px-4 py-3 text-xl font-bold text-zinc-900 border-2 border-zinc-300 rounded-xl focus:border-brand-yellow focus:ring-2 focus:ring-yellow-200 outline-none transition-colors"
                />
              </div>

              {/* Quick Currency Presets */}
              <div className="flex flex-wrap gap-2">
                {quickDenominations.map((d) => (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => setCashReceived(String(d.value))}
                    className="px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-800 border border-zinc-200 transition-colors"
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              {/* Live Change Feedback */}
              {cashReceived !== '' && (
                <div
                  className={`p-3.5 rounded-xl border flex items-center justify-between ${
                    isCashValid
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <span className="text-xs font-bold">
                    {isCashValid ? 'Change to Return:' : 'Remaining Amount:'}
                  </span>
                  <span className="text-lg font-black">
                    {isCashValid ? formatCurrencyExact(change) : formatCurrencyExact(remaining)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* UPI Dynamic QR View */}
          {method === 'UPI' && (
            <UpiQrCard amount={total} variant="checkout" />
          )}

          {/* Error display */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            onClick={handleComplete}
            disabled={!isCashValid || isSubmitting}
            className={`w-full py-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98] ${
              !isCashValid || isSubmitting
                ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed shadow-none'
                : 'bg-brand-yellow hover:bg-brand-yellowHover text-zinc-950 shadow-brand ring-2 ring-yellow-400'
            }`}
          >
            {isSubmitting ? (
              <span>Saving Bill...</span>
            ) : (
              <>
                <CheckCircle2 size={20} className="stroke-[2.5]" />
                <span>Confirm & Complete Bill</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

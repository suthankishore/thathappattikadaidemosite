import React, { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check } from 'lucide-react';
import { buildUpiPaymentUri, getUpiConfig } from '../../utils/upi';
import { formatCurrencyExact } from '../../utils/formatters';

export const UpiQrCard = ({
  amount,
  upiId,
  shopName,
  variant = 'checkout', // 'checkout' | 'receipt'
}) => {
  const [copied, setCopied] = useState(false);
  const numericAmount = Number(amount) || 0;
  const config = getUpiConfig();
  const resolvedUpiId = (upiId && upiId.trim()) || config.upiId;
  const resolvedShopName = (shopName && shopName.trim()) || config.shopName;

  const upiUri = useMemo(
    () =>
      buildUpiPaymentUri({
        amount: numericAmount,
        upiId: resolvedUpiId,
        shopName: resolvedShopName,
      }),
    [numericAmount, resolvedUpiId, resolvedShopName]
  );

  const handleCopyUpiId = async () => {
    try {
      await navigator.clipboard.writeText(resolvedUpiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  if (numericAmount <= 0) {
    return (
      <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/90 text-center text-xs text-zinc-500">
        Bill total must be greater than ₹0 to generate a UPI QR code.
      </div>
    );
  }

  if (variant === 'receipt') {
    return (
      <div className="pt-3 mt-1 border-t border-dashed border-zinc-300 text-center space-y-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
          Scan & pay via any UPI app
        </p>
        <div className="inline-flex p-2.5 bg-white rounded-xl border border-zinc-300">
          <QRCodeSVG
            value={upiUri}
            size={124}
            level="M"
            bgColor="#FFFFFF"
            fgColor="#09090b"
            includeMargin={false}
          />
        </div>
        <div className="text-[10px] font-bold text-zinc-800">
          {resolvedUpiId} <span className="text-zinc-400">•</span>{' '}
          <span className="text-emerald-700">{formatCurrencyExact(numericAmount)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50 border border-zinc-200/90 text-center space-y-3">
      <p className="text-xs text-zinc-500 font-medium">Scan & pay via any UPI app</p>

      {/* Clean white QR container */}
      <div className="flex justify-center">
        <div className="p-3 bg-white rounded-2xl border border-zinc-200/80 shadow-sm inline-flex">
          <QRCodeSVG
            value={upiUri}
            size={168}
            level="M"
            bgColor="#FFFFFF"
            fgColor="#09090b"
            includeMargin={false}
          />
        </div>
      </div>

      {/* Minimal UPI ID + Exact Amount pill */}
      <div>
        <button
          type="button"
          onClick={handleCopyUpiId}
          title="Tap to copy UPI ID"
          className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-zinc-50 rounded-xl border border-zinc-200 shadow-sm text-xs sm:text-sm transition-colors"
        >
          <span className="font-bold text-zinc-800">{resolvedUpiId}</span>
          <span className="text-zinc-300 font-bold">•</span>
          <span className="font-black text-emerald-700">
            {formatCurrencyExact(numericAmount)}
          </span>
          {copied && <Check size={14} className="text-emerald-600" />}
        </button>
      </div>

      <p className="text-[11px] text-zinc-400 leading-relaxed max-w-[270px] mx-auto">
        Confirm payment on shop phone / soundbox and click Complete below.
      </p>
    </div>
  );
};

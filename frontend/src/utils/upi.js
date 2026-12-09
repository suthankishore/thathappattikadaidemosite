/**
 * Frontend-only UPI payment configuration and URI builder.
 * Configurable via Vite environment variables:
 *   VITE_UPI_ID (default: 'thathapattikadai@upi')
 *   VITE_SHOP_NAME (default: 'Thathappatti Kadai')
 */
export const DEFAULT_UPI_ID = 'thathapattikadai@upi';
export const DEFAULT_SHOP_NAME = 'Thathappatti Kadai';

export function getUpiConfig() {
  const envUpiId = import.meta.env.VITE_UPI_ID;
  const envShopName = import.meta.env.VITE_SHOP_NAME;

  return {
    upiId: (typeof envUpiId === 'string' && envUpiId.trim()) || DEFAULT_UPI_ID,
    shopName: (typeof envShopName === 'string' && envShopName.trim()) || DEFAULT_SHOP_NAME,
    currency: 'INR',
  };
}

export function formatUpiAmount(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) {
    return '0.00';
  }
  return num.toFixed(2);
}

/**
 * Builds a standard UPI payment URI:
 * upi://pay?pa=<UPI_ID>&pn=<SHOP_NAME>&am=<FINAL_TOTAL_AMOUNT>&cu=INR
 */
export function buildUpiPaymentUri({ amount, upiId, shopName } = {}) {
  const config = getUpiConfig();
  const resolvedUpiId = (upiId && upiId.trim()) || config.upiId;
  const resolvedShopName = (shopName && shopName.trim()) || config.shopName;
  const formattedAmount = formatUpiAmount(amount);

  const encodedPa = encodeURIComponent(resolvedUpiId).replace(/%40/g, '@');
  const encodedPn = encodeURIComponent(resolvedShopName);

  return `upi://pay?pa=${encodedPa}&pn=${encodedPn}&am=${formattedAmount}&cu=${config.currency}`;
}

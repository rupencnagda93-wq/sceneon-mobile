/**
 * India UPI Deep Link Generator & Validator (NPCI UPI Linking Specification)
 * Used in Treasurer Pool Mode and Booking Settlement flows so the app never holds funds.
 */

export interface UpiPaymentParams {
  payeeVpa: string;       // e.g. "treasurer@okicici"
  payeeName: string;      // Display name of Treasurer or Buyer
  amountInr: number;      // Amount in INR (up to 2 decimal places)
  transactionNote: string; // e.g. "Goa Trip Week 2 Save"
  transactionRef?: string; // Optional internal tracking reference
}

const UPI_VPA_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;

/**
 * Validates a standard Indian UPI Virtual Payment Address (VPA).
 */
export function isValidUpiId(vpa: string): boolean {
  return UPI_VPA_REGEX.test(vpa.trim());
}

/**
 * Sanitizes transaction note to keep UPI apps happy (alphanumeric + spaces, max 50 chars).
 */
function sanitizeUpiNote(note: string): string {
  return note
    .replace(/[^a-zA-Z0-9\s\-_]/g, '')
    .trim()
    .slice(0, 50);
}

/**
 * Builds a standard `upi://pay` deep link that opens GPay, PhonePe, Paytm, BHIM, etc.
 */
export function buildUpiDeepLink(params: UpiPaymentParams): string {
  const vpa = params.payeeVpa.trim();
  if (!isValidUpiId(vpa)) {
    throw new Error(`Invalid UPI ID: "${params.payeeVpa}"`);
  }

  if (!Number.isFinite(params.amountInr) || params.amountInr <= 0) {
    throw new Error(`Amount must be a positive INR value. Received: ${params.amountInr}`);
  }

  // NPCI standard P2P single-transaction cap is typically ₹1,00,000
  if (params.amountInr > 100000) {
    throw new Error('Single UPI transfer exceeds the standard ₹1,00,000 limit.');
  }

  const query = new URLSearchParams({
    pa: vpa,
    pn: params.payeeName.trim().slice(0, 60),
    am: params.amountInr.toFixed(2),
    cu: 'INR',
    tn: sanitizeUpiNote(params.transactionNote),
  });

  if (params.transactionRef) {
    query.set('tr', params.transactionRef.trim().slice(0, 35));
  }

  return `upi://pay?${query.toString()}`;
}

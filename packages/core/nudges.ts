/**
 * 1-Tap WhatsApp Nudge & Invite Link Builder (India-First)
 * Zero push-server cost: opens WhatsApp directly with pre-filled friendly messages.
 */

export type NudgeTone = 'FRIENDLY' | 'PLAYFUL' | 'FINAL_CALL';

export interface WhatsAppNudgeParams {
  friendName: string;
  friendPhoneIndian?: string; // Optional 10-digit Indian mobile; if omitted, lets user pick chat/group
  goalTitle: string;
  amountInr: number;
  dueDate: string; // YYYY-MM-DD
  tone: NudgeTone;
  upiLink?: string;
  isSecretGift?: boolean;
}

function normalizeIndianPhone(phone?: string): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits;
}

/**
 * Generates a pre-filled WhatsApp message string based on tone and goal context.
 */
export function composeNudgeMessage(params: WhatsAppNudgeParams): string {
  const { friendName, goalTitle, amountInr, dueDate, tone, upiLink, isSecretGift } = params;
  const formattedAmt = `₹${amountInr.toLocaleString('en-IN')}`;
  const secretTag = isSecretGift ? ' (Shhh, secret plan!)' : '';

  let body = '';
  switch (tone) {
    case 'FRIENDLY':
      body = `Hey ${friendName}! Quick reminder for "${goalTitle}"${secretTag} — your ${formattedAmt} share is due by ${dueDate}.`;
      break;
    case 'PLAYFUL':
      body = `Oy ${friendName}! Don't let "${goalTitle}" end up like our last canceled Goa plan 😅 Drop your ${formattedAmt} share by ${dueDate} to keep the streak alive!${secretTag}`;
      break;
    case 'FINAL_CALL':
      body = `Final call ${friendName}! We're locking in "${goalTitle}"${secretTag} — please send your ${formattedAmt} share by ${dueDate} so we can confirm.`;
      break;
  }

  if (upiLink) {
    body += `\n\nTap to pay via UPI:\n${upiLink}`;
  }

  return body;
}

/**
 * Builds a ready-to-open `https://wa.me/` URL for 1-tap nudging in mobile or web.
 */
export function buildWhatsAppNudgeUrl(params: WhatsAppNudgeParams): string {
  const phone = normalizeIndianPhone(params.friendPhoneIndian);
  const text = encodeURIComponent(composeNudgeMessage(params));
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}

import * as Linking from 'expo-linking';
import { buildUpiDeepLink, type UpiPaymentParams } from '../../packages/core/upi';
import { buildWhatsAppNudgeUrl, type WhatsAppNudgeParams } from '../../packages/core/nudges';

/**
 * Opens any installed Indian UPI app (GPay, PhonePe, Paytm, BHIM) with pre-filled amount & note.
 * Zero funds are ever held by SceneOn.
 */
export async function openUpiPayment(params: UpiPaymentParams): Promise<{ opened: boolean; url: string }> {
  const url = buildUpiDeepLink(params);
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
    return { opened: true, url };
  }
  return { opened: false, url };
}

/**
 * Opens WhatsApp directly with a pre-filled friendly/playful nudge message and optional UPI link.
 */
export async function openWhatsAppNudge(params: WhatsAppNudgeParams): Promise<{ opened: boolean; url: string }> {
  const url = buildWhatsAppNudgeUrl(params);
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
    return { opened: true, url };
  }
  return { opened: false, url };
}

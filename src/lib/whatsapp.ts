import type { Order } from './orders';

function formatMoney(amount: number, currency: string) {
  return `${amount.toFixed(2)} ${currency}`;
}

export function buildWhatsAppMessage(order: Order) {
  const paymentLabel =
    order.paymentStatus === 'paid'
      ? 'paid'
      : order.paymentStatus === 'cod'
        ? 'pay on delivery'
        : order.paymentStatus;
  const items = order.items
    .map(
      (item) =>
        `- ${item.title} x${item.quantity} (${item.color || 'N/A'} / ${item.size || 'N/A'})`,
    )
    .join('\n');

  return [
    `Commande ${order.id}`,
    `Statut paiement: ${paymentLabel}`,
    `Email: ${order.email}`,
    `Livraison: ${
      order.shipping.deliveryMethod === 'pickup'
        ? 'Retrait en boutique'
        : 'Livraison locale'
    }`,
    `Nom complet: ${order.shipping.fullName}`,
    `Adresse: ${order.shipping.address}`,
    `Ville: ${order.shipping.city}`,
    `Quartier: ${order.shipping.district || 'N/A'}`,
    `Point relais: ${order.shipping.pointRelais || 'N/A'}`,
    `Sous-total: ${formatMoney(order.subtotal, order.currency)}`,
    `Livraison: ${formatMoney(order.shippingCost, order.currency)}`,
    `Total: ${formatMoney(order.total, order.currency)}`,
    order.paymentReference ? `Reference: ${order.paymentReference}` : null,
    `Articles:\n${items}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export async function sendWhatsAppMessage(message: string) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;
  const to = process.env.TWILIO_WHATSAPP_TO;

  if (!accountSid || !authToken || !from || !to) {
    throw new Error('Missing Twilio WhatsApp configuration');
  }

  const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
  const res = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        From: `whatsapp:${from}`,
        To: `whatsapp:${to}`,
        Body: message,
      }),
    },
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(
      `Twilio WhatsApp failed (${res.status} ${res.statusText}): ${body || 'No body'}`,
    );
  }
}

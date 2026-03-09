import Link from 'next/link';
import { getOrder, updateOrderStatus } from '@/lib/orders';
import { verifyPaystack } from '@/lib/paystack';
import { buildWhatsAppMessage, sendWhatsAppMessage } from '@/lib/whatsapp';

function formatMoney(amount: number, currency: string) {
  return `${amount.toFixed(2)} ${currency}`;
}

export default async function OrderSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ reference?: string }>;
}) {
  const { id } = await params;
  const { reference } = await searchParams;
  const order = getOrder(id);

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-3xl font-semibold text-gray-900">
          Order not found
        </h1>
        <p className="mt-3 text-sm text-gray-500">
          We could not locate this order. Please contact support.
        </p>
      </div>
    );
  }

  let status = order.paymentStatus;
  let verificationError: string | null = null;

  if (reference) {
    try {
      const result = await verifyPaystack(reference);
      if (result.status && result.data?.status === 'success') {
        const updated = updateOrderStatus(id, 'paid', reference);
        status = updated?.paymentStatus || status;
        try {
          await sendWhatsAppMessage(buildWhatsAppMessage(updated ?? order));
        } catch (error) {
          verificationError =
            error instanceof Error
              ? error.message
              : 'Unable to send WhatsApp notification.';
        }
      } else {
        status = 'failed';
      }
    } catch (error) {
      verificationError =
        error instanceof Error ? error.message : 'Payment verification failed.';
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-gray-200 bg-white p-10 shadow-sm">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-gray-400">
              Order confirmation
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-gray-900">
              Thank you for your order
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Order ID: <span className="font-medium text-gray-900">{order.id}</span>
            </p>
          </div>
          <span
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              status === 'paid'
                ? 'bg-green-100 text-green-700'
                : status === 'cod'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-red-100 text-red-700'
            }`}
          >
            {status === 'paid'
              ? 'Paid'
              : status === 'cod'
                ? 'Pay on delivery'
                : 'Payment failed'}
          </span>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-lg font-semibold text-gray-900">Items</h2>
            <div className="mt-4 space-y-4">
              {order.items.map((item) => (
                <div
                  key={`${item.id}-${item.color}-${item.size}`}
                  className="flex items-center justify-between rounded-2xl border border-gray-100 p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {item.color || 'Color'} · {item.size || 'Size'}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    {formatMoney(item.price * item.quantity, item.currency)}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Order summary
              </h2>
              <div className="mt-6 space-y-3 text-sm text-gray-600">
                <div className="flex items-center justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-gray-900">
                    {formatMoney(order.subtotal, order.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Shipping</span>
                  <span className="font-medium text-gray-900">
                    {formatMoney(order.shippingCost, order.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Delivery</span>
                  <span className="font-medium text-gray-900">
                    {order.shipping.deliveryMethod === 'pickup'
                      ? 'Retrait en boutique'
                      : 'Livraison locale'}
                  </span>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4 text-base font-semibold text-gray-900">
                <span>Total</span>
                <span>{formatMoney(order.total, order.currency)}</span>
              </div>
              <div className="mt-6 border-t border-gray-200 pt-4 text-sm text-gray-600">
                <p className="font-medium text-gray-900">Shipping details</p>
                <p className="mt-2">Name: {order.shipping.fullName}</p>
                <p>Address: {order.shipping.address}</p>
                <p>City: {order.shipping.city}</p>
                <p>District: {order.shipping.district || 'N/A'}</p>
                <p>Point relais: {order.shipping.pointRelais || 'N/A'}</p>
                <p className="mt-3 text-xs text-gray-500">
                  Email: {order.email}
                </p>
                {order.paymentReference ? (
                  <p className="mt-2 text-xs text-gray-500">
                    Payment reference: {order.paymentReference}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {verificationError ? (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
            {verificationError}
          </div>
        ) : null}

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/"
            className="rounded-full border border-gray-200 px-6 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

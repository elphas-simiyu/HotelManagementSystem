import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import { PageLoader } from '../components/common/Feedback';
import { verifyPayment } from '../services/paymentService';
import { errorMessage } from '../services/api';
import { useConfig } from '../context/ConfigContext';

// Paystack redirects here. We never trust the redirect itself: the backend verifies with Paystack.
export default function PaymentCallback() {
  const [params] = useSearchParams();
  const reference = params.get('reference') || params.get('trxref');
  const { money } = useConfig();
  const [state, setState] = useState({ loading: true, payment: null, error: null });
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (!reference) { setState({ loading: false, payment: null, error: 'No payment reference was provided.' }); return; }
    verifyPayment(reference).then((r) => setState({ loading: false, payment: r.data, error: null })).catch((e) => setState({ loading: false, payment: null, error: errorMessage(e) }));
  }, [reference]);

  if (state.loading) return <PageLoader text="Confirming your payment with Paystack…" />;
  const p = state.payment;
  const ok = p?.status === 'SUCCESS';
  const pending = p?.status === 'PENDING';
  const Icon = ok ? CheckCircle2 : pending ? Clock : XCircle;
  const tone = ok ? 'text-emerald-600' : pending ? 'text-amber-600' : 'text-red-600';
  const isBooking = !!p?.booking;

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <Icon className={`mx-auto h-16 w-16 ${tone}`} aria-hidden />
      <h1 className="mt-4 text-3xl text-pine-900">{state.error ? 'We could not check that payment' : ok ? 'Payment received' : pending ? 'Payment still processing' : 'Payment was not completed'}</h1>
      <p className="mt-2 text-slate-600" role="status">
        {state.error || (ok ? (isBooking ? `Your stay is confirmed. Booking ${p.booking.code} is ready, and a confirmation email is on its way.` : `The kitchen has your order (${p.foodOrder?.code}). Follow its progress in My account.`)
          : pending ? 'Paystack has not confirmed the payment yet. Check My account in a minute.' : `${p?.gatewayResponse || 'The payment did not go through.'} You have not been charged. You can try again from My account while your reservation is held.`)}
      </p>
      {p && <p className="mt-4 text-sm text-slate-500">{money(p.amount)} · Ref {p.reference}</p>}
      <div className="mt-8 flex justify-center gap-3">
        <Link to={isBooking || !p ? '/account' : '/account?tab=orders'} className="btn btn-primary">Go to My account</Link>
        <Link to="/" className="btn btn-outline">Back home</Link>
      </div>
    </div>
  );
}

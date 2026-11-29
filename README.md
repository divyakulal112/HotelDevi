# Sri Devi Hotel

Sri Devi Hotel is a single-restaurant ordering app. The storefront remains browsable without backend settings; account access, customer carts, checkout, order history, reviews, and the owner portal require Supabase.

## Local frontend

1. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. From this folder, run `npm install`, `npm run dev`, `npm run lint`, `npm test`, and `npm run build`.
3. Configure Supabase Auth email/password sign-in and the site's allowed redirect URLs.

Never put a Supabase service-role key or payment secret in a `VITE_` variable. The browser only receives the Supabase anon key; gateway credentials are server-side Edge Function secrets.

## Database and secure backend

Install the Supabase CLI, log in, link the project, then apply `supabase/migrations/202611280001_secure_ordering.sql` with `supabase db push`. Deploy the functions with:

```powershell
supabase functions deploy create-order
supabase functions deploy create-payment
supabase functions deploy verify-payment
supabase functions deploy update-order-status
supabase functions deploy razorpay-webhook
```

Set `APP_ORIGIN` to the exact deployed website origin in Edge Function secrets. Use `supabase test db` to run the RLS test in `supabase/tests/rls.test.sql`.

New signups are customers by default. After creating the restaurant owner's Auth account, promote only that account from the Supabase SQL editor:

```sql
update public.profiles
set role = 'owner'
where id = (select id from auth.users where email = 'owner@example.com');
```

Customer order creation is performed by the authenticated `create-order` Edge Function. It reloads current menu prices and availability, computes subtotal, delivery, tax, packaging, and total on the server, and enforces the ₹1,000 cash limit. PostgreSQL RLS restricts orders, carts, and feedback to their owner; the owner role can read all orders. Status updates are owner-checked server-side.

## Payments

Set gateway credentials as Supabase Edge Function secrets, not in this repository. Leave `PAYMENT_MODE` unset or set it to `test` until the merchant has configured live credentials.

### Razorpay

- Start with test-mode `RAZORPAY_KEY_ID` (`rzp_test_...`) and `RAZORPAY_KEY_SECRET`.
- Set `RAZORPAY_WEBHOOK_SECRET` from the Razorpay webhook configuration.
- Register `https://<project-ref>.supabase.co/functions/v1/razorpay-webhook` for `payment.captured` and `payment.failed`.
- Supply the webhook signing secret as `RAZORPAY_WEBHOOK_SECRET`.
- For live payments, configure live credentials and explicitly set `PAYMENT_MODE=live`. The Edge Function rejects a key whose prefix does not match the selected mode.

The browser opens Razorpay Checkout but cannot set payment status. The authenticated verification function validates the checkout HMAC and independently fetches the payment from Razorpay; the webhook also verifies its raw-body HMAC and handles retries idempotently.

### PhonePe

Configure the official PhonePe merchant `PHONEPE_CLIENT_ID`, `PHONEPE_CLIENT_SECRET`, `PHONEPE_CLIENT_VERSION`, and `PHONEPE_REDIRECT_URL` as Edge Function secrets. `PHONEPE_ENV` defaults to sandbox; production requires explicit `PAYMENT_MODE=live` and `PHONEPE_ENV=production`. The app creates checkout sessions via PhonePe's OAuth and PG Checkout APIs and verifies the returned order by calling PhonePe's status API server-side. No PIN, card number, or UPI credential is collected or stored by this app.

### Payment states

Orders expose `pending`, `paid`, `failed`, `cash_on_delivery`, or `cash_on_pickup`. Cash is permitted only when the server-calculated final amount is between ₹1 and ₹1,000 inclusive. Above ₹1,000, the UI disables cash and the server independently rejects cash orders.

## Validation

- `npm test` covers cash eligibility boundaries and invalid amounts.
- `supabase test db` covers customer-to-customer cart/order isolation and owner access under PostgreSQL RLS.
- Payment success is not asserted by frontend callback data; verification requires a valid gateway response or signed webhook.

External Supabase and merchant credentials are required to exercise live Auth, RLS migrations, gateway sandboxes, and webhooks end-to-end.

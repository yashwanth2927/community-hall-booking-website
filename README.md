<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/eb67de16-1b62-43d7-bf30-f7ea24c1e98f

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set `GEMINI_API_KEY` in the project root `.env` file to your Gemini API key (do not prefix it with `VITE_`). Restart the dev server after changing it.
3. Run the app:
   `npm run dev`

## Online bookings with Supabase

1. In Supabase, open **Project Settings → API** and copy the project URL and the
   publishable/anon key into the root `.env` as `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY`. These are browser credentials; do not put a
   service-role key in either variable.
2. In the Supabase SQL Editor, run
   [`supabase/migrations/20261213000000_online_booking.sql`](./supabase/migrations/20261213000000_online_booking.sql).
   It creates the booking, reserved-slot, pass, and review tables with row-level
   security policies.
3. Also run
   [`supabase/migrations/20261229000000_guest_reviews.sql`](./supabase/migrations/20261229000000_guest_reviews.sql)
   to allow reviews without an account.
4. Enable email/password sign-in in **Authentication → Providers → Email** if
   customers should be able to save bookings to their account.
   Supabase may require users to confirm their email before signing in. Signup
   redirects back to the site origin where the account was created. Add
   `http://localhost:3000/**` to **Authentication → URL Configuration → Redirect
   URLs** for local testing. Add your deployed site URL with `/**` there before
   production. Password reset links return to `/book/details`, so allow that
   path. Set the production site URL in the same section as well.
5. Restart the app with `npm run dev`. Customers can book and leave reviews
   without an account. Guest booking confirmations stay in that browser; sign-in
   is optional and saves bookings to the customer's account for access later.

Booking drafts remain in the browser. Signed-in bookings and passes are linked
to the customer's account; reserved time slots are shared. Published reviews,
including the reviewer's chosen name, are public on the Home page. Customer
addresses and emails are not shown publicly.

## Razorpay payments

For local testing, set a Razorpay TEST `RAZORPAY_KEY_ID` (starts with
`rzp_test_`) and its matching `RAZORPAY_KEY_SECRET` in the server `.env` file.
For Vercel, add these same variables to the project's Environment Variables for
the Preview and Production environments; do not put the secret in a `VITE_`
variable or client-side code. The app is served by the root Express entry point
(`server.ts`), which handles the payment API and built frontend together.
Card and UPI open Razorpay Checkout; the server creates an order and verifies
the payment before confirming the booking. Keep the key secret server-only.
Cash bookings continue to confirmation with payment due at the venue.
Run `npm run dev` to serve payment API routes; `npm run preview` serves only the
static frontend and cannot create or verify payment orders.

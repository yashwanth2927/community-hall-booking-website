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
3. Enable email/password sign-in in **Authentication → Providers → Email**.
   Supabase may require users to confirm their email before signing in. Signup
   redirects back to the site origin where the account was created. Add
   `http://localhost:3000/**` to **Authentication → URL Configuration → Redirect
   URLs** for local testing. Add your deployed site URL with `/**` there before
   production. Password reset links return to `/book/details`, so allow that
   path. Set the production site URL in the same section as well.
4. Restart the app with `npm run dev`. Customers can browse without an account,
   but must sign in or create an account before the booking details step.

Booking drafts remain in the browser. Confirmed bookings and passes are linked
to the signed-in account; reserved time slots are shared, and published reviews
are public. The migration does not expose customer addresses or emails publicly.

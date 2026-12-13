# MOIZ MART ARENA

A mobile-friendly ecommerce starter built with Vite + Supabase and deployable on Netlify.

## Included
- Responsive storefront, product search and category filters
- Cart stored in the browser
- Guest checkout with Cash on Delivery
- Supabase database-backed products and orders
- Admin sign-in, product create/edit/delete, order list and status updates
- Checkout calculates prices on the database, not in the browser

## Important before launch
This is a deployable starter, not a live business/payment account. You must configure Supabase and Netlify first. Online card/wallet payments are not enabled; checkout currently uses Cash on Delivery. Do not publish until you have tested an order end-to-end. For payment-provider and business-account setup, involve a parent/guardian if you are under 18.

## 1. Create Supabase backend
1. Create a project at https://supabase.com/.
2. Open **SQL Editor**, paste `database.sql`, and run it.
3. In **Project Settings > API**, copy the Project URL and anon/publishable key.
4. Copy `.env.example` to `.env` and fill in:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Never put a Supabase `service_role` key in this website.

## 2. Create your admin login
1. Run the site locally and open **Admin**.
2. Use **Create account** with your email and a strong password.
3. In Supabase > Authentication > Users, copy that user's UUID.
4. In SQL Editor run (replace the UUID):
   ```sql
   insert into public.profiles(id, role)
   values ('YOUR_AUTH_USER_UUID', 'admin')
   on conflict (id) do update set role = 'admin';
   ```
5. Sign in again in the website. The Admin panel should now open.

## 3. Run locally
Install Node.js, then in this folder:
```bash
npm install
npm run dev
```
Open the local URL printed by Vite.

## 4. Deploy to Netlify
1. Upload this ZIP to a GitHub repository (extract it first).
2. In Netlify choose **Add new site > Import an existing project** and connect the repository.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables in Netlify Site configuration > Environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Trigger a new deploy.

## Store settings
- Currency is PKR.
- Delivery fee is currently PKR 250. Change `v_delivery` in `database.sql` before running the SQL if needed.
- Stock is reduced automatically when an order is placed.
- Add products through Admin. Use publicly accessible image URLs (e.g. images hosted by your own storage/CDN).
- Order statuses: New, Confirmed, Packed, Shipped, Delivered, Cancelled.

## Security notes
- Row Level Security is enabled.
- Public visitors can read active products only.
- Only the profile marked `admin` can manage products and read/update orders.
- Checkout uses a database function to validate product prices and stock.
- Do not share your admin password or service-role key.
- Add your own privacy, returns, shipping and contact policies before accepting real customers.

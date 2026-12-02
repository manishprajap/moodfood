# Mood Food

A bilingual-ready Mood Food storefront and administration starter built with Next.js, TypeScript, Tailwind CSS, MySQL, and Drizzle ORM.

## What is included

- Responsive storefront, product categories, vegetarian/frozen filters, product details, shopping bag, 1 kg minimum, Cash on Delivery, and Razorpay online checkout.
- Initial menu items based on the provided menu artwork, with the supplied logo and menu graphics in `public/brand`.
- English/Hindi switch for the primary storefront copy.
- Protected admin sign-in and dashboard for products, orders, and promotions.
- Storefront products and admin product records are loaded from MySQL; an empty or unavailable catalog is shown as such rather than replaced with bundled sample products.
- Product galleries, cuisine values, and badge options are managed with database product records.
- MySQL schema and migrations for admins, products, categories, customers, orders, order items, promotions, and site settings.
- Seed command for the initial product catalogue.

## Run locally

1. Install Node.js 20.9 or newer and start the local MySQL service (XAMPP/MariaDB is fine).
2. Install dependencies with `npm install`.
3. Open `.env.local` (or copy `.env.example` there if it does not exist). It points to your existing `moodfood` database at `127.0.0.1:3306` using the common XAMPP `root` account with no password. Update the connection URL if your local MySQL credentials or port differ. Set a unique `ADMIN_SESSION_SECRET` with at least 32 characters.
4. With the `moodfood` database available in MySQL/phpMyAdmin, apply the migrations and seed the catalogue:

   ```sh
   npm run db:migrate
   npm run db:seed
   ```

5. Start the website with `npm run dev`, then open `http://localhost:3000`. The admin login is at `/admin`.

## Business setup still required

- The 1 kg minimum and 48-hour advance notice are initial defaults based on the supplied meeting notes/menu; confirm them before launch.
- Replace the starter product photos and review product descriptions, prices, pack sizes, ingredients, allergens, and nutrition details against approved product information.
- Configure and verify the actual WhatsApp Business number and delivery coverage.
- Customer sign-in is required before ordering. In development, the OTP is shown in the sign-in dialog and no message is sent. Production sign-in remains unavailable until an SMS delivery provider is configured. Set a strong `OTP_SECRET`; challenges are stored as keyed hashes in MySQL, expire after five minutes, and are limited to five verification attempts. Apply migrations with `npm run db:migrate` before using sign-in.
- The signed-in profile stores multiple delivery addresses using the existing countries, states, and cities lookup tables; orders use the selected saved address and update the customer's name. Apply pending migrations with `npm run db:migrate` before using address management or editable storefront content.
- Customers can opt in to WhatsApp order updates at checkout. Configure the Cloud API variables in `.env`, then create an approved Utility template named by `WHATSAPP_ORDER_CONFIRMATION_TEMPLATE` with body placeholders for customer name, order number, and total, an approved Utility template with a document header plus order-number and total body parameters for `WHATSAPP_INVOICE_TEMPLATE`, and an approved Utility template named by `WHATSAPP_REFUND_TEMPLATE` with body parameters for order number, amount, refund status, and refund reference. Non-tax PDF order receipts can be sent from the admin order board and are also attached when COD orders are confirmed or Razorpay payments are captured. Automatic order notifications honor the order's WhatsApp opt-in; an explicit admin send-invoice or refund-update action sends to the phone number recorded on that order. The admin refund action processes full Razorpay refunds; COD refunds must be handled manually.
- Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to enable Razorpay online checkout; existing setups using `RAZORPAY_KEY` and `RAZORPAY_SECRET` are also supported. Cash on Delivery does not require gateway credentials. Configure Razorpay for automatic payment capture.
- GST calculation is not connected. WhatsApp receipts are explicitly non-tax receipts; confirm GST applicability, tax rate, and invoice rules before accepting orders.
- `DATABASE_URL` and `ADMIN_SESSION_SECRET` are required for admin data management. The admin account is stored in MySQL and is provisioned by the migrations. Admin product/order/promotion APIs report setup errors instead of silently substituting in-memory data.

## Useful commands

- `npm run dev` — local development server
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript check
- `npm run build` — production build
- `npm run db:generate` — generate Drizzle migrations after schema edits
- `npm run db:migrate` — apply migrations
- `npm run db:seed` — add missing products and refresh existing catalog fields; reruns preserve product images, cuisine, badges, nutrition, and visibility, except the Mughlai curry photo update.

# moodfood

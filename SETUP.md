# Mahfino storefront upgrade
This is a drop-in replacement for the existing GitHub repository. Keep the original images/ directory and CNAME. Do not deploy until reviewed. No live files were modified by this package.

## Works immediately on static hosting
- Responsive emerald-and-ivory storefront, searchable catalog, image gallery, sizes, quantity, cart persistence, COD shipping calculation.
- WhatsApp order request uses the supplied business number 03000234874. Customers explicitly send the message. No simulated order confirmation. Change the digits in config.js later if needed.
- SEO title, description, canonical, Open Graph, sitemap and robots. Analytics defaults off.

## Real admin and database
1. Create a new Supabase project under the owner's account. In the SQL editor run backend.sql once. It creates restricted admin membership, catalog, orders, RLS and server-validated COD order function. Enable strong administrator passwords and disable public signups.
2. Create an owner auth user in Authentication > Users. Copy that user's UUID and run the commented administrator membership insert in SQL editor. Never share or publish the password.
3. Configure only the public project URL and anon or publishable key in config.js. Never publish service-role keys. Existing seeded product is hidden with zero stock, intentionally; sign in at /admin.html, enter actual quantities per size and activate.
4. Test separately: non-admin can't read orders or write products, customers cannot override prices or quantities, out-of-stock checkout fails, confirmed records appear in admin, status update succeeds. Stock on cancellation requires manual reconciliation.
5. Before enabling public direct database orders, put a rate-limited/CAPTCHA-verified server-side order gateway in front of the RPC and revoke public direct RPC access. Until then leave database config empty and use WhatsApp orders. Configure real shipping policy and stock amounts.
6. Active database orders are not automatically copied to WhatsApp; the dashboard is the order inbox.
7. Product images can use the existing repository's image paths or externally hosted HTTPS URLs. Upload actual photos separately. Do not use fake inventory.
8. Add GA4 measurement ID and Meta Pixel ID when supplied. Optional tracking is off until a visitor explicitly opts in through footer privacy choices. No customer contact/address data is sent to analytics. Validate events in GA4 debug mode and Meta Events Manager.
9. Deploy via separate branch and pull request, then verify on mobile and desktop. Existing domain remains www.mahfino.com. Only merge after backend/checkout configuration and testing.

## Verified public order endpoint
Use the supplied Supabase Edge Function `mahfino-order`. Deploy with JWT verification disabled for the public checkout endpoint; it requires a validated, single-use Cloudflare Turnstile token and restricted hostname before invoking the private RPC with a server-only service-role key. Configure `TURNSTILE_SECRET` in Supabase function secrets, never config.js. Put the public Turnstile site key and deployed function URL in config.js as turnstileSiteKey and orderEndpoint. Configure Cloudflare Turnstile for mahfino.com and www.mahfino.com; add edge/network rate limiting before production. The default static WhatsApp checkout remains available until all configuration is set. Test the edge function on an approved staging domain before production; change the explicit hostname allowlist for staging only.

## Provisioning status
The Mahfino Supabase database is provisioned and secured; the staging configuration contains its public project URL and publishable key. RLS and service-role checkout permissions were verified, and an isolated synthetic order test correctly calculated Rs. 2,750 and decremented stock, then rolled back. The deployed Edge Function fails closed until CAPTCHA configuration is supplied. CatalogEnabled remains false because actual quantities are unconfirmed. The storefront therefore uses WhatsApp order requests. Owner authentication and direct checkout activation must be completed separately.

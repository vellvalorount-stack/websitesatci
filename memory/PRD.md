# SATCI - PT Satuan Cipta Indonesia
## E-commerce Custom Phone Case

### Original Problem Statement
Build SATCI e-commerce: custom phone case store with slogan "Create your case with your style".
- Colors: #000080 (navy), #87CEEB (sky blue), #FFFFFF (white)
- Mobile-first, sans-serif (Outfit + Open Sans)
- Catalog with brand/material filters, interactive customizer with canvas preview, guest cart + checkout, admin panel
- Payment placeholder (Midtrans/Xendit)

### User Choices
- Payment: mock UI only
- Customer auth: guest checkout (no login)
- Admin auth: simple password from .env (`satci-admin-2026`)
- Product seeding: admin will add via dashboard
- Admin panel: required
- Design image storage: base64 in MongoDB

### Architecture
- Backend: FastAPI + MongoDB (motor) - `/api/*` routes, X-Admin-Password header auth
- Frontend: React 19 + Tailwind + Shadcn UI + react-router-dom + sonner
- Cart: localStorage (`satci_cart`), Admin token: localStorage (`satci_admin_token`)

### Implemented (Feb 2026)
- Home page with hero "Create your case with your style", features grid, CTA banner
- Catalog with brand filter (Apple/Samsung/Xiaomi/Oppo/Vivo) and material filter (Softcase/Hardcase/Glass Case)
- Product detail / Customizer: **two-step flow** - (1) pilih sumber desain: "Template SATCI" atau "Desain Sendiri", (2a) jika template: grid template untuk dipilih, (2b) jika sendiri: drag-and-drop upload zone + file picker, kemudian **drag-to-position pada canvas** (mouse + touch) dan slider ukuran, max 4MB base64
- Cart with thumbnails, qty controls, delete, totals (subtotal + Rp 15.000 shipping)
- Checkout form (name/email/phone/address/city/postal_code/notes) + payment method radio (bank_transfer/ewallet) with mock notice
- Order confirmation page with order number `SATCI-YYYYMMDD-XXXXXX`
- Admin login (password), Admin products CRUD with dialog form (now including **template_designs URLs textarea**), Admin orders list with inline status select and detail dialog, stats cards (orders/pending/completed/revenue)

### Backend Endpoints
- Public: `GET /api/products`, `GET /api/products/{id}`, `GET /api/products/filters`, `POST /api/orders`, `GET /api/orders/{id}`
- Admin: `POST /api/admin/login`, `POST/PUT/DELETE /api/products`, `GET /api/admin/orders`, `PUT /api/admin/orders/{id}/status`, `GET /api/admin/stats`

### Testing Status
- Backend: 25/25 pytest passed
- Frontend: 100% critical flows verified E2E (testing_agent iteration 1)
- No critical/blocking bugs

### Prioritized Backlog (P1-P2)
- P1: Real payment gateway integration (Midtrans Snap or Xendit) when credentials available
- P1: Image upload to object storage instead of base64 (better performance for large designs)
- P2: Customer accounts + order history lookup by email
- P2: Multi-image product gallery + zoom on product detail
- P2: Coupon / promo codes
- P2: Email order notifications (Resend/SendGrid)
- P2: Sales analytics chart on admin dashboard
- P2: Add `/api/products/filters` integration in Catalog to dynamically build filter pills
- P3: DialogDescription on admin Dialog for Radix a11y warning

### Test Credentials
See `/app/memory/test_credentials.md`

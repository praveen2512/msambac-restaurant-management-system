# Restaurant Management System

A comprehensive multi-vendor restaurant management system with self-service kiosk ordering, real-time kitchen display, and vendor admin dashboard.

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/praveen-kumar-ss-projects-78670235/v0-restaurant-management-system)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/lFPyU1te8Cv)

## Features

### 1. Vendor Admin Dashboard
- Product management with categories and customizations
- Store location management
- Real-time order tracking
- Sales analytics and reporting

### 2. Self-Service Kiosk Ordering
- Touch-optimized interface for vertical kiosk screens
- Browse products by category
- Product customization options
- Shopping cart with quantity management
- Multiple payment options (UPI QR, Card, Net Banking)
- Automatic receipt printing

### 3. Kitchen Display System
- Real-time order updates via Supabase subscriptions
- Order status tracking (New → Preparing → Ready)
- Color-coded priority indicators
- Customer information and special instructions

## Tech Stack

- **Framework:** Next.js 16 with App Router
- **Database:** Supabase (PostgreSQL with real-time subscriptions)
- **Authentication:** Supabase Auth with Row Level Security
- **Payment Gateway:** Razorpay (UPI, Cards, Net Banking)
- **Styling:** Tailwind CSS v4 + shadcn/ui components
- **Deployment:** Vercel

## Environment Variables

Add these environment variables to your Vercel project or `.env.local` file:

### Supabase (Already configured)
\`\`\`bash
SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
\`\`\`

### Razorpay (Required for payments)
\`\`\`bash
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
\`\`\`

**How to get Razorpay credentials:**
1. Sign up at [https://razorpay.com](https://razorpay.com)
2. Go to Dashboard → Settings → API Keys
3. Generate Test Keys for development
4. Generate Live Keys for production

## Setup Instructions

### 1. Database Setup

Run the SQL scripts in order to set up your database:

\`\`\`bash
# Scripts are located in /scripts folder
# Run them in numerical order:
1. 001_create_initial_schema.sql
2. 002_enable_rls_and_policies.sql
3. 003_create_profile_trigger.sql
4. 004_seed_sample_data.sql
5. 005_add_payment_columns.sql
\`\`\`

**To run scripts:**
- Open your v0 chat
- The scripts will be automatically executed
- Or use Supabase SQL Editor to run them manually

### 2. Create Admin Account

1. Go to `/auth/signup`
2. Select role: "Vendor Admin"
3. Enter your email and password
4. Check your email for verification
5. Once verified, log in at `/auth/login`

### 3. Set Up Your Restaurant

1. Log in to Admin Dashboard (`/admin`)
2. Go to "Stores" tab and add your store locations
3. Go to "Categories" tab and create menu categories
4. Go to "Products" tab and add your menu items with images

### 4. Configure Kiosk

1. Navigate to `/kiosk`
2. Select your store location
3. The kiosk will auto-login and display your menu
4. Customize the interface if needed

### 5. Set Up Kitchen Display

1. Navigate to `/kitchen`
2. Select your store location
3. Kitchen staff can now track orders in real-time
4. Orders update automatically via Supabase real-time

## Payment Integration

### Razorpay Setup

The system supports multiple payment methods through Razorpay:

**UPI Payment:**
- Dynamic QR code generation
- Supports all UPI apps (GPay, PhonePe, Paytm, etc.)
- 15-minute timeout for security

**Card Payment:**
- Credit/Debit cards
- Net Banking
- EMI options
- Secure 3D authentication

**Testing:**
- Use Razorpay test mode during development
- Test card: 4111 1111 1111 1111
- Any future expiry date and CVV

## Thermal Printer Integration

The system includes thermal printer support for automatic receipt printing:

**Supported Methods:**
1. **Web Serial API** - Direct browser connection to USB thermal printers
2. **Cloud Printing** - Network-based thermal printers
3. **Fallback** - Browser print dialog if thermal printer unavailable

**Compatible Printers:**
- ESCPOS thermal printers (80mm)
- Star Micronics printers
- Epson TM series
- Any printer supporting ESC/POS commands

**Setup:**
1. Connect thermal printer via USB or network
2. Enable Web Serial API in browser (Chrome/Edge)
3. Grant printer permissions when prompted
4. Receipts will print automatically after payment

## Responsive Design

The kiosk interface is optimized for vertical touchscreen displays:

- **Mobile (Portrait):** Single column layout, horizontal category scroll
- **Tablet:** 2-column product grid
- **Desktop Kiosk:** Full sidebar navigation, 3-4 column grid
- **Touch Targets:** Minimum 44px for easy interaction

## Real-Time Features

Powered by Supabase real-time subscriptions:

- Kitchen display updates instantly when new orders arrive
- Order status changes reflect across all connected devices
- No polling required - true real-time updates
- Efficient and scalable architecture

## Security

- **Row Level Security (RLS):** All database tables protected
- **Role-based access:** Admin, Store Manager, Kitchen Staff
- **Payment verification:** Server-side signature validation
- **Kiosk isolation:** Auto-login with restricted permissions

## Deployment

**Automatic Deployment:**
- Connected to Vercel via v0.app
- Push to main branch triggers automatic deployment
- Environment variables managed in Vercel dashboard

**Manual Deployment:**
\`\`\`bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
\`\`\`

## Support

For issues or questions:
- Continue building on [v0.app](https://v0.app/chat/lFPyU1te8Cv)
- Check deployment status on [Vercel](https://vercel.com/praveen-kumar-ss-projects-78670235/v0-restaurant-management-system)

## License

Built with [v0.app](https://v0.app) - AI-powered development platform
\`\`\`

```typescript file="" isHidden

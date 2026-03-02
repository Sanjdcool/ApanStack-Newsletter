# Apnastack - Setup & Run Guide

This guide will help you set up and run the Apnastack newsletter platform locally.

## 📋 Prerequisites

Before you begin, make sure you have the following installed:
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** - [Download](https://git-scm.com/)
- **Supabase Account** - [Create Free Account](https://supabase.com)

---

## 🔧 Step 1: Clone the Repository

```bash
git clone <your-repo-url>
cd Letterstack
```

---

## 🗄️ Step 2: Set Up Supabase Database

### 2.1 Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **New Project**
3. Fill in the project details:
   - **Project name**: apnastack (or your preferred name)
   - **Database password**: Create a strong password
   - **Region**: Choose the closest region to you
4. Click **Create new project** and wait for it to initialize (2-3 minutes)

### 2.2 Get Your Supabase Connection String

1. In your Supabase project dashboard, go to **Settings** (⚙️ icon)
2. Click **Database** on the left sidebar
3. Look for the connection string under "Connection pooling"
4. Select **URI** tab
5. Copy the connection string with the format:
   ```
   postgresql://postgres:[YOUR_PASSWORD]@[YOUR-REGION].pooler.supabase.com:5432/postgres
   ```

**Important**: Replace `[YOUR_PASSWORD]` with the password you created for the database

---

## 📝 Step 3: Configure Environment Variables

### 3.1 Create `.env` File

Copy the `.env.example` file (if it exists) or create a new `.env` file in the project root:

```bash
cp .env.example .env
```

### 3.2 Add Environment Variables

Edit the `.env` file and add the following variables:

```env
# Database Configuration
# This is your Supabase connection string from Step 2.2
DATABASE_URL="postgresql://postgres:[YOUR_PASSWORD]@[YOUR-REGION].pooler.supabase.com:5432/postgres"

# NextAuth Configuration
# Generate a random secret: openssl rand -base64 32
NEXTAUTH_SECRET="your-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# OAuth Providers (Optional - needed for social login)
# GITHUB_ID=your-github-id
# GITHUB_SECRET=your-github-secret
# GOOGLE_CLIENT_ID=your-google-client-id
# GOOGLE_CLIENT_SECRET=your-google-client-secret

# Email Configuration (Resend)
RESEND_API_KEY="your-resend-api-key"
RESEND_FROM_EMAIL="noreply@apnastack.com"

# Payment Gateways
STRIPE_SECRET_KEY="your-stripe-secret-key"
RAZORPAY_KEY_ID="your-razorpay-key"
RAZORPAY_KEY_SECRET="your-razorpay-secret"

# Application URLs
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**⚠️ Important**: 
- Keep your `.env` file private - never commit it to git
- The `.env` file is already in `.gitignore`
- Replace all placeholder values with your actual credentials

---

## 📦 Step 4: Install Dependencies

```bash
npm install
```

This will install all required packages from `package.json`.

---

## 🗄️ Step 5: Set Up Database Schema

### 5.1 Push Schema to Database

```bash
npx prisma db push
```

This command will:
- Read your schema from `prisma/schema.prisma`
- Create all necessary tables in your Supabase database
- Generate Prisma client

### 5.2 Seed Sample Data

```bash
npx tsx scripts/seed.ts
```

This will populate your database with:
- Sample user: `admin@apnastack.com`
- Sample publication: "Apnastack Newsletter"
- Sample posts and subscribers
- Sample branding data

**Output should show:**
```
✅ User created: admin@apnastack.com
✅ Publication created: Apnastack Newsletter
✅ Posts created: 2
✅ Subscribers created: 2
🎉 Database seeded successfully!
```

---

## 🚀 Step 6: Run the Development Server

```bash
npm run dev
```

The application will start at one of these URLs:
- **Local**: `http://localhost:3000`
- **Network**: `http://192.168.x.x:3000` (if available)

If port 3000 is already in use, the server will automatically use the next available port (e.g., 3003).

**You should see:**
```
✓ Starting...
✓ Ready in 6.5s
- Local:        http://localhost:3000
- Network:      http://192.168.x.x:3000
```

---

## 🌐 Step 7: Access the Application

1. Open your browser
2. Navigate to `http://localhost:3000` (or the port shown in terminal)
3. You should see the **Apnastack Newsletter** homepage

**Key Pages:**
- Homepage: `http://localhost:3000/`
- All Posts: `http://localhost:3000/posts`
- Dashboard: `http://localhost:3000/dashboard` (requires login)
- Onboarding: `http://localhost:3000/onboarding` (first time setup)

---

## 🔐 Step 8: Dashboard Access (Optional)

To access the publisher dashboard:

1. Go to `http://localhost:3000/auth/signin`
2. Sign in with the seeded account:
   - **Email**: `admin@apnastack.com`
   - **Password**: Check your seed script for the password (or set one manually)
3. You'll be redirected to the dashboard at `/dashboard`

---

## 🛠️ Common Issues & Troubleshooting

### Issue 1: "stream did not contain valid UTF-8"
**Solution**: The project has already been fixed. If you encounter this:
```bash
npm run dev
```
The server should compile cleanly now.

### Issue 2: DATABASE_URL not found
**Error**: `Invalid datasource URL: ...`

**Solution**:
1. Verify `.env` file exists in the project root
2. Ensure DATABASE_URL is set correctly
3. Check that Supabase connection string is valid:
   ```
   postgresql://postgres:PASSWORD@REGION.pooler.supabase.com:5432/postgres
   ```
4. Restart the dev server: `npm run dev`

### Issue 3: Can't connect to Supabase
**Error**: `connect ECONNREFUSED ...`

**Solution**:
1. Verify your internet connection
2. Check if Supabase project is running: go to supabase.com dashboard
3. Confirm the connection string is correct
4. Supabase may require IP allowlisting:
   - Go to your Supabase project > Settings > Database > Firewall
   - Ensure your IP is whitelisted or add `0.0.0.0/0` for development

### Issue 4: Port 3000 already in use
**Solution**: The dev server will automatically use the next available port (3001, 3002, etc.)

### Issue 5: Prisma migration errors
**Solution**:
```bash
# Reset database (WARNING: This deletes all data)
npx prisma migrate reset --force

# Push schema again
npx prisma db push

# Reseed data
npx tsx scripts/seed.ts
```

### Issue 6: Module not found errors
**Solution**:
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

## 📁 Project Structure

```
Letterstack/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── dashboard/         # Publisher dashboard
│   ├── auth/              # Authentication pages
│   ├── posts/             # Public posts
│   └── page.tsx           # Homepage
├── components/            # React components
│   ├── ui/               # reusable UI components
│   └── ...               # feature components
├── lib/                   # Utilities and helpers
│   ├── prisma.ts         # Prisma client
│   ├── auth.ts           # Auth setup
│   └── ...
├── prisma/               # Database schema
│   └── schema.prisma     # Prisma schema
├── scripts/              # Utility scripts
│   └── seed.ts           # Database seeding
├── .env                  # Environment variables (not in git)
├── .env.example          # Example env variables
├── package.json          # Dependencies
└── tsconfig.json         # TypeScript config
```

---

## 🔄 Useful Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Format code
npm run format

# Push schema to database
npx prisma db push

# Open Prisma Studio (interactive database UI)
npx prisma studio

# Reset database and reseed
npx prisma migrate reset --force

# Run seed script
npx tsx scripts/seed.ts

# Generate Prisma client
npx prisma generate
```

---

## 📚 Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, Shadcn/ui
- **Database**: PostgreSQL (Supabase)
- **ORM**: Prisma
- **Authentication**: NextAuth.js
- **Deployment**: Azure Container Apps (optional)
- **Payments**: Stripe, Razorpay
- **Email**: Resend

---

## 🎯 Next Steps

After running the project:

1. **Customize your newsletter**:
   - Go to `/dashboard` and configure branding
   - Add your logo and description
   - Customize colors and layout

2. **Create content**:
   - Write and publish posts
   - Set up email campaigns
   - Manage subscribers

3. **Deploy** (Optional):
   - See `AZURE_DEPLOYMENT_GUIDE.md` for Azure deployment
   - Or use `npm run build && npm run start` for other platforms

---

## 📞 Support

If you encounter issues:

1. Check the **Troubleshooting** section above
2. Review your `.env` file for correct values
3. Check Prisma logs: `npx prisma generate`
4. Open Prisma Studio to inspect database: `npx prisma studio`
5. Check browser console for client-side errors

---

## ✅ Verification Checklist

- [ ] Node.js v18+ installed
- [ ] Supabase project created
- [ ] Database connection string copied
- [ ] `.env` file created with all variables
- [ ] `npm install` completed successfully
- [ ] `npx prisma db push` executed
- [ ] `npx tsx scripts/seed.ts` executed successfully
- [ ] `npm run dev` started without errors
- [ ] Browser shows "Apnastack Newsletter" homepage
- [ ] Database has sample data (check with `npx prisma studio`)

---

**Happy coding! 🚀**


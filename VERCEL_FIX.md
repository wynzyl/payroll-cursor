# Vercel Deployment Fix: DATABASE_URL Error

## Problem
You're encountering this error during Vercel deployment:
```
error: Environment variable not found: DATABASE_URL.
```

## Solution

### Step 1: Set DATABASE_URL in Vercel Environment Variables

1. **Go to your Vercel Dashboard**
   - Visit https://vercel.com/dashboard
   - Select your project (`payroll-cursor`)

2. **Navigate to Settings → Environment Variables**

3. **Add the DATABASE_URL variable:**
   - **Name:** `DATABASE_URL`
   - **Value:** Your PostgreSQL connection string
     - Example format: `postgresql://user:password@host:5432/database?schema=public`
   - **Environment:** Select all (Production, Preview, Development)
   - Click **Save**

4. **Redeploy your application**
   - Go to the Deployments tab
   - Click the three dots (⋯) on the latest deployment
   - Select "Redeploy"
   - Or push a new commit to trigger a new deployment

### Step 2: Get Your Database Connection String

If you don't have a database yet, here are recommended options:

#### Option A: Vercel Postgres (Easiest)
1. In Vercel Dashboard, go to **Storage** → **Create Database** → **Postgres**
2. Choose a name and region
3. Copy the connection string from the dashboard
4. Use this as your `DATABASE_URL`

#### Option B: Neon (Free tier available)
1. Go to https://neon.tech
2. Sign up/login
3. Create a new project
4. Copy the connection string from the dashboard
5. Use this as your `DATABASE_URL`

#### Option C: Supabase
1. Go to https://supabase.com
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string
5. Use this as your `DATABASE_URL`

### Step 3: Run Database Migrations

After setting up your database, you need to run Prisma migrations:

```bash
# Locally, run:
npx prisma migrate deploy

# Or if you have migrations set up:
npx prisma db push
```

**Note:** For Vercel deployments, you may want to add a post-deploy script or use Vercel's database migration feature if available.

## What Was Fixed

The codebase has been updated to:
1. ✅ Make database-dependent pages dynamic (prevents build-time database access)
2. ✅ Handle missing DATABASE_URL during build (uses dummy URL for `prisma generate`)
3. ✅ Provide clear error messages

## Important Notes

- The `DATABASE_URL` must be set in Vercel **before** deployment
- The build will now succeed even without `DATABASE_URL`, but the app won't work at runtime without it
- All pages that use the database are now dynamically rendered, so they won't run during build time

## Verification

After setting `DATABASE_URL` and redeploying:
1. Check the build logs - they should complete successfully
2. Visit your deployed app - it should connect to the database
3. Test the Employees, Payroll, and Reports pages

## Still Having Issues?

If you're still encountering errors:
1. Check that `DATABASE_URL` is set for all environments (Production, Preview, Development)
2. Verify the connection string format is correct
3. Ensure your database allows connections from Vercel's IP addresses
4. Check the Vercel build logs for specific error messages

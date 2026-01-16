# Vercel Deployment Tutorial for Next.js Payroll Application

This tutorial will guide you through deploying your Next.js payroll application to Vercel, including database setup, environment variables, and post-deployment configuration.

## Prerequisites

Before starting, ensure you have:

- A GitHub account (or GitLab/Bitbucket)
- A Vercel account (free tier works)
- Your project code committed to a Git repository
- Basic understanding of Git commands

## Step 1: Prepare Your Project for Deployment

### 1.1 Initialize Git Repository (if not already done)

```bash
git init
git add .
git commit -m "Initial commit: Payroll application ready for deployment"
```

### 1.2 Create .gitignore File

Create a `.gitignore` file in your project root with:

```
# Dependencies
node_modules/
/.pnp
.pnp.js

# Testing
/coverage

# Next.js
/.next/
/out/

# Production
/build

# Misc
.DS_Store
*.pem

# Debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Local env files
.env*.local
.env

# Vercel
.vercel

# Prisma
/app/generated
```

### 1.3 Push to GitHub

1. Create a new repository on GitHub
2. Connect your local repository:
   ```bash
   git remote add origin https://github.com/yourusername/payroll-cursor.git
   git branch -M main
   git push -u origin main
   ```

## Step 2: Set Up PostgreSQL Database

Vercel doesn't provide built-in databases, so you'll need an external PostgreSQL database. Options:

### Option A: Vercel Postgres (Recommended for Vercel)

1. Go to your Vercel dashboard
2. Navigate to Storage → Create Database → Postgres
3. Choose a name and region
4. Copy the connection string (you'll need this later)

### Option B: External Providers (Neon, Supabase, Railway, etc.)

**Using Neon (Free tier available):**

1. Go to https://neon.tech
2. Sign up/login
3. Create a new project
4. Copy the connection string from the dashboard

**Using Supabase:**

1. Go to https://supabase.com
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string

## Step 3: Configure Build Settings

### 3.1 Update package.json Build Script

Ensure your `package.json` has the correct build command. Your current setup looks good, but verify:

```json
{
  "scripts": {
    "build": "next build --turbopack",
    "start": "next start"
  }
}
```

**Note:** Vercel may not support `--turbopack` flag in production builds. You may need to change to:

```json
{
  "scripts": {
    "build": "next build"
  }
}
```

### 3.2 Create vercel.json (Optional)

Create a `vercel.json` file for custom configuration:

```json
{
  "buildCommand": "prisma generate && next build",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["iad1"]
}
```

## Step 4: Deploy to Vercel

### 4.1 Method 1: Deploy via Vercel Dashboard (Recommended for Learning)

1. **Go to Vercel Dashboard**

   - Visit https://vercel.com
   - Sign in with GitHub (recommended) or email

2. **Import Your Project**

   - Click "Add New..." → "Project"
   - Select your GitHub repository (`payroll-cursor`)
   - Click "Import"

3. **Configure Project Settings**

   - **Framework Preset:** Next.js (auto-detected)
   - **Root Directory:** `./` (default)
   - **Build Command:** `prisma generate && next build` (or just `next build` if removing turbopack)
   - **Output Directory:** `.next` (default)
   - **Install Command:** `npm install`

4. **Set Environment Variables**

   - Click "Environment Variables"
   - Add the following:
     - **Name:** `DATABASE_URL`
     - **Value:** Your PostgreSQL connection string from Step 2
     - **Environment:** Production, Preview, Development (select all)
   - Click "Save"

5. **Deploy**

   - Click "Deploy"
   - Wait for the build to complete (2-5 minutes)
   - Watch the build logs for any errors

### 4.2 Method 2: Deploy via Vercel CLI (Alternative)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```

   - Follow the prompts
   - When asked about environment variables, add `DATABASE_URL`

4. **Deploy to Production**
   ```bash
   vercel --prod
   ```

## Step 5: Run Database Migrations

After deployment, you need to set up your database schema:

### 5.1 Using Vercel CLI (Recommended)

1. **Set DATABASE_URL locally**
   ```bash
   # Windows PowerShell
   $env:DATABASE_URL="your-production-database-url"
   
   # Or create .env.local file
   ```

2. **Run Prisma Migrate**
   ```bash
   npx prisma migrate deploy
   ```

### 5.2 Using Vercel Postgres Dashboard

If using Vercel Postgres:

1. Go to your Vercel project → Storage → Your Database
2. Use the built-in SQL editor to run migrations
3. Or use Prisma Studio: `npx prisma studio`

### 5.3 Alternative: Add Migration Script

You can add a postinstall script to automatically run migrations:

Update `package.json`:

```json
{
  "scripts": {
    "postinstall": "prisma generate",
    "build": "prisma generate && next build"
  }
}
```

## Step 6: Seed Database (Optional)

If you want to seed your production database:

1. **Update seed script for production safety**

   - Modify `lib/seed.ts` to check environment before seeding
   - Or create a separate admin route for seeding

2. **Run seed locally pointing to production DB**
   ```bash
   $env:DATABASE_URL="your-production-database-url"
   npm run prisma:seed
   ```

## Step 7: Verify Deployment

1. **Check Deployment Status**

   - Go to Vercel dashboard → Your Project → Deployments
   - Ensure status is "Ready"

2. **Test Your Application**

   - Visit your deployment URL (e.g., `https://payroll-cursor.vercel.app`)
   - Test key features:
     - Employee listing
     - Payroll creation
     - API endpoints

3. **Check Build Logs**

   - Review logs for any warnings or errors
   - Common issues:
     - Missing environment variables
     - Database connection errors
     - Build timeouts

## Step 8: Configure Custom Domain (Optional)

1. **Add Domain**

   - Go to Project Settings → Domains
   - Add your custom domain
   - Follow DNS configuration instructions

2. **SSL Certificate**

   - Vercel automatically provisions SSL certificates
   - Wait for DNS propagation (can take up to 48 hours)

## Step 9: Set Up Continuous Deployment

Your project is already set up for continuous deployment:

- Every push to `main` branch triggers a new deployment
- Pull requests create preview deployments
- You can configure branch protection in Vercel settings

## Step 10: Monitor and Maintain

### 10.1 View Logs

- Go to Vercel Dashboard → Your Project → Logs
- Monitor for errors and performance issues

### 10.2 Set Up Analytics (Optional)

- Enable Vercel Analytics in Project Settings
- Track page views and performance metrics

### 10.3 Database Backups

- Set up regular backups with your database provider
- Vercel Postgres includes automatic backups
- External providers may require manual setup

## Troubleshooting Common Issues

### Issue 1: Build Fails - Prisma Client Not Found

**Solution:** Ensure `prisma generate` runs before build:

```json
{
  "scripts": {
    "build": "prisma generate && next build"
  }
}
```

### Issue 2: Database Connection Error

**Solution:**

- Verify `DATABASE_URL` is set correctly in Vercel environment variables
- Check database provider allows connections from Vercel IPs
- Ensure connection string includes SSL parameters if required

### Issue 3: Build Timeout

**Solution:**

- Remove `--turbopack` flag from build command
- Optimize dependencies
- Check for large files in repository

### Issue 4: Prisma Client Path Issues

**Solution:** Your custom Prisma output path (`app/generated/prisma`) should work, but verify:

- `prisma generate` runs successfully
- Import paths in code match the generated location

## Best Practices

1. **Environment Variables**

   - Never commit `.env` files
   - Use different databases for development and production
   - Use Vercel's environment variable management

2. **Database Migrations**

   - Run migrations manually after deployment
   - Consider using Prisma Migrate for version control
   - Test migrations on staging first

3. **Performance**

   - Enable Vercel Analytics
   - Use Edge Functions for API routes when possible
   - Optimize images and assets

4. **Security**

   - Keep dependencies updated
   - Use environment variables for secrets
   - Enable Vercel's security headers

## Next Steps

After successful deployment:

- Set up staging environment
- Configure error tracking (Sentry, etc.)
- Set up monitoring and alerts
- Document your deployment process
- Create deployment runbooks for your team

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/app/building-your-application/deploying)
- [Prisma Deployment Guide](https://www.prisma.io/docs/guides/deployment)
- [Vercel Postgres Documentation](https://vercel.com/docs/storage/vercel-postgres)

---

**Note:** This tutorial assumes you're deploying from a clean state. If you encounter issues specific to your setup, refer to the troubleshooting section or Vercel's support documentation.

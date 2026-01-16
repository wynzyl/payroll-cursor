This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.



<!-- global.css

@import "tailwindcss";


:root {
  --bg-primary: #0f172a;
  --bg-secondary: #1e293b;
  --bg-tertiary: #334155;
  --text-primary: #f1f5f9;
  --text-secondary: #cbd5e1;
  --accent-primary: #8b5cf6;
  --accent-secondary: #a78bfa;
  --accent-hover: #7c3aed;
}

* {
  margin: 2;
  padding: 2;
  box-sizing: border-box;
}

body {
  background-color: var(--bg-primary);
  color: var(--text-primary);
  min-height: 100vh;
}

/* Ensure headings are visible */
h1, h2, h3, h4, h5, h6 {
  display: block;
  visibility: visible;
  opacity: 1;
  color: inherit;
}

.container {
  @apply mx-auto px-4 sm:px-6 lg:px-8;
}

.navbar {
  @apply bg-slate-900/80 backdrop-blur-md text-white border-b border-slate-800/50;
}

.navbar-link {
  @apply text-slate-400 hover:text-slate-200 transition-all duration-200;
}

.navbar-link-active {
  @apply text-slate-200 bg-slate-800/50;
}

/* Minimalist scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  @apply bg-slate-900;
}

::-webkit-scrollbar-thumb {
  @apply bg-slate-700 rounded-full;
}

::-webkit-scrollbar-thumb:hover {
  @apply bg-slate-600;
}

/* Card styles */
.card {
  @apply bg-slate-800 rounded-lg border border-slate-700 shadow-xl;
}

.card-hover {
  @apply hover:bg-slate-700/50 transition-all duration-200;
}

/* Button styles */
.btn-primary {
  @apply bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg transition-colors duration-200;
}

.btn-secondary {
  @apply bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors duration-200;
}

/* Input styles */
.input-dark {
  @apply bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent;
}

/* Table styles */
.table-dark {
  @apply bg-slate-800 border border-slate-700;
}

.table-dark th {
  @apply bg-slate-900 text-slate-200 border-b border-slate-700;
}

.table-dark td {
  @apply text-slate-300 border-b border-slate-700;
}

.table-dark tr:hover {
  @apply bg-slate-700/50;
}  -->
# TODO List for Deployment and Integration

## 1. Update Frontend to Fetch from Backend
- [ ] Update `apps/web/components/stats-cards.tsx` to fetch from `${process.env.NEXT_PUBLIC_API_BASE}/stats`
- [ ] Update `apps/web/components/invoices-table.tsx` to fetch from `${process.env.NEXT_PUBLIC_API_BASE}/invoices`
- [ ] Update `apps/web/components/charts/invoice-volume-chart.tsx` to fetch from `${process.env.NEXT_PUBLIC_API_BASE}/invoice-trends`
- [ ] Update `apps/web/components/charts/spend-by-category-chart.tsx` to fetch from `${process.env.NEXT_PUBLIC_API_BASE}/category-spend`
- [ ] Update `apps/web/components/charts/spend-by-vendor-chart.tsx` to fetch from `${process.env.NEXT_PUBLIC_API_BASE}/vendors/top10`
- [ ] Update `apps/web/components/charts/cash-outflow-chart.tsx` to fetch from `${process.env.NEXT_PUBLIC_API_BASE}/cash-outflow`
- [ ] Remove or update mock API routes in `apps/web/app/api/stats/route.ts` and `apps/web/app/api/invoices/route.ts`
- [ ] Update `apps/web/lib/analytics-data.ts` if needed, or remove if components fetch directly

## 2. Deploy Backend to Vercel
- [ ] Install Vercel CLI if not installed
- [ ] Deploy `apps/api` to Vercel
- [ ] Set environment variables: DATABASE_URL, VANNA_API_BASE_URL (after Vanna deploy), VANNA_API_KEY (if needed)
- [ ] Update `apps/web/.env.local` with NEXT_PUBLIC_API_BASE pointing to deployed backend URL

## 3. Deploy Vanna AI to Render
- [ ] Deploy `apps/services/vanna` to Render
- [ ] Set environment variables: DATABASE_URL, GROQ_API_KEY, PORT, ALLOW_ORIGINS
- [ ] Update backend .env with VANNA_API_BASE_URL

## 4. Deploy Frontend to Vercel
- [ ] Deploy `apps/web` to Vercel
- [ ] Set environment variables: NEXT_PUBLIC_API_BASE, NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY

## 5. Test and Fix Issues
- [ ] Test frontend fetches real data from backend
- [ ] Test chat with data functionality
- [ ] Handle CORS between Vercel frontend and Render Vanna if needed
- [ ] Update documentation and create demo video

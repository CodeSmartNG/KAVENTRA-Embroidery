# KAVENTRA Embroidery Market

A multi-seller marketplace for embroidery designs, operated by **KAVENTRA Technologies**.

- **Frontend:** React + Vite (Vercel)
- **Backend:** Node.js + Express (Render)
- **Database:** MongoDB
- **Payments:** Paystack (₦ NGN, 15% commission)
- **File storage:** Cloudinary (previews) + private storage (embroidery files)

## Business rules
- Sellers upload **public preview images**.
- Original embroidery files (DST, PES, JEF, EXP, VP3, XXX, HUS, SEW) are **never public**.
- Files are released only via a **secure, expiring download link** after Paystack confirms payment via webhook.

## Supported formats
DST · PES · JEF · EXP · VP3 · XXX · HUS · SEW

## Roadmap
1. ✅ Foundation, DB & auth
2. Seller dashboard & product uploads
3. Marketplace, search & previews
4. Cart, Paystack checkout & commission
5. Secure downloads & seller earnings
6. Admin dashboard, testing & deployment

## Quick start
```bash
# backend
cd backend && cp .env.example .env && npm install && npm run dev

# frontend
cd frontend && npm install && npm run dev

# Natural Skincare E-Commerce (AWS-Ready)

Full-stack D2C skincare storefront (Mamaearth-inspired) with variant inventory, Stripe Test payments, Math Captcha auth, and AWS EC2 + Nginx + PM2 deployment.

## Stack
- **Frontend**: Next.js (App Router), Tailwind, Zustand, Lucide
- **Backend**: Node.js + Express, Mongoose (MongoDB Atlas), JWT, Stripe
- **DevOps**: PM2 cluster, Nginx reverse proxy, Ubuntu EC2

## Local Setup

```bash
# 1. Install
npm install
cd client && npm install
cd ../server && npm install

# 2. Env
cp deploy/.env.example server/.env
cp deploy/.env.example client/.env.local
# Fill MONGO_URI, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, JWT_SECRET

# 3. Seed
npm run seed --workspace server

# 4. Dev
npm run dev:server    # :5000
npm run dev:client    # :3000
```

## AWS EC2 (Ubuntu 22.04) Deployment

```bash
# System deps
sudo apt update && sudo apt install -y nginx
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm i -g pm2

# App
git clone <repo> /var/www/app && cd /var/www/app
npm install && (cd client && npm install && npm run build) && (cd server && npm install)

# PM2
pm2 start deploy/ecosystem.config.js --env production
pm2 save && pm2 startup

# Nginx
sudo cp deploy/nginx.conf /etc/nginx/sites-available/app
sudo ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app
sudo nginx -t && sudo systemctl reload nginx

# Stripe webhook (replace with your HTTPS domain)
# Endpoint: https://your-domain.com/api/payments/webhook
```

## Stripe Test
- Test card: `4242 4242 4242 4242`, any future date, any CVC.
- Webhook: `stripe listen --forward-to localhost:5000/api/payments/webhook`

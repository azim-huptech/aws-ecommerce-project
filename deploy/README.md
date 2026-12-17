# AWS EC2 Ubuntu Deployment

## 1. Launch EC2
- Ubuntu 22.04 LTS, t3.small or larger, open ports 22, 80, 443.
- Attach an Elastic IP; point your domain A-record at it.

## 2. Install base software
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx git ufw
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm i -g pm2
sudo ufw allow 'Nginx Full' && sudo ufw allow OpenSSH && sudo ufw enable
```

## 3. Clone & install
```bash
sudo mkdir -p /var/www && sudo chown $USER /var/www
cd /var/www && git clone <repo> app && cd app
cp deploy/.env.example server/.env   # edit with real values
cp deploy/.env.example client/.env.local
(cd server && npm install --omit=dev)
(cd client && npm install && npm run build)
```

## 4. Start with PM2
```bash
pm2 start deploy/ecosystem.config.js --env production
pm2 save
pm2 startup systemd -u $USER --hp /home/$USER
```

## 5. Nginx + SSL
```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/app
sudo ln -sf /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

## 6. Stripe webhook
In Stripe Dashboard → Developers → Webhooks → add endpoint:
`https://your-domain.com/api/payments/webhook`
Subscribe to: `payment_intent.succeeded`, `payment_intent.payment_failed`.
Copy the signing secret into `server/.env` → `STRIPE_WEBHOOK_SECRET`.

## 7. Seed initial data (once)
```bash
cd /var/www/app/server && npm run seed
# Admin login: admin@skincare.local / admin@12345  (change password after first login)
```

## Logs & ops
```bash
pm2 logs            # tail all
pm2 restart all
pm2 monit
sudo tail -f /var/log/nginx/error.log
```

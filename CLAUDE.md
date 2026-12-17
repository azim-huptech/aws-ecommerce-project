# Project Rules
- Database: MongoDB Atlas via Mongoose. Always use atomic `$inc` checks for variant stock updates.
- Payments: Stripe Test Mode (verify totals server-side; deduct stock only on confirmed payment).
- Auth: Email/Password + server-verified Math Captcha.
- Deployment Target: AWS EC2 Ubuntu (PM2 + Nginx reverse proxy).
- Output clean, complete code only. No conversational fluff.
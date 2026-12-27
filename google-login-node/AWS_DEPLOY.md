# Deploy AGS Academys on AWS (Zero Cold Start)

Moving from Render free tier to an **always-on AWS EC2** (or **AWS Lightsail**) server completely eliminates cold starts. Your Node.js/Express server stays warm 24/7 via **PM2**, behind **Nginx + Let's Encrypt HTTPS**.

---

## 1. Launch Your AWS Server

### Option A — AWS EC2 (Recommended)
1. Go to **AWS Console → EC2 → Launch Instance**.
2. Name: `ags-academys-prod`
3. OS: **Ubuntu Server 24.04 LTS**
4. Instance type: **`t3.micro`** (or `t3.small` for heavier traffic / Free Tier eligible `t2.micro` or `t3.micro`).
5. Create & download a key pair (e.g. `ags-key.pem`).
6. Security Group inbound rules:
   - **SSH** (`22`) — My IP
   - **HTTP** (`80`) — Anywhere (`0.0.0.0/0`)
   - **HTTPS** (`443`) — Anywhere (`0.0.0.0/0`)
7. Launch instance and attach an **Elastic IP** (so the IP never changes after a reboot).

### Option B — AWS Lightsail (Simplest Fixed Billing)
1. **AWS Lightsail → Create Instance → Ubuntu 24.04 LTS** (\$5/month plan).
2. Attach a **Static IP** and allow ports **80** and **443** in the Networking tab.

---

## 2. Run the One-Shot Setup Script

SSH into your server:
```bash
ssh -i ags-key.pem ubuntu@YOUR_SERVER_IP
```

Download and run the setup script:
```bash
curl -fsSL https://raw.githubusercontent.com/Gokuleshkumar/E-Learn_Website/main/google-login-node/deploy/ec2-setup.sh | bash
```

This installs **Node.js 22**, **PM2**, **Nginx**, **Certbot**, clones your repo, installs dependencies, and configures Nginx.

---

## 3. Add Your `.env` Secrets

Create `.env` on the server (never commit `.env` to GitHub!):
```bash
nano ~/E-Learn_Website/google-login-node/.env
```

Paste the values for these keys:
```env
PORT=5000
MONGO_URI=...
SESSION_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
BREVO_API_KEY=...
BUSINESS_NAME=AGS Academys
EMAIL_HOST=...
EMAIL_PORT=...
EMAIL_SECURE=...
EMAIL_USER=...
EMAIL_PASS=...
EMAIL_FROM=...
OTP_EXPIRE_MINUTES=10
```

Save (`Ctrl+O`, `Enter`, `Ctrl+X`).

---

## 4. Start the App 24/7 With PM2

```bash
cd ~/E-Learn_Website/google-login-node
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```
*(Run the command printed by `pm2 startup` so the app restarts automatically if the server reboots.)*

Check status & logs:
```bash
pm2 status
pm2 logs ags-academys
```

---

## 5. Point Your Domain & Enable Free HTTPS

In your domain DNS settings (for `agsacademys.online`):
- Update **`A` record `@`** → `YOUR_SERVER_IP`
- Update **`A` record `www`** → `YOUR_SERVER_IP` (or `CNAME www → agsacademys.online`)

Once DNS propagates, enable free auto-renewing SSL:
```bash
sudo certbot --nginx -d agsacademys.online -d www.agsacademys.online
```

---

## 6. MongoDB Atlas & Google OAuth Checklist
- **MongoDB Atlas → Network Access**: Add your EC2 Elastic IP (or keep `0.0.0.0/0` if already configured).
- **Google Cloud Console → OAuth 2.0 Credentials**: Keep `https://www.agsacademys.online/auth/google/callback` in Authorized redirect URIs (no change needed if domain stays the same).

---

## 7. Updating After Future GitHub Pushes

```bash
cd ~/E-Learn_Website
git pull origin main
cd google-login-node
npm install --omit=dev
pm2 reload ags-academys
```

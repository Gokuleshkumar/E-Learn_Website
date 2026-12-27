#!/usr/bin/env bash
set -euo pipefail

# One-shot setup for AWS EC2 / Lightsail (Ubuntu 22.04 / 24.04 LTS)
# Usage: bash ec2-setup.sh

REPO_URL="https://github.com/Gokuleshkumar/E-Learn_Website.git"
APP_ROOT="$HOME/E-Learn_Website"
APP_DIR="$APP_ROOT/google-login-node"

echo "==> 1/5 Updating packages & installing dependencies..."
sudo apt-get update -y
sudo apt-get install -y curl git nginx certbot python3-certbot-nginx

echo "==> 2/5 Installing Node.js 22 LTS & PM2..."
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
sudo npm install -g pm2

echo "==> 3/5 Cloning or updating repository..."
if [ -d "$APP_ROOT/.git" ]; then
  git -C "$APP_ROOT" pull origin main
else
  git clone "$REPO_URL" "$APP_ROOT"
fi

echo "==> 4/5 Installing production npm packages..."
cd "$APP_DIR"
npm install --omit=dev

echo "==> 5/5 Configuring Nginx reverse proxy..."
sudo cp "$APP_DIR/deploy/nginx-agsacademys.conf" /etc/nginx/sites-available/agsacademys
sudo ln -sf /etc/nginx/sites-available/agsacademys /etc/nginx/sites-enabled/agsacademys
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

echo ""
echo "=========================================================="
echo " Setup complete! Next 3 commands:"
echo "  1. Create env file:  nano $APP_DIR/.env"
echo "  2. Start app 24/7:   cd $APP_DIR && pm2 start ecosystem.config.js && pm2 save && pm2 startup"
echo "  3. Enable HTTPS:     sudo certbot --nginx -d agsacademys.online -d www.agsacademys.online"
echo "=========================================================="

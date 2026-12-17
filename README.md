# Keshavvi Estate

## Run locally
    npm install
    cp .env.example .env    # set ADMIN_PASS and the values below
    npm start               # http://localhost:4000

Local admin: HR-ADMIN with your ADMIN_PASS. Seed employee: EMP-101 / 1234 (change before going live, see data/seed.json).
Data is saved in data/db.json, created from data/seed.json on first run.

## React front end
    cd client && npm install && npm run build    # creates ../dist, served by server.js
For development, run `npm start` in the project folder and `npm run dev` in client.
On AWS, run the build command before starting pm2. Dashboard and chat are served from public/classic.html.

## Google login
1. Google Cloud Console > APIs & Services > Credentials > Create OAuth client ID > Web application.
2. Authorised JavaScript origins: http://localhost, http://localhost:4000 and https://yourdomain.com
3. Put the ID in GOOGLE_CLIENT_ID. Employees must use the email the admin registered; ADMIN_EMAIL is the admin's Gmail.

## OTP
SMS_WEBHOOK is a URL that receives {phone, otp} and sends the SMS (your SMS provider or an AWS Lambda using SNS).
Indian SMS needs DLT registration. Without it, OTP prints in the server console in development and is disabled in production.

## Deploy on AWS (Lightsail or EC2, Ubuntu 24.04)
1. Create the instance, attach a static IP, open ports 22, 80, 443. Point your domain's A record to the IP.
2. Upload the zip from your computer:  scp -i key.pem keshavvi_estate_updated.zip ubuntu@IP:~
3. On the server:

        sudo apt update && sudo apt install -y unzip nginx certbot python3-certbot-nginx
        curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
        unzip keshavvi_estate_updated.zip && cd keshavvi_estate && npm ci
        cp .env.example .env && nano .env      # NODE_ENV=production, strong ADMIN_PASS
        sudo npm i -g pm2 && pm2 start server.js --name keshavvi --node-args="--env-file=.env"
        pm2 save && pm2 startup                # run the command it prints

4. In /etc/nginx/sites-available/default, inside the server block set server_name yourdomain.com; client_max_body_size 6m; and:

        location / {
            proxy_pass http://127.0.0.1:4000;
            proxy_set_header Host $host;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        }

5. sudo nginx -t && sudo systemctl reload nginx && sudo certbot --nginx -d yourdomain.com

Login needs HTTPS in production. Back up data/db.json regularly and keep it when you upload a new version.
Use one instance only: data is a local file and sessions are in memory (a restart signs everyone out).

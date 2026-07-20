<<<<<<< HEAD
# Tutorial Deployment Chordtale ke VPS Tencent Cloud (Ubuntu)

Panduan lengkap untuk men-deploy aplikasi Chordtale ke VPS Ubuntu di Tencent Cloud.

## Prasyarat
- VPS Tencent Cloud dengan OS Ubuntu (disarankan Ubuntu 22.04 LTS atau 20.04 LTS)
- Domain yang sudah di-pointing ke IP VPS
- Akses SSH ke VPS

---

## Langkah 1: Update & Upgrade Sistem
```bash
sudo apt update && sudo apt upgrade -y
```

## Langkah 2: Install Dependencies Dasar
```bash
sudo apt install -y curl git build-essential
```

## Langkah 3: Install Node.js (versi LTS)
Gunakan Node Version Manager (nvm) untuk menginstal Node.js:
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install --lts
nvm use --lts
node -v  # Pastikan versi >= 18.x
npm -v
```

## Langkah 4: Install Database MySQL
```bash
sudo apt install -y mysql-server
```

### Konfigurasi MySQL
1. Jalankan secure installation:
   ```bash
   sudo mysql_secure_installation
   ```
   - Jawab `Y` untuk semua pertanyaan (atau sesuai kebutuhan)
   - Buat password root MySQL yang kuat

2. Buat database dan user untuk Chordtale:
   ```bash
   sudo mysql -u root -p
   ```
   Di dalam MySQL shell:
   ```sql
   CREATE DATABASE chordtale CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'chordtale_user'@'localhost' IDENTIFIED BY 'password_anda_sangat_kuat';
   GRANT ALL PRIVILEGES ON chordtale.* TO 'chordtale_user'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

## Langkah 5: Clone & Setup Proyek
1. Clone repositori (atau upload file proyek ke VPS):
   ```bash
   cd ~
   git clone <url-repositori-anda> chordtale
   cd chordtale
   ```
   Atau jika Anda upload file secara manual:
   ```bash
   cd ~
   mkdir chordtale
   # Upload semua file proyek ke folder ~/chordtale
   cd chordtale
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Konfigurasi environment:
   ```bash
   cp .env.example .env
   nano .env
   ```
   Edit file `.env` dengan konfigurasi Anda:
   ```env
   # Database
   DATABASE_URL="mysql://chordtale_user:password_anda_sangat_kuat@localhost:3306/chordtale"

   # JWT Secret (ganti dengan random string yang kuat!)
   JWT_SECRET="random-string-yang-sangat-panjang-dan-aman-untuk-produksi"
   JWT_EXPIRES_IN="7d"

   # App (ganti dengan domain Anda)
   NEXT_PUBLIC_APP_URL="https://domain-anda.com"

   # Environment
   NODE_ENV="production"
   ```

4. Generate Prisma Client & Jalankan Migration:
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```

5. (Opsional) Seed database:
   ```bash
   npx prisma db seed
   ```

6. Build aplikasi:
   ```bash
   npm run build
   ```

## Langkah 6: Install & Konfigurasi Process Manager (PM2)
PM2 akan menjaga aplikasi berjalan terus-menerus dan restart jika crash.

1. Install PM2:
   ```bash
   npm install -g pm2
   ```

2. Jalankan aplikasi dengan PM2:
   ```bash
   pm2 start npm --name "chordtale" -- start
   ```

3. Simpan konfigurasi PM2 dan set startup otomatis:
   ```bash
   pm2 save
   pm2 startup
   ```
   Jalankan perintah yang diberikan oleh `pm2 startup` untuk mengaktifkan autostart.

## Langkah 7: Install & Konfigurasi Nginx (Web Server)
Nginx akan berperan sebagai reverse proxy dan menangani SSL.

1. Install Nginx:
   ```bash
   sudo apt install -y nginx
   ```

2. Buat konfigurasi server block untuk Chordtale:
   ```bash
   sudo nano /etc/nginx/sites-available/chordtale
   ```
   Isi dengan konfigurasi berikut (ganti `domain-anda.com` dengan domain Anda):
   ```nginx
   server {
       listen 80;
       server_name domain-anda.com www.domain-anda.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

3. Aktifkan konfigurasi:
   ```bash
   sudo ln -s /etc/nginx/sites-available/chordtale /etc/nginx/sites-enabled/
   ```

4. Hapus konfigurasi default Nginx (opsional tapi direkomendasikan):
   ```bash
   sudo rm /etc/nginx/sites-enabled/default
   ```

5. Test konfigurasi Nginx:
   ```bash
   sudo nginx -t
   ```

6. Restart Nginx:
   ```bash
   sudo systemctl restart nginx
   ```

## Langkah 8: Install SSL Certificate (Let's Encrypt)
Untuk HTTPS gratis menggunakan Let's Encrypt.

1. Install Certbot dan plugin Nginx:
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   ```

2. Dapatkan dan install SSL certificate:
   ```bash
   sudo certbot --nginx -d domain-anda.com -d www.domain-anda.com
   ```
   - Masukkan email Anda untuk notifikasi
   - Pilih redirect HTTP ke HTTPS (opsi 2)

3. Certbot akan otomatis mengkonfigurasi SSL di Nginx. Test konfigurasi ulang:
   ```bash
   sudo nginx -t
   sudo systemctl restart nginx
   ```

## Langkah 9: Konfigurasi Firewall (UFW)
Pastikan firewall mengizinkan traffic untuk HTTP dan HTTPS:
```bash
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

---

## Testing Aplikasi
Buka browser dan akses domain Anda (https://domain-anda.com). Aplikasi Chordtale sudah live!

### Login Super Admin Default
Jika Anda menjalankan seed database:
- Email: admin@chordtale.com
- Password: admin123

⚠️ **Penting**: Segera ganti password super admin setelah login pertama!

---

## Perintah Berguna untuk Maintenance
### PM2
- Lihat status aplikasi: `pm2 status`
- Lihat log: `pm2 logs chordtale`
- Restart aplikasi: `pm2 restart chordtale`
- Stop aplikasi: `pm2 stop chordtale`

### Nginx
- Restart Nginx: `sudo systemctl restart nginx`
- Lihat log Nginx: `sudo tail -f /var/log/nginx/error.log`

### MySQL
- Backup database: `mysqldump -u chordtale_user -p chordtale > backup.sql`
- Restore database: `mysql -u chordtale_user -p chordtale < backup.sql`

---

## Catatan Penting
1. **Keamanan**: Selalu gunakan password yang kuat dan update sistem secara rutin
2. **Backup**: Lakukan backup database secara berkala
3. **Monitor**: Gunakan `pm2 logs` untuk memantau aplikasi
4. **Update Aplikasi**: Untuk update aplikasi, pull perubahan terbaru, jalankan `npm install`, `npx prisma migrate deploy`, `npm run build`, lalu `pm2 restart chordtale`
=======
# Tutorial Deployment Chordtale ke VPS Tencent Cloud (Ubuntu)

Panduan lengkap untuk men-deploy aplikasi Chordtale ke VPS Ubuntu di Tencent Cloud.

## Prasyarat
- VPS Tencent Cloud dengan OS Ubuntu (disarankan Ubuntu 22.04 LTS atau 20.04 LTS)
- Domain yang sudah di-pointing ke IP VPS
- Akses SSH ke VPS

---

## Langkah 1: Update & Upgrade Sistem
```bash
sudo apt update && sudo apt upgrade -y
```

## Langkah 2: Install Dependencies Dasar
```bash
sudo apt install -y curl git build-essential
```

## Langkah 3: Install Node.js (versi LTS)
Gunakan Node Version Manager (nvm) untuk menginstal Node.js:
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install --lts
nvm use --lts
node -v  # Pastikan versi >= 18.x
npm -v
```

## Langkah 4: Install Database MySQL
```bash
sudo apt install -y mysql-server
```

### Konfigurasi MySQL
1. Jalankan secure installation:
   ```bash
   sudo mysql_secure_installation
   ```
   - Jawab `Y` untuk semua pertanyaan (atau sesuai kebutuhan)
   - Buat password root MySQL yang kuat

2. Buat database dan user untuk Chordtale:
   ```bash
   sudo mysql -u root -p
   ```
   Di dalam MySQL shell:
   ```sql
   CREATE DATABASE chordtale CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'chordtale_user'@'localhost' IDENTIFIED BY 'password_anda_sangat_kuat';
   GRANT ALL PRIVILEGES ON chordtale.* TO 'chordtale_user'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

## Langkah 5: Clone & Setup Proyek
1. Clone repositori (atau upload file proyek ke VPS):
   ```bash
   cd ~
   git clone <url-repositori-anda> chordtale
   cd chordtale
   ```
   Atau jika Anda upload file secara manual:
   ```bash
   cd ~
   mkdir chordtale
   # Upload semua file proyek ke folder ~/chordtale
   cd chordtale
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Konfigurasi environment:
   ```bash
   cp .env.example .env
   nano .env
   ```
   Edit file `.env` dengan konfigurasi Anda:
   ```env
   # Database
   DATABASE_URL="mysql://chordtale_user:password_anda_sangat_kuat@localhost:3306/chordtale"

   # JWT Secret (ganti dengan random string yang kuat!)
   JWT_SECRET="random-string-yang-sangat-panjang-dan-aman-untuk-produksi"
   JWT_EXPIRES_IN="7d"

   # App (ganti dengan domain Anda)
   NEXT_PUBLIC_APP_URL="https://domain-anda.com"

   # Environment
   NODE_ENV="production"
   ```

4. Generate Prisma Client & Jalankan Migration:
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```

5. (Opsional) Seed database:
   ```bash
   npx prisma db seed
   ```

6. Build aplikasi:
   ```bash
   npm run build
   ```

## Langkah 6: Install & Konfigurasi Process Manager (PM2)
PM2 akan menjaga aplikasi berjalan terus-menerus dan restart jika crash.

1. Install PM2:
   ```bash
   npm install -g pm2
   ```

2. Jalankan aplikasi dengan PM2:
   ```bash
   pm2 start npm --name "chordtale" -- start
   ```

3. Simpan konfigurasi PM2 dan set startup otomatis:
   ```bash
   pm2 save
   pm2 startup
   ```
   Jalankan perintah yang diberikan oleh `pm2 startup` untuk mengaktifkan autostart.

## Langkah 7: Install & Konfigurasi Nginx (Web Server)
Nginx akan berperan sebagai reverse proxy dan menangani SSL.

1. Install Nginx:
   ```bash
   sudo apt install -y nginx
   ```

2. Buat konfigurasi server block untuk Chordtale:
   ```bash
   sudo nano /etc/nginx/sites-available/chordtale
   ```
   Isi dengan konfigurasi berikut (ganti `domain-anda.com` dengan domain Anda):
   ```nginx
   server {
       listen 80;
       server_name domain-anda.com www.domain-anda.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

3. Aktifkan konfigurasi:
   ```bash
   sudo ln -s /etc/nginx/sites-available/chordtale /etc/nginx/sites-enabled/
   ```

4. Hapus konfigurasi default Nginx (opsional tapi direkomendasikan):
   ```bash
   sudo rm /etc/nginx/sites-enabled/default
   ```

5. Test konfigurasi Nginx:
   ```bash
   sudo nginx -t
   ```

6. Restart Nginx:
   ```bash
   sudo systemctl restart nginx
   ```

## Langkah 8: Install SSL Certificate (Let's Encrypt)
Untuk HTTPS gratis menggunakan Let's Encrypt.

1. Install Certbot dan plugin Nginx:
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   ```

2. Dapatkan dan install SSL certificate:
   ```bash
   sudo certbot --nginx -d domain-anda.com -d www.domain-anda.com
   ```
   - Masukkan email Anda untuk notifikasi
   - Pilih redirect HTTP ke HTTPS (opsi 2)

3. Certbot akan otomatis mengkonfigurasi SSL di Nginx. Test konfigurasi ulang:
   ```bash
   sudo nginx -t
   sudo systemctl restart nginx
   ```

## Langkah 9: Konfigurasi Firewall (UFW)
Pastikan firewall mengizinkan traffic untuk HTTP dan HTTPS:
```bash
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

---

## Testing Aplikasi
Buka browser dan akses domain Anda (https://domain-anda.com). Aplikasi Chordtale sudah live!

### Login Super Admin Default
Jika Anda menjalankan seed database:
- Email: admin@chordtale.com
- Password: admin123

⚠️ **Penting**: Segera ganti password super admin setelah login pertama!

---

## Perintah Berguna untuk Maintenance
### PM2
- Lihat status aplikasi: `pm2 status`
- Lihat log: `pm2 logs chordtale`
- Restart aplikasi: `pm2 restart chordtale`
- Stop aplikasi: `pm2 stop chordtale`

### Nginx
- Restart Nginx: `sudo systemctl restart nginx`
- Lihat log Nginx: `sudo tail -f /var/log/nginx/error.log`

### MySQL
- Backup database: `mysqldump -u chordtale_user -p chordtale > backup.sql`
- Restore database: `mysql -u chordtale_user -p chordtale < backup.sql`

---

## Catatan Penting
1. **Keamanan**: Selalu gunakan password yang kuat dan update sistem secara rutin
2. **Backup**: Lakukan backup database secara berkala
3. **Monitor**: Gunakan `pm2 logs` untuk memantau aplikasi
4. **Update Aplikasi**: Untuk update aplikasi, pull perubahan terbaru, jalankan `npm install`, `npx prisma migrate deploy`, `npm run build`, lalu `pm2 restart chordtale`
>>>>>>> 6c703e3aebb12a8cc3de032ecf7861dc9aa1721d

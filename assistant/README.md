# WhatsApp Personal Assistant

Gunluk plan olusturan, WhatsApp'tan check-in isteyen ve cevaplara gore hatirlatma siddetini artiran bot.

## Kurulum

```bash
cd assistant
npm install
cp .env.example .env
```

`.env` icinde `ASSISTANT_PHONE` alanina ulke kodlu numarani yaz.

## Calistirma

```bash
npm run dev
```

Ilk calistirmada terminalde QR cikar. WhatsApp Web ile okut.

## Uretim

```bash
npm run build
npm start
```

## Mesaj Komutlari

- `basladim` -> aktif gorevi baslatir.
- `bitti` veya `tamam` -> aktif gorevi tamamlar.
- `ertele` veya `sonra` -> yeniden check-in planlar.

## Ucretsiz Cloud Notlari

- Unofficial WhatsApp baglantisi surekli calisan worker ister.
- Session dosyasinin kalici diskte tutulmasi gerekir (`WA_SESSION_PATH`).
- Health check endpoint: `GET /` port `HEALTH_PORT`.

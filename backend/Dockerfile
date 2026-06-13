FROM node:20-alpine

WORKDIR /app

# Dipendenze di sistema per Prisma (sqlite)
RUN apk add --no-cache openssl

COPY package.json ./
RUN npm install

COPY prisma ./prisma
COPY src ./src

# Genera il Prisma client
RUN npx prisma generate

EXPOSE 3001

# Avvio: migra il DB poi lancia il server
CMD ["sh", "-c", "npx prisma migrate deploy && node src/app.js"]

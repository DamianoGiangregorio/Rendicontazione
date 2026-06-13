## Stage 1: build React
FROM node:20-alpine AS builder

WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

## Stage 2: serve con nginx
FROM nginx:alpine

# Rimuove config default
RUN rm /etc/nginx/conf.d/default.conf

# Config nginx che fa da reverse proxy verso il backend
COPY nginx.conf /etc/nginx/conf.d/app.conf

# Copia i file buildati
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

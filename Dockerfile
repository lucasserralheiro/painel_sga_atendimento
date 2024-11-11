# Estágio de desenvolvimento
FROM node:8 AS development

WORKDIR /app

COPY package*.json ./

RUN npm install

# Instala nodemon globalmente para hot-reload
RUN npm install -g nodemon

COPY . .

CMD ["nodemon", "--watch", "src", "--ext", "js,jsx,ts,tsx,json,html,css", "--exec", "npm run build:web"]

# Estágio de build
FROM node:8 AS build

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build:web

# Estágio de produção
FROM nginx:alpine AS production

COPY --from=build --chown=nginx:nginx /app/dist/web /usr/share/nginx/html

# Configuração para desabilitar cache
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
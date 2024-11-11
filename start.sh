#!/bin/bash
# Iniciar nginx
service nginx start

# Iniciar watch
cd /app
npm install
npm run build:web
nodemon --watch src --ext js,jsx,html,css,scss --delay 1 --exec "npm run build:web && cp -r dist/web/* /usr/share/nginx/html/"
#!/bin/sh
while true; do
  nodemon --watch src \
          --ext js,jsx,html,css,scss \
          --delay 1 \
          --exec "npm run build:web" &
  
  # Aguarda mudanças
  inotifywait -e modify,create,delete -r ./src
done
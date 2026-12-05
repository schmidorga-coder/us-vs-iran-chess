# docker build -t usir-server server/ && docker run -p 127.0.0.1:8787:8787 -v usir-data:/data usir-server
FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY server.mjs check.mjs ./
ENV HOST=0.0.0.0 PORT=8787 DATA=/data
VOLUME /data
EXPOSE 8787
USER node
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:8787/health || exit 1
CMD ["node","server.mjs"]

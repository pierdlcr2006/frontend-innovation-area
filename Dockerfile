FROM node:22-alpine AS builder

RUN npm i -g pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

ARG BUILD_ENV=production

RUN if [ "$BUILD_ENV" = "staging" ] ; then \
  echo "=== Construyendo entorno Staging ===" ; \
  pnpm run build:staging ; \
  else \
  echo "=== Construyendo entorno Producción ===" ; \
  pnpm run build ; \
  fi


FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

# Construction : Composer et les outils PHP ne sont pas livrés dans le runtime.
FROM php:8.4-fpm-alpine AS build
RUN apk add --no-cache libzip libxml2 oniguruma \
    && apk add --no-cache --virtual .build-deps $PHPIZE_DEPS libzip-dev libxml2-dev oniguruma-dev \
    && docker-php-ext-install pdo_mysql mbstring dom xml zip opcache \
    && apk del .build-deps
WORKDIR /var/www/html
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-interaction --prefer-dist
COPY . .
RUN composer dump-autoload --no-dev --optimize && php artisan l5-swagger:generate

# Runtime : paquets PHP 8.4 officiels Alpine, sans compilateur ni Composer.
# Aucun binaire ou module compilé dans une autre distribution n’est recopié.
FROM alpine:3.22 AS php
RUN apk add --no-cache \
    php84 php84-fpm php84-pdo_mysql php84-mbstring php84-dom php84-xml \
    php84-xmlreader php84-xmlwriter php84-simplexml php84-zip php84-opcache \
    php84-session php84-tokenizer php84-ctype php84-curl php84-fileinfo \
    php84-iconv php84-sodium php84-openssl php84-phar \
    && addgroup -S lab && adduser -S -D -H -G lab lab \
    && mkdir -p /usr/local/bin \
    && ln -s /usr/bin/php84 /usr/local/bin/php
WORKDIR /var/www/html
COPY --from=build --chown=lab:lab /var/www/html /var/www/html
COPY docker/php-fpm.conf /etc/php84/php-fpm.conf
COPY docker/opcache.ini /etc/php84/conf.d/99-lab-opcache.ini
RUN mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views bootstrap/cache \
    && chown -R lab:lab storage bootstrap/cache
USER lab
EXPOSE 9000
CMD ["php-fpm84", "-F", "-y", "/etc/php84/php-fpm.conf"]

# Le serveur HTTP reçoit uniquement les ressources publiques.
FROM nginx:alpine AS nginx
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /var/www/html/public /var/www/html/public
EXPOSE 80
HEALTHCHECK --interval=10s CMD wget -q -O - http://127.0.0.1/api/health || exit 1

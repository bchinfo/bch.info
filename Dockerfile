# Build the site. Pass --build-arg BASE_URL=... to build it for another domain.
FROM ghcr.io/gohugoio/hugo:v0.172.0 AS build
ARG BASE_URL=https://bch.info/
# Docker builds are not hosted on Netlify, so hide the footer's Netlify link.
ENV HUGO_PARAMS_NETLIFY=false
COPY --chown=hugo:hugo . .
RUN hugo --gc --minify --baseURL "$BASE_URL"

# Serve it.
FROM fholzer/nginx-brotli:latest
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /project/public/ /usr/share/nginx/html/
RUN nginx -t

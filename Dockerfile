# syntax=docker/dockerfile:1
# The demo site (ui.hagicode.com), built from demo/ and served by nginx.
# The default npm registry is the public one. On the LAN, pass NPM_REGISTRY as a build variable in Coolify.
FROM node:24-bookworm-slim AS build

ARG NPM_REGISTRY=https://registry.npmjs.org/
ENV npm_config_registry=${NPM_REGISTRY}
# pnpm 12 reads the registry from ~/.npmrc, not from npm_config_registry.
RUN printf 'registry=%s\n' "${NPM_REGISTRY}" > /root/.npmrc
ARG PNPM_VERSION=12.16.1
RUN npm install -g pnpm@${PNPM_VERSION}
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run demo:build

FROM nginx:alpine
COPY --from=build /app/demo/dist /usr/share/nginx/html
# Relative directory redirects: behind the HTTPS proxy an absolute Location points at the wrong host.
RUN printf 'absolute_redirect off;\n' > /etc/nginx/conf.d/00-relative-redirect.conf && nginx -t
EXPOSE 80

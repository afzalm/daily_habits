FROM oven/bun:latest AS build
WORKDIR /app
ENV NODE_OPTIONS=--max-old-space-size=3072

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .

# Ensure .nuxt tsconfig stubs exist before build
RUN mkdir -p .nuxt && for f in tsconfig.json tsconfig.app.json tsconfig.server.json tsconfig.shared.json tsconfig.node.json; do printf '{"compilerOptions":{}}\n' > .nuxt/$f; done

ENV NUXT_APP_BASE_URL=/
ENV NUXT_PUBLIC_SITE_URL=https://daily.thauba.com

RUN bun run build

FROM oven/bun:latest
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=80
ENV HOST=0.0.0.0
ENV NITRO_PORT=80
ENV NITRO_HOST=0.0.0.0
ENV NUXT_PUBLIC_SITE_URL=https://daily.thauba.com

COPY --from=build /app/.output /app/.output
COPY package.json ./

EXPOSE 80
CMD ["bun", ".output/server/index.mjs"]

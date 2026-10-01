ARG NODE=node:23-alpine3.20

# Stage 1: Build the Next.js app
FROM ${NODE} AS deps

RUN apk add --no-cache libc6-compat

# Set the working directory inside the container
WORKDIR /app

# Toolchain first, so this layer caches independently of source changes.
# The global npm pinning predates the pnpm migration and is left intact: the
# image is vulnerability-scanned by Trivy, and the base image's bundled npm
# deps are part of that surface.
RUN npm install -g npm@10.9.0 && \
    npm uninstall -g cross-spawn@7.0.3 && \
    npm cache clean --force && \
    find /usr/local/lib/node_modules -name "cross-spawn" -type d -exec rm -rf {} + && \
    npm install -g cross-spawn@7.0.5 --force && \
    npm config set save-exact=true

# Install pnpm, matching the version pinned in CI
RUN npm install -g pnpm@11.5.0

# Copy package.json and the pnpm lockfiles
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Reproducible install from the committed lockfile. pnpm-workspace.yaml must be
# present: it declares allowBuilds for core-js and unrs-resolver, and pnpm fails
# the install with ERR_PNPM_IGNORED_BUILDS without it.
#
# sharp is not a declared dependency but is required by Next.js for image
# optimization in the standalone server, so it is installed here as before.
RUN pnpm install --frozen-lockfile && \
    pnpm add sharp

FROM ${NODE} AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules

# Copy the rest of the app source code
COPY . .

# Build the app (This will generate the .next folder and standalone files)
RUN npm run build

# Type check here rather than as a CI step: next-env.d.ts is generated and
# gitignored, and the next/image-types/global reference in it is what supplies
# the *.svg module declarations. Running tsc before a build reports five phantom
# TS2307 errors in app/(dashboard)/lsp/shipments/page.tsx, which is why this
# could not be a standalone step and why it was never checked at all.
#
# npm, not pnpm: only the deps stage installs pnpm, and this stage copies just
# node_modules from it, the same reason the build above uses npm run.
RUN npm run typecheck

# Stage 3: Serve the built app using a lightweight image
FROM ${NODE} AS production

RUN npm install -g npm@11.2.0 && \
    npm config set save-exact=true && \
    npm config set legacy-peer-deps=true

# Set working directory
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy the standalone output and necessary static files
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

USER nextjs

# Expose port 3000 to be accessed
EXPOSE 3000

# Start the Next.js standalone app
CMD ["node", "server.js"]

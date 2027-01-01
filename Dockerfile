FROM node:24.11.1-bookworm-slim
RUN npm install --global npm@11.6.2 && npm --version

WORKDIR /workspace
RUN chown node:node /workspace
USER node
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node apps/trainer/package.json apps/trainer/
COPY --chown=node:node packages/eslint-config/package.json packages/eslint-config/
COPY --chown=node:node packages/typescript-config/package.json packages/typescript-config/
COPY --chown=node:node packages/ui/package.json packages/ui/
RUN npm ci --no-audit --no-fund

COPY --chown=node:node apps/ apps/
COPY --chown=node:node packages/ packages/
EXPOSE 3006
CMD ["npm", "exec", "--workspace=trainer", "--", "next", "dev", "--hostname", "0.0.0.0", "--port", "3006"]

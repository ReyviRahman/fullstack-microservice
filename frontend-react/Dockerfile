FROM node:22-alpine

WORKDIR /app

# Copy package.json dan install dependency
COPY package.json .
RUN npm install

# Copy semua file project
COPY . .

EXPOSE 5173

# Jalankan Vite dengan flag --host
CMD ["npm", "run", "dev", "--", "--host"]
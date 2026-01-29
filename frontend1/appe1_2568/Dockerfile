# แก้จาก 18 เป็น 20 หรือ 22-alpine
FROM node:22-alpine

WORKDIR /app

# ส่วนที่เหลือเหมือนเดิมเป๊ะ
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

ENV NUXT_HOST=0.0.0.0
ENV NUXT_PORT=3000
EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
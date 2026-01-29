FROM node:18-alpine

WORKDIR /app

# ติดตั้ง dependencies
COPY package*.json ./
RUN npm install

# Copy โค้ดทั้งหมด (รวมถึง app1.js และ index.js)
COPY . .

# สร้างโฟลเดอร์เก็บไฟล์อัปโหลด
RUN mkdir -p uploads

EXPOSE 7000

# รันไฟล์หลักของนาย
CMD ["node", "index.js"]
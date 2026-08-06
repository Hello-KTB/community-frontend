# 베이스 이미지 설정
FROM node:22-alpine

# 작업 디렉토리 설정
WORKDIR /app

# 패키지 설치를 위해 package.json 및 package-lock.json 복사
COPY package*.json ./

# 패키지 설치하되 production 관련만 설치
RUN npm install --production

# 애플리케이션 코드 복사
COPY . .

# 애플리케이션이 실행될 포트 설정
EXPOSE 3000

# 서버 실행
CMD ["node", "app.js"]
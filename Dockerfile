# 1. 가벼운 Node.js 환경을 가져옵니다.
FROM node:18-alpine

# 2. 컨테이너 내부의 작업 폴더를 지정합니다.
WORKDIR /app

# 3. 패키지 설정 파일을 복사하고 의존성을 설치합니다.
COPY package*.json ./
RUN npm install

# 4. 나머지 모든 코드를 복사합니다.
COPY . .

# 5. 컨테이너가 3000번 포트를 사용한다고 알립니다.
EXPOSE 3000

# 6. 서버를 실행하는 명령어입니다.
CMD ["node", "server.js"]
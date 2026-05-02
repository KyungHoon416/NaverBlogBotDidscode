# 디스코드 네이버 블로그 자동 업로드 봇 가이드

이 프로젝트는 디스코드 메시지를 통해 네이버 블로그에 글을 자동으로 올릴 수 있도록 도와줍니다.

## 1. 사전 준비 (Node.js 설치)
이 봇은 Node.js 환경에서 실행됩니다. 아직 설치하지 않으셨다면 아래 링크에서 **LTS 버전**을 설치해 주세요.
- [Node.js 다운로드](https://nodejs.org/)

## 2. 네이버 개발자 센터 설정
1. [네이버 개발자 센터](https://developers.naver.com/apps/#/register)에 접속합니다.
2. 애플리케이션 이름(예: `블로그봇`)을 입력합니다.
3. 사용 API: `네이버 로그인`(회원 정보 조회 권한) 및 `블로그`(글쓰기 권한)를 추가합니다.
4. 서비스 환경: `PC 웹`을 선택하고 아래 주소를 입력합니다.
   - 서비스 URL: `http://localhost:3000`
   - Callback URL: `http://localhost:3000/callback`
5. 발급된 **Client ID**와 **Client Secret**을 `.env` 파일에 복사합니다.

## 3. 디스코드 봇 토큰 가져오기
1. [디스코드 개발자 포털](https://discord.com/developers/applications)에서 생성한 앱을 선택합니다.
2. 왼쪽 메뉴의 **Bot** 탭으로 이동합니다.
3. **Reset Token** 또는 **Copy Token**을 눌러 토큰을 복사하여 `.env` 파일의 `DISCORD_TOKEN`에 넣습니다.
4. **Privileged Gateway Intents** 항목에서 `Message Content Intent`를 **ON**으로 켭니다. (매우 중요!)

## 4. 봇 실행 방법
1. 터미널(또는 명령 프롬프트)을 열고 프로젝트 폴더로 이동합니다.
2. 필요한 패키지를 설치합니다:
   ```bash
   npm install
   ```
3. 최초 1회 네이버 인증을 진행합니다:
   ```bash
   node auth_server.js
   ```
   - 브라우저에서 `http://localhost:3000`에 접속하여 네이버 로그인을 완료합니다.
   - 성공 메시지가 뜨면 서버를 끕니다 (Ctrl + C).
4. 이제 봇을 실행합니다:
   ```bash
   node index.js
   ```

## 5. 사용법
디스코드 채널에서 다음과 같이 입력하세요:
`!블로그 제목 | 내용`

성공하면 블로그 링크와 함께 성공 메시지가 표시됩니다.

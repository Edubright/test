# 마음 탐구 도우미 (실행 방법)

환경변수 두 개가 필요합니다.
- `AI_API_KEY`: Gemini API 키 (https://aistudio.google.com 에서 발급)
- `CHAT_PASSWORD`: 학생들이 처음 화면에서 입력할 접속 비밀번호 (직접 정하세요)

## 실행
1. Node.js(18 이상)를 설치합니다. https://nodejs.org
2. 이 폴더에서 터미널(명령 프롬프트)을 엽니다.
3. 값을 넣고 실행합니다.
   - 맥/리눅스:
     export AI_API_KEY=여기에키
     export CHAT_PASSWORD=정한비밀번호
     node server.js
   - 윈도우(명령 프롬프트):
     set AI_API_KEY=여기에키
     set CHAT_PASSWORD=정한비밀번호
     node server.js
4. 브라우저에서 http://localhost:3000 을 열고 비밀번호를 입력합니다.

## 참고
- 지식을 바꾸려면 `knowledge.md`를 메모장으로 고치고 저장하세요. 서버를 다시 켤 필요가 없습니다.
- 모델을 바꾸려면 `AI_MODEL` 환경변수를 추가하세요. (기본값: gemini-2.5-flash)
- API 키와 비밀번호는 코드 파일에 적지 말고, 남에게 알려 주지 마세요.

# CLAUDE.md — 말씀 동행

이 저장소는 사용자의 성경 앱 **말씀 동행**의 설치형(PWA) 버전과, 그것을 만드는 스크립트를 보관한다.

## 앱의 원본과 만드는 방법
- 기능의 원본은 claude.ai 아티팩트 "말씀 동행" (slug `c3745ba8-4517-42ba-b5b5-3b8d24c540c8`)의 `index.html`이다. 기능은 먼저 그 원본을 고친다.
- 앱 파일은 `site/` 폴더에 있다(`netlify.toml`이 넷리파이에 이 폴더를 올리라고 알려 준다). `build.py <아티팩트 index.html>`이 `site/index.html`을 새로 만든다:
  - `window.claude`를 기기 저장용으로 바꿔 끼운다(기록은 localStorage, 사진은 Cache Storage의 `/_blob/<id>`, 받기는 일반 다운로드).
  - 이 버전에 없는 기능은 숨긴다: 함께 읽기 방, AI 성경공부, 공유 버튼.
  - netlify.app에서 열리면 `html.netlify`를 붙여 하단 배지 자리를 비운다.
- 캐시된 파일이 바뀔 때마다 `sw.js`의 `APP` 버전(`malsseum-app-vN`)을 올린다. 그래야 설치된 폰이 새 버전을 받는다.
- 저장 방식은 "간단형: 각자 자기 폰에만 저장, 로그인 없음"(2026-12 사용자 선택). 나중에 계정 로그인(서버형)으로 바꿀 수 있다고 안내했다. 바꿀 때는 백업 파일로 옮기고, 그 전에 사진까지 담기는 백업을 만든다.

## 배포 (Claude가 직접)
- 사이트: **https://malsseum-walk.netlify.app** (넷리파이 사이트 id `c4d078a4-53de-4be6-94c0-3540dea033fd`, 2026-12-30 만듦).
- 사용자가 넷리파이 개인 열쇠를 환경의 network secret(api.netlify.com)으로 넣어 두었다. `./deploy.sh`가 넷리파이 CLI로 `site/`와 함수를 올린다(토큰 자리에 `proxy-injected`를 넣으면 프록시가 진짜 열쇠로 바꾼다).
- **휴대폰 알림(웹 푸시)**: `netlify/functions/push-sub.mjs`(`/api/push`, 알림 신청 저장 → Netlify Blobs `push` 저장소), `push-tick.mjs`(5분마다, 기록에서 찾은 시간·요일이 되면 web-push 발송, 2주 넘게 앱을 안 열면 쉼). 사용자는 시간을 직접 정하지 않기를 원함(부담) — 기록이 쌓이면 오늘 화면에서 한 번 "알려 드릴까요?"만 묻는다. VAPID 공개키는 앱 코드(`PUSHK`)에, 비밀키는 넷리파이 사이트 환경변수 `VAPID_PRIVATE`에만 있다(무료 요금제라 scopes 지정 없이 넣음). 비밀키를 채팅·커밋에 쓰지 않는다.
- `deploy.sh`는 넷리파이 CLI로 올린다(zip API로 올리면 함수가 빠진다).
- 순서: 아티팩트 고치기 → `build.py` → `sw.js` 버전 올리기 → 커밋·푸시 → `./deploy.sh` → 실제 주소를 Playwright로 열어 확인. zip을 사용자에게 보낼 필요는 없다.
- API로 새로 만든 사이트는 방문자 보호(sso_login)가 켜져 401이 났다. `PATCH /sites/{id} {"sso_login":false}`로 껐다. 새 사이트를 만들면 같은 확인을 한다.
- 같은 넷리파이 계정에 나의 시간(namun-sigan), desk-compass가 있다. 건드리지 않는다.
- `malsseum.netlify.app`, `malsseum-donghaeng.netlify.app`은 남의 사이트다.
- GitHub(이 저장소)는 코드 보관용일 뿐이다. 주소에 아이디가 보이는 GitHub Pages는 쓰지 않는다.

## 사용자와 일하는 방식
- 사용자는 Claude와 대화만으로 앱을 만드는 초보자이고, 폰으로 자주 이야기한다. 늘 쉬운 한국어로, 무엇을 어디서 누르는지 몇 단계씩 알려 주고, 단계마다 캡처를 부탁한다.
- **새 방식을 꺼내기 전에 평소 방식부터 맞춘다.** 이 앱은 처음에 claude.ai 아티팩트로, 다음엔 GitHub Pages로 진행돼 사용자가 많이 혼란스러워했다. 방식이 갈리는 결정(저장 방식, 올리는 곳, 주소)은 차이를 먼저 설명하고 고르게 한다.
- 화면을 크게 바꿀 때는 먼저 미리보기 그림을 보여 주고 "이 느낌이 맞나요?"를 묻는다.
- 고친 뒤에는 Playwright로 390×844 폰 크기에서 직접 눌러 보고, 화면을 확인한 다음에 됐다고 말한다.
- 답장 끝에는 다음에 할 일 하나, 또는 짧은 번호 선택지를 준다.
- 여러 읽기표를 동시에 체크하는 기능이 이 앱의 중심이다.

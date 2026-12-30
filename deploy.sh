#!/bin/sh
# site/ 폴더와 netlify/functions(휴대폰 알림)를 넷리파이 malsseum-walk 사이트에 올린다.
# 넷리파이 열쇠는 환경의 network secret(api.netlify.com)으로 주입되므로 토큰 자리에 아무 값이나 둔다.
# zip API로 올리면 함수가 빠지니 반드시 넷리파이 CLI로 올린다.
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm i --no-audit --no-fund >/dev/null
mkdir -p .netlify && echo '{"siteId":"c4d078a4-53de-4be6-94c0-3540dea033fd"}' > .netlify/state.json
NETLIFY_AUTH_TOKEN=proxy-injected npx -y netlify-cli@latest deploy --prod --dir site --functions netlify/functions --no-build 2>&1 | grep -E "Deploy is live|Error|Production URL"

#!/bin/sh
# site/ 폴더를 넷리파이 malsseum-walk 사이트에 올린다. (넷리파이 열쇠는 환경의 network secret으로 주입됨)
set -e
SITE=c4d078a4-53de-4be6-94c0-3540dea033fd
Z=$(mktemp -d)/deploy.zip
(cd "$(dirname "$0")/site" && zip -rq -X "$Z" . -x .nojekyll)
curl -sf -X POST -H "Authorization: Bearer proxy-injected" -H "Content-Type: application/zip" --data-binary @"$Z" "https://api.netlify.com/api/v1/sites/$SITE/deploys" | python3 -c "import sys,json;d=json.load(sys.stdin);print('deploy',d['id'],d['state'])"

#!/usr/bin/env bash
# 강의·실습 교안·번역 문서를 합쳐 lec.devopsjames.shop에 올린다.
#   deploy/hub.sh build            각 저장소를 빌드해 .hub/에 모은다
#   deploy/hub.sh push             새 릴리스로 올리고 current를 바꾼다
#   deploy/hub.sh rollback         직전 릴리스로 되돌린다
set -euo pipefail
cd "$(dirname "$0")/.."
ORCA=${ORCA:-$HOME/orca}
LABS=${LABS:-$ORCA/Lecture/CloudLabs}
HOST=${HOST:-ubuntu@152.67.199.163}
OUT=$PWD/.hub
export SITE_URL=https://lec.devopsjames.shop

build() {
  rm -rf "$OUT"; mkdir -p "$OUT/docs" "$OUT/labs"
  npm ci --no-audit --no-fund --silent
  PUBLIC_HUB=1 npm run build >/dev/null
  cp -R dist/. "$OUT/"
  for name in Backstage Kyverno OpenTelemetry; do
    id=$(echo "$name" | tr '[:upper:]' '[:lower:]')
    (cd "$ORCA/${name}DocsKo/${name}DocsKo" && { [ -d node_modules ] || npm ci --no-audit --no-fund --silent; } &&
      BASE_PATH=/docs/$id npm run build >/dev/null)
    cp -R "$ORCA/${name}DocsKo/${name}DocsKo/dist" "$OUT/docs/$id"
  done
  (cd "$LABS" && { [ -d .venv ] || { uv venv -q .venv && uv pip install -q --python .venv/bin/python -r requirements-docs.txt; }; } &&
    { printf 'INHERIT: mkdocs.yml\nsite_url: %s/labs/cloud/\n' "$SITE_URL" >.hub-mkdocs.yml; trap 'rm -f .hub-mkdocs.yml' EXIT; } &&
    .venv/bin/mkdocs build --strict -q -f .hub-mkdocs.yml -d "$OUT/labs/cloud")
  echo "빌드: $(find "$OUT" -name '*.html' | wc -l | tr -d ' ')쪽"
}

push() {
  [ -f "$OUT/index.html" ] && [ -f "$OUT/labs/cloud/index.html" ] && [ -f "$OUT/docs/opentelemetry/index.html" ] || { echo "먼저 build" >&2; exit 1; }
  release=$(date +%Y%m%d-%H%M%S)
  ssh "$HOST" "sudo -n install -d -o ubuntu -g ubuntu /var/www/lec /var/www/lec/releases && mkdir /var/www/lec/releases/$release"
  rsync -a --delete --link-dest=../../current/ "$OUT/" "$HOST:/var/www/lec/releases/$release/"
  ssh "$HOST" "cd /var/www/lec && chmod -R u=rwX,go=rX releases/$release && ln -sfn releases/$release next && mv -T next current && ls -1d releases/* | head -n -3 | xargs -r rm -rf && readlink current"
}

rollback() {
  ssh "$HOST" 'cd /var/www/lec && cur=$(basename "$(readlink current)") && prev=$(ls -1 releases | grep -B1 -x "$cur" | head -1) && [ "$prev" != "$cur" ] && ln -sfn "releases/$prev" next && mv -T next current && readlink current'
}

"${1:?build|push|rollback}"

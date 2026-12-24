"""Kyverno 문항의 근거 문장이 연결된 한국어 문서에 있는지 확인한다."""
import json
import re
import sys
from pathlib import Path

docs = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'orca/KyvernoDocsKo/KyvernoDocsKo/src/content/docs'
data = Path(__file__).parent.parent / 'src/data/kyverno-questions.json'


def plain(text):
    text = re.sub(r'</?(?:span|a|br)\b[^>]*>', '', text)
    text = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', text)
    return re.sub(r'\s+', ' ', re.sub(r'\*\*|\\', '', text))


bad = total = 0
for domain in json.loads(data.read_text()):
    for q in domain['questions']:
        total += 1
        found = [f for f in (docs / (q['source'].strip('/') + e) for e in ('.md', '.mdx', '/index.md')) if f.exists()]
        if not found or plain(q['quote']) not in plain(found[0].read_text()):
            bad += 1
            print('근거 없음', q['id'], q['source'], q['quote'])
print(f'문항 {total}개, 근거 없음 {bad}개')
sys.exit(bool(bad))

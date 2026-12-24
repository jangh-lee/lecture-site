import { hub } from './docs'

export const COURSE = hub ? '/labs/cloud/' : 'https://jangh-lee.github.io/cloud-infrastructure-lecture-example/'
export const COURSE_REPO = 'https://github.com/jangh-lee/cloud-infrastructure-lecture-example'

type Lab = [slug: string, title: string, summary: string]

export const labGroups: { title: string; labs: Lab[] }[] = [
  {
    title: '서버',
    labs: [
      ['001-api-server', 'API Server', 'Todo API로 HTTP·JSON·Postman·CRUD 흐름 익히기'],
      ['002-init-script', 'Init Script', '서버 생성 시 Ubuntu SSH 포트 재설정'],
      ['003-three-tier-web-app', '3계층 웹 앱', 'Web·Backend·DB 서버를 나눈 게시판과 ACG 설계'],
      ['004-game-server', 'Game Server', 'SuperTuxKart 서버로 UDP 포트와 공인 IP 접속 확인'],
      ['005-ai-rag-studio', 'AI RAG Studio', 'CLOVA Studio API와 RAG 문서로 AI 앱 구성'],
      ['006-linux-commands', 'Linux 명령어', '서버 점검 순서대로 익히는 기본 명령어'],
      ['007-file-server', 'FTP/FTPS 파일 서버', 'vsftpd 구성과 FileZilla 파일 전송'],
    ],
  },
  {
    title: '스토리지',
    labs: [['201-static-website', '정적 웹사이트', 'Object Storage로 정적 웹사이트 퍼블리싱']],
  },
  {
    title: 'Load Balancer·Auto Scaling',
    labs: [
      ['301-load-balancer', 'Load Balancer', '여러 웹 노드의 요청 분산 확인'],
      ['302-auto-scaling', 'Auto Scaling (1)', '301번 서버 이미지로 기본 Auto Scaling 구성'],
      ['303-auto-scaling', 'Auto Scaling (2)', '게시판 Web 확장과 데이터 유지 확인'],
    ],
  },
  {
    title: '데이터베이스',
    labs: [
      ['401-cloud-db-mysql', 'Cloud DB for MySQL', 'DB와 계정을 만들고 게시판 Backend 연결'],
      ['402-cloud-db-migration', 'DB 마이그레이션', '기존 게시판 DB 이전과 정합성 검증'],
      ['403-database-backup-recovery', 'DB Failover 측정', '복구 시간과 데이터 유실 여부 측정'],
    ],
  },
  {
    title: 'CLI·IaC',
    labs: [
      ['501-cloud-cli', 'Cloud CLI', 'Ncloud CLI로 VPC 조회와 서버 생성'],
      ['502-terraform', 'Terraform', '3계층 게시판 환경을 한 번에 생성'],
    ],
  },
  {
    title: '알림 자동화',
    labs: [
      ['601-acg-slack-alert', 'ACG 변경 알림', 'ACG 규칙 변경을 감지해 Slack으로 전송'],
      ['602-cost-slack-alert', '비용 알림', '클라우드 비용을 조회해 Slack으로 전송'],
      ['603-cost-api-web', '비용 조회 웹 도구', 'Signature V2와 Cloud Functions 프록시로 청구 비용 조회'],
    ],
  },
]

export const labUrl = (slug: string) => `${COURSE}labs/${slug}/`
export const labCount = labGroups.reduce((n, g) => n + g.labs.length, 0)

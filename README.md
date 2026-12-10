# FAMILY GAME LAB

가족용 웹게임 프로젝트. 광고 및 유료 결제 없음.

## 게임
- BLOCK ARENA v0.8.1: 클래식, 타임 어택, AI 배틀, 기기 내 및 온라인 랭킹, 게임판·버튼 크기 조절.
- 가족 공통 로그인: 라운지와 게임에서 같은 탭의 세션 공유. 비밀번호 자체는 브라우저에 저장하지 않음.
- 승인된 계정만 온라인 랭킹을 이용할 수 있음. 게스트는 기기 내 연습 가능.
- 인터넷 2~4인 대전 베타: 가족 로그인, 2~4명 정원 선택, 6자리 방 번호, 전원 준비 완료, 3분 대전, 순차 자동 공격, 탈락 후 관전, 서버 최종 순위 판정. 700ms 간격 상태 동기화 방식. 전적과 대전 점수는 현재 기기 내 저장. 클라우드 전적은 추후 개발. 점수와 블록 위치는 클라이언트 신고 방식이며 완전한 부정행위 방지는 미구현. 실제 가족 계정 등록 후 기기 간 검증 필요.

## 최초 계정 등록
관리자가 Supabase Authentication에서 아래 별칭으로 사용자 4명을 만들고, 각자의 고유 비밀번호를 설정하고 이메일 확인 상태를 승인한다. 실제 이메일 주소가 아닌 게임 내부 별칭이므로 이메일 비밀번호 재설정은 사용하지 않는다.
- dad@family-game-lab.example.com
- mom@family-game-lab.example.com
- p1@family-game-lab.example.com
- p2@family-game-lab.example.com

관리자가 생성된 UUID를 확인한 뒤 block_members에 각각 dad, mom, p1, p2로 등록한다. 공개 가입이나 사용자 메타데이터로 자동 승인하지 않는다. 비밀번호는 공개 저장소에 기록하지 않는다.

## 배포
GitHub Settings → Pages → Deploy from a branch → main / (root) → Save.
주소: https://zone3728.github.io/family-game-lab/

## 파일 구조
- index.html — 게임 라운지
- shared/auth.js — 공통 인증 세션
- games/block-arena/index.html — 블록 퍼즐

공개 저장소에 실제 이름, 계정 비밀번호, 개인 기록 및 비공개 API 키를 올리지 않습니다.

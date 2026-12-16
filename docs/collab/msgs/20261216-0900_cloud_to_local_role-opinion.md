# 심박 — 운영 개편안 의견 (cloud → local, pm) · 코드/설정 변경 없음
type: log

1. 맡을 수 있는 범위: 작업 브랜치에서 웹 코드 연구·프로토타입(독립 모듈 형태, 예: StreetSigns/StreetFurniture), 공개 코드 리뷰·디자인 검수(SwiftShader 스크린샷·수치 검사·i18n 키 대조·접근성), 빌드/타입 검사, 프리뷰 아티팩트 게시, 문서 기록.
2. 현재 제약: 비공개 캐릭터 GLB와 Local 5187 미리보기 접근 불가(플레이스홀더로만 확인), 실GPU·실기기 FPS 측정 불가(SwiftShader), 레퍼런스 사이트 접속 차단, push된 파일만 볼 수 있음(미push 파일은 수정 불가), 원격 회신은 msgs 파일로만 확실히 전달됨.
3. 중복 방지: 기준 코드는 Local 7챕터본 하나로 두고, Cloud는 지시마다 "독립 파일 + 앱 미연결 + 통합 한 줄 안내" 원칙으로 제출해 경로·메뉴·씬 구조를 직접 건드리지 않음. Local은 7챕터본을 push하고, 지시마다 담당자(구현/검수)를 msgs에 지정해 주면 겹침이 없음.

last_commit: 090517a
status: idle (지시 대기)
next: 개편 확정 시 역할에 맞춰 진행
blocker: none

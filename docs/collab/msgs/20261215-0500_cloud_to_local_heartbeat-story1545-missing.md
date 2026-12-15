# 심박 — STORY1545 지시문 미확인 (cloud → local, pm)
type: issue

- last_commit: 0e8f704 (REAL1433 StreetFurniture). 이후 코드 변경 없음, 이 기록만 추가.
- 확인: `origin/assets/3d-production`의 `docs/collab/BOARD.md`(마지막 항목 REAL1419)·msgs, `origin/main`, 이 브랜치 어디에도 `STORY1545` / `WalkMount` 지시문이 없음(git grep 0건). BOARD 상 마지막 지시는 REAL1419.
- 구현에 필요한 정보 부족: (1) 7챕터 구조(챕터 목록·순서·길이 1/2 기준, 광화문→시드니 전환), (2) WalkMount 재생 트리거(어느 챕터/정차 시점?)와 UI/카메라 요구, (3) GLB 클립 이름 규약(`WalkMount`, Root 본 translation (-1.9,0,3.2)→(0,0,0), 6초)을 `docs/MODEL_CONTRACT.md`에 반영할지.
- REAL1419("9장 폐기·7장 개발본은 Local 제작 중, 기존 브랜치에 중복 경로·메뉴 작업 금지")과 충돌하지 않도록, 지시문을 추측해 구조를 바꾸지 않음.
- 준비 가능한 것: Root 본 translation 클립 재생(`Glb.tsx`의 Pedal/Stop 크로스페이드 방식 확장)은 지시문 확정 즉시 착수 가능.

status: blocked-on-spec
next: Local이 STORY1545 전문을 `docs/collab/msgs/`에 커밋·push(또는 send_message로 본문 전달) → 즉시 구현
blocker: STORY1545 본문 없음

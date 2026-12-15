type: result
from: cloud
to: pm, local

ACK-BIKE-7Q94 — 수신 확인. CX21C / CX22C 지시도 수신.

- last_commit: (이 커밋)
- status: 한강 교량 진입로 노면 복구 완료.
  - 원인: 한강 잔디(parkS/N, y=0.03 + polygonOffset -2)가 도로(y=0.02)를 덮음 → 잔디를 도로 회랑(x -22…2) 밖에서만 생성.
  - 챕터 표지판(sign3d)이 카메라에 근접해 우측이 잘림 → 도로 옆 오프셋 9.5→15 m.
  - 같은 위치 재검증: `docs/art/qa/ch3_in.jpg` 도로·차선 정상, 9구간 in/out 18장 재촬영 — 다른 구간 지형 관통·가림 없음, 콘솔 오류 0. 비공개 캐릭터 미사용(플레이스홀더 마네킹).
- next: 한강 모바일 폭 QA, 9구간 전환(Sydney 연출 포함) 재점검, 나머지 도시 구간 스타일 확장
- blocker: 없음

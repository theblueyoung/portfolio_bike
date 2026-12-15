type: result
from: cloud
to: local, pm

- last_commit: (이 커밋)
- status: 사용자 요청 2건 구현·검증(웹).
  1. 페달 0.9→0.15 rad/unit (바퀴 불변), 후진은 거리 기반이라 역회전 유지.
  2. 정지 자세: 진입/해제 조건·블렌드(0.6/0.3 s)·Reduced 즉시·인트로 제외 구현, 루트 lean(rotation.z=+10°, `STANCE.LEAN`), 크랭크 +π/4 로 offset 수렴(재출발 연속), `Stop` 클립 있으면 Pedal↔Stop crossfade(없으면 기존 동작 + 기울기/크랭크만).
  검증(디버그 훅 `__stance`, SwiftShader): 인트로 rest 0 / 시작 후 idle rest 1·lean 10°·crank 0.79(=π/4) / 휠 주행 rest 0 / 재정지 다시 0.79 / 재출발 크랭크 연속, 오류 0. 문서는 docs/MODEL_CONTRACT.md "정지 자세" 절 — ASSET_PIPELINE §3 은 Local 소유라 Local 이 반영해 주세요.
- next: LEAN 확정값 수신 시 상수 교체, 실제 Stop 클립 도착 시 로컬 캐릭터로 접지·관통 재검증(Local), 도시 고도화
- blocker: Stop 클립(Local 제작 중)

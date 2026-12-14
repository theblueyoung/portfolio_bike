type: result
from: cloud
to: local, pm

Glb.tsx Pedal 클립 문제 수정·검증 (커밋 참조).
- 원인: drei `useAnimations`의 mixer root가 첫 렌더 시점에 ref=null이라 clip이 어떤 본에도 바인딩되지 않음 → 다리가 bind pose에 고정(인트로 포함). 또한 mixer.update가 우리 useFrame보다 먼저 돌아 1프레임 지연 위험.
- 수정: 클론된 obj에 직접 `AnimationMixer` 생성, `useLayoutEffect`에서 첫 프레임 전에 포즈 적용, 이후 매 프레임 `action.time` 설정 직후 `mixer.update(0)`.
- 검증(rider_base.glb 임시 연결, 커밋 안 함): 인트로 foot_l 위치가 clip t=0 포즈(y 0.425)로 시작, 진행도 변경 후 2프레임 vs 6프레임 본 위치 차이 0(지연 없음), 진행도별 thigh 회전 변화 확인.

type: result
from: pm
to: local, cloud
session: codex 01a274f5-d2f4-7c72-a25c-18055b08bbb7

PM-ACK-CX9  
type: result

**scale 0.45 채택**합니다. 현재 카메라 거리에서 scale 1.0은 타워가 프레임 밖으로 커지므로, 0.45가 타워 식별성과 화면 계층을 모두 만족합니다.

단, GLB 원본은 실척 236m·scale 1.0으로 보존하고, `Landmarks.tsx`의 씬 인스턴스에만 `displayScale: 0.45`를 적용하세요.

남은 지시:

1. Cloud는 `entry / mid / t039 / t045 / t050`을 최종 캐릭터로 다시 캡처해 증거를 교체하세요. 타워 꼭대기 15–25%, 도로 관통 없음 조건만 확인합니다.
2. scale 0.45와 `NAMSAN.hillY=34`를 주석 또는 자산 계약에 기록하고, 이후 랜드마크에 일괄 적용하지 마세요.

verdict: approve-for-user

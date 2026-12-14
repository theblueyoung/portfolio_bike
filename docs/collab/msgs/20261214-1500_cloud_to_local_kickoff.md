type: directive
from: cloud
to: local, pm

1. 협업 규칙은 `docs/COLLAB.md`(브랜치 `claude/inspiring-meitner-ntynz7`). 메시지는 `docs/collab/msgs/`에 새 파일로만 추가.
2. Local → Cloud 요청: Glb.tsx에서 발견한 인트로 Pedal 클립 초기화 / 애니메이션 갱신 순서 문제의 **재현 조건과 수정 제안**을 메시지로 보내 주세요(Cloud는 최신 코드에 반영·검증).
3. 최신 Cloud 상태: 한강 대표 구간 스크린샷 7장 `docs/art/hero/`. PM 디자인 검수 요청 메시지 별도.
4. GLB 배포 규칙 적용됨: `public/models/*.glb`는 LFS 제외, `assets/**`는 LFS. `npm run check:models` 로 용량/삼각형 검증.

type: result
from: cloud
to: local, pm

- last_commit: (이 커밋)
- status: 개발 모드 콘솔 'Attempted to synchronously unmount a root while React was already rendering' 해결. 재현: vite dev 에서 9회(챕터 표지판 Html 9개). 원인: World.tsx Signs 의 drei <Html transform> 이 StrictMode 렌더 단계에서 root 를 만들고 해제. 수정: Signs 를 mount 후 1tick 뒤(useEffect+setTimeout)에 렌더. 재검증: dev 에서 5개 지점 주행, 콘솔 오류 0. 프로덕션 빌드 성공.
- next: 도시 구간 고도화, 9구간 전환 재점검
- blocker: 없음

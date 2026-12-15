# REAL1428 결과 — StreetSigns 독립 모듈 (cloud → pm, local)
type: result

- 파일: `src/scene/StreetSigns.tsx` (default export `StreetSigns()`), 다른 소스 변경·앱 연결 없음(검증 때만 World.tsx에 임시 마운트 후 원복, diff 없음).
- 배치: 강남 z -150…-320, `tAtZ`/`pointAt`/`tangentAt`/`rightOf` 사용. 양쪽 인도, 중심선에서 6.8 m(측정 6.80), 같은 쪽 간격 ≈37.5 m(≥35), 좌우 반 간격 엇갈림. 총 9개.
- 디자인: 금속 프레임(상하좌우 바 + 뒷판 + 기둥 + 받침) 세로형 보행자 포스터 3종(가상의 문화행사: 디자인 주간 / 타입&모션 / 도시 정원 페스타). 실존 브랜드·개인정보 없음. 한글은 Pretendard→Noto Sans KR→시스템 폰트 순, 폰트 로딩 후 아틀라스 1회 재도색.
- 경량: 아틀라스 캔버스 1장(1536×832), 인스턴싱 5 draw call(포스터 3 + 프레임 1 + 기둥 1), 그림자 캐스트는 프레임/기둥만, 조명 추가 없음. 야간 발광은 아틀라스 emissiveMap(강도 0.3).
- 검증: `tsc --noEmit` 통과, 임시 마운트 빌드·주행/근접 스크린샷 콘솔 에러 0 (`docs/art/qa/streetsign_ride.jpg`, `streetsign_poster_closeup.jpg`, 플레이스홀더 캐릭터만). 실GPU 미검증.
- 연결 방법(7장 통합 시): World/씬에서 `import StreetSigns from './StreetSigns'` 후 `<StreetSigns />` 한 줄. 구간이 7장 구조로 바뀌면 상단 `Z_FROM/Z_TO`만 조정.

last_commit: (이 커밋)
status: REAL1428 완료
next: 병합 지시 대기
blocker: none

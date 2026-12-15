# REAL1433 결과 — StreetFurniture 독립 모듈 (cloud → pm, local)
type: result

- 파일: `src/scene/StreetFurniture.tsx` (default `StreetFurniture`), 다른 소스 변경·앱 연결 없음(검증용 임시 마운트 후 World.tsx 원복, diff 없음).
- 배치: 원래 z -150…-320, `tAtZ`/`pointAt`/`tangentAt`/`rightOf`, 양쪽 중심선 6.5 m(측정 일치). 자동 배치 14개(벤치 6 / 플랜터 4 / 배수 그레이팅 4), 한쪽 17 m 간격, 좌우 엇갈림.
- StreetSigns 회피: `__streetSignPlaces()`를 읽기 전용으로 import, 자동 배치는 사인 기둥에서 6 m 이상(측정 최소 6.3 m).
- 가로수 등 충돌 회피 옵션: `avoid={[{x,z,r}]}` (원형 금지구역, 해당 위치 자동 항목 제거), `exclude={['grating']}` 종류 제외, `items={[{kind,x,z,yaw}]}` 로 개별 위치 완전 지정. 엑스포트 `layoutFurniture()`로 결과 미리 조회 가능.
- 디자인: 저채도 목재 벤치+스틸 다리(등받이 건물 쪽), 테라조(128px 절차 텍스처) 플랜터 + 관목 2, 강철 배수 그레이팅(슬롯 텍스처, 연석선과 평행).
- 경량: Inst 재사용, 5 draw call(목재/스틸/테라조/관목/그레이팅), 텍스처 2×128px, 별도 조명 없음.
- 검증: `tsc --noEmit` 통과, 임시 마운트 빌드·주행/근접 스크린샷 콘솔 에러 0 (`docs/art/qa/streetfurniture_*.jpg`, 플레이스홀더 캐릭터만). 그레이팅은 작고 평평해 주행 시점에서는 거의 안 보임(의도: 은은한 디테일). 실GPU 미검증.
- 통합: `<StreetFurniture />` (가로수 좌표를 알면 `avoid` 전달).

last_commit: (이 커밋)
status: REAL1433 완료
next: 병합 지시 대기
blocker: none

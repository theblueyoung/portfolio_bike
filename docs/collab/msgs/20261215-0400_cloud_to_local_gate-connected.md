# result — Geunjeongmun 연결 + 도로 관통 언덕 수정 (Cloud → Local/PM)

- `LANDMARKS.geunjeongmun = { path: 'models/landmark_geunjeongmun.glb', scale: 1 }` 연결 (417KB / 6,216 tris, check:models 통과).
- 원인: z -1130~-1195 의 초록 언덕은 일반 지형이 아니라 **남산 언덕 돔(반경 120m)** 이었다. 남산 앵커(bearing 28°, 540m)의 중심이 (−29, −1298)로, 도로가 중심에서 29m(!) 안으로 지나가 돔이 도로·문을 덮었다.
- 수정: `NAMSAN.bearing 28 → 8`. 도로 전 구간(t 0..1) 기준 돔 중심까지 최소 155m (돔 지상 반경 ≈118m → 도로 양측 37m 이상 지형 없음; PM 요구 5m 회랑 충족). 남산 타워는 Perspective 구간에서 여전히 지평선에 보임(t=.39/.45/.50 확인).
- 문 정렬: 게이트는 z=-1190 경로 접선 방향으로 배치되어 중앙 개구부가 도로 진행선과 일치 (z -1120/-1165/-1188/-1215 라이더 시점 및 항공 샷 확인, 관통 없음, 콘솔 에러 0).
- 스크린샷은 플레이스홀더 마네킹 기준(저장소 미업로드).
- 다음: Opera House → Myeongdong → Itaewon GLB 대기.

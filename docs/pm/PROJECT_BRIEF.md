# PROJECT_BRIEF

2026-12-14, ChatGPT '포트폴리오 기획' 대화의 PM 인계 답변(확인 코드 PM-ACK-LC74)을 Local Claude가 옮겨 적음.

## 기획
- `portfolio_bike` — 인생 여정과 디자인 역량을 보여주는 인터랙티브 3D UX/UI 포트폴리오. 레퍼런스: https://sebastien-lempens.com/ (복제 금지).
- 경로: 분당 이매동 → 강남 → 한강 → 이태원 → 남산 → 명동 → 경복궁 → 시드니 → 포트폴리오.
- 스크롤 기반 자전거 이동, 실제 3D 공간, 영화적 연출, 세련된 Stylized 3D.
- 영어 기본 + 한국어. 언어 변경 시 주행 위치 유지, localStorage.
- 최종 콘텐츠: About Me, Design Philosophy, Selected Works, Skills, Contact.

## 기술 규격
- MPFB2 리그, GLB 교체 구조, `Pedal` 1초 루프.
- 캐릭터 10,000 tris · 1.5MB, 자전거 5,000 tris · 0.5MB, 전체 모델 25MB 이내 목표.
- `public/models/*.glb` 일반 Git, `.blend`·`assets/glb/**` LFS.
- 모바일 품질 등급, Reduced Motion, 반응형, 다국어, 모델 프리로딩.

## 일정 / 미결
- 마감 12/18(금). 12/16 전체 구현 완료를 목표로, 끝나면 바로 다음 작업.
- Local: 얼굴·헤어, 경량화, 의상·가방 관통, 최종 렌더 검수.
- Cloud: 한강 디자인 검수, 전체 도시, 서울→시드니 전환, HUD·타이포·내비.
- 공통: 최신 코드 통합, 실제 GPU·모바일 성능, 콘텐츠 확정, 최종 QA.
- 미확정: Selected Works 목록과 상세 콘텐츠.

# portfolio_bike

3D 자전거 여정 인터랙티브 포트폴리오 (제작 기간: 2026-12-14 ~ 12-18).

> 상세 기획은 `docs/DESIGN.md`, 진행 상황은 `docs/PROGRESS.md`, 작업 목록은 `docs/TODO.md`, 협업 규칙은 `CLAUDE.md` 참고.

## 시작하기
```bash
npm install
npm run dev      # 개발 서버 (필요할 때만)
npm run build    # 타입체크 + 빌드 → dist/
```
스택: React, Vite, TypeScript, Three.js, React Three Fiber, drei, GSAP, i18next, zustand.

## 폴더 구조
- `assets/source/` Blender 원본 (LFS)
- `assets/glb/` export 원본 GLB (LFS)
- `public/models/` 웹용 최적화 GLB (LFS)
- `scripts/` 변환·자동화 스크립트
- `docs/` 진행·할일·디자인 문서

## 멀티 머신 작업
작업 전 `git pull`, 후 `git push`. Git LFS 설치 필요: `git lfs install`.

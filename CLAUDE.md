# CLAUDE.md — portfolio_bike

3D 자전거 여정 인터랙티브 포트폴리오. 후방 추적 카메라로 자전거를 따라가며 도시(이매동 → 강남 → 한강 → …)를 지나고, 구간마다 포트폴리오 콘텐츠를 보여준다.

## 일정 (5일 집중 개발, 최종 마감 2026-12-18 금)
| 요일 | 날짜 | 목표 |
|---|---|---|
| 월 | 12/14 | 개발 환경 구축, 핵심 3D 인터랙션 (후방 추적 카메라) |
| 화 | 12/15 | 캐릭터·그래픽 스타일, 이매동·강남·한강 |
| 수 | 12/16 | 나머지 도시, 전체 여정 완성 |
| 목 | 12/17 | 포트폴리오 콘텐츠, UI 완성 |
| 금 | 12/18 | 최종 수정, 최적화, 테스트, 배포 |

기존 7일 계획은 폐기. 진행 상황은 `docs/PROGRESS.md`에 매일 갱신.

## 원칙
- 기존 3D 에셋·자동화 스크립트를 최대한 재활용, 불필요한 개발 최소화.
- **반드시 유지**: 레퍼런스의 핵심 시각 경험 + 후방 추적 카메라 인터랙션.
- 마감에 영향 줄 기술 문제/지연은 **즉시 보고하고 대안 제시**.
- 불필요한 개발 서버/프로세스는 띄우지 않는다. 필요할 때만 실행하고 끝나면 종료.
- 응답/보고는 한국어.

## 작업 환경 (멀티 머신)
- 맥북 / 학원 Windows / 클라우드 Claude Code를 병행. **GitHub가 단일 기준(source of truth).**
- 작업 시작 전 `git pull`, 끝나면 commit + push. 클라우드는 `claude/*` 브랜치에서 작업, 확정분만 `main`에 병합.
- 줄바꿈은 LF 고정(`.gitattributes`). Windows에서도 `git config core.autocrlf false` 권장.
- 시작 시 읽을 문서: `docs/PROGRESS.md` → `docs/TODO.md` → `docs/DESIGN.md`.

## 에셋 관리
- 대용량 바이너리(.blend, .glb, .hdr, .ktx2 등)는 **Git LFS** (`.gitattributes`).
- `assets/source/` : Blender 원본(.blend). 웹에 배포 안 됨.
- `assets/glb/` : 원본 export GLB. `public/models/` : 웹용 최적화 GLB(Draco/meshopt, 텍스처 압축).
- 변환/최적화 스크립트는 `scripts/`. 웹용 GLB는 가능하면 스크립트로 재생성 가능하게.
- LFS 무료 한도(저장/대역폭 1GB)에 유의: 원본이 크면 Drive 등 외부 보관 + 경로만 문서화.

## 문서
README.md(소개/실행), docs/PROGRESS.md(일정·진행), docs/TODO.md(작업 목록), docs/DESIGN.md(기획·디자인).

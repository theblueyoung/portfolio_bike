# DESIGN

상세 기획 수신 후 작성.

## 반드시 유지할 요소
- 레퍼런스의 핵심 시각적 경험
- 후방 추적 카메라 인터랙션

## 섹션 (작성 예정)
- 컨셉 / 레퍼런스
- 여정 구간: 이매동 → 강남 → 한강 → …
- 그래픽 스타일 / 캐릭터
- 포트폴리오 콘텐츠 구조 / UI
- 에셋 목록 및 최적화 기준 (GLB 용량 목표 등)

## 다국어 (i18n) 설계
영어 기본 + 한국어 완벽 지원. 최종 마감 2026-12-18(금) 유지.

1. 인트로 화면 우측 상단에 **EN / KR** 전환 버튼.
2. 기본 선택은 영어(EN).
3. 여정 시작 이후에도 언어 전환 버튼 사용 가능(상시 노출 UI).
4. `react-i18next` (+ `i18next`) 사용.
5. 외부 자동 번역 API 금지. 번역은 직접 작성한 정적 리소스만 사용.
6. 모든 콘텐츠는 언어별로 분리 관리: `src/locales/en/*.json`, `src/locales/ko/*.json` (네임스페이스: intro, ui, chapters, story, about, philosophy, works, skills, contact, system). 컴포넌트에 하드코딩 문자열 금지.
7. 언어 변경 시 새로고침 없음 (`i18n.changeLanguage`만 호출).
8. 언어 변경 시 자전거 위치·카메라 위치·스크롤 진행률 유지 → 3D/진행 상태는 i18n과 분리된 store(예: zustand)에 두고, 언어 변경이 씬을 리마운트하지 않게 한다.
9. 선택 언어를 LocalStorage(`lang`)에 저장·복원. 키가 없으면 `en`.
10. 영문/국문 글자 길이 차이를 고려한 반응형 UI (고정 폭 금지, 줄바꿈·`word-break: keep-all` 등).
11. 언어별 타이포그래피: 영문 전용 웹폰트 + 한글 전용 웹폰트(예: Pretendard 등), `:lang()`/`html[lang]`로 폰트·자간·행간 분기.
12. 3D 공간 텍스트도 다국어 전환 지원 (텍스트 메시/Html 오버레이가 `t()` 구독, 한글 글리프 포함 폰트 필요).

번역 대상: 인트로, 메뉴/버튼, 스크롤 안내, 장소별 챕터 제목, 스토리텔링 문구, About Me, Design Philosophy, Selected Works, 프로젝트 상세 설명, Skills, Contact, 로딩 화면, 오류 메시지.

개발 규칙: 초기 스캐폴딩 단계부터 i18n 구조를 적용한다. 새 문자열은 en/ko를 **동시에** 추가한다.

### 구조 (초안)
```
src/i18n/index.ts        # i18next 초기화, LocalStorage 연동, fallback: en
src/locales/en/*.json
src/locales/ko/*.json
src/store/journey.ts     # 자전거 위치·카메라·스크롤 진행률 (언어와 독립)
```
- 언어 전환 UI: 인트로 우상단 EN/KR, 여정 중에는 고정 헤더/HUD에 유지.
- 3D 텍스트: 번역 키로 참조, 언어 변경 시 텍스트만 갱신(씬 유지).

## 확정 기획 요약
CLAUDE.md의 '프로젝트 개요'와 동일. 챕터 9개(Roots→My Work), 후방 추적 카메라 최우선.

## 카메라 설계 (구현됨)
- 경로: `CatmullRomCurve3` 위를 arc-length 파라미터 t(0..1)로 이동. 카메라 = 위치 − 접선×dist + 위×height, 지수 감쇠 추적, 시선은 자전거 앞쪽 위(캐릭터가 중앙보다 아래).
- 챕터별 dist/height/fov, 하늘·지면·안개 색을 경계에서 부드럽게 블렌딩(`scene/env.ts`).
- 이동 속도에 따라 FOV/거리 미세 변화, Reduced Motion에서는 비활성.

## 포트폴리오 콘텐츠 모델 (Selected Works)
`src/data/projects.ts`: id, order, published, category, tags, cover, video?, gallery[], links{live,figma,github}, content{en,ko}{title,summary,body}. 현재는 임시 데이터 4개(1개 비공개).

## Character V1 (확정, 12/14)
성인 여성 캐릭터. 짧은 브라운 헤어, 투명 프레임 안경, 차콜 그레이 니트 + 흰색 이너, 연청 데님 반바지, 핑크 양말, 베이지 신발, 검은색 크로스백. (지나치게 여성스럽지 않게, 사용자 개성 반영 — 상세 모델링은 Local/Blender.)
- 웹 임시 캐릭터는 위 팔레트로 블록인한 프리미티브(최종 모델 아님). 최종 GLB는 `docs/MODEL_CONTRACT.md` 규격(클립 `Pedal`, 노드명, 예산 캐릭터 10k/자전거 5k 삼각형).
- 개인 얼굴 레퍼런스·미승인 모델은 저장소에 올리지 않는다.

## 인트로 연출 (구현됨, `src/config/intro.ts`)
- 시작 화면: 캐릭터 **전면 45°**(안경·얼굴이 보이는 컷), 천천히 흔들림. 데스크톱은 피사체를 오른쪽 1/3로 밀어 좌측 타이틀과 겹치지 않게, 모바일(세로)은 뒤로 물러나 위로 올림.
- "Start" → GSAP으로 3.2초 동안 자전거 둘레를 오르빗하며 **후방 추적 카메라로 전환**. Reduced Motion이면 즉시 전환.
- 주행 중에는 기존 후방 추적 카메라 유지. 각도/거리/시간은 config 값만 바꾸면 됨.

## 챕터 연출 / 랜드마크 (프리미티브 블록인, 최종 스타일 미확정)
챕터별 look-at 높이(`cam.look`)로 구도 변화(강남 고층 올려다봄 등). 랜드마크는 `src/scene/Landmarks.tsx`: 01 아파트·학교 / 02 강남 타워 3동 / 03 한강 다리 아치 / 04 이태원 상점·어닝 / 05 남산+N서울타워 / 06 명동 네온 간판 / 07 광화문형 문(도로가 문 아래 통과) / 08 오페라하우스형 셸·하버브리지형 아치 / 09 플라자. 이후 챕터 GLB로 교체.

## 포트폴리오 UI (구현됨)
챕터 09에서 하단 내비(소개·디자인 철학·대표 작업·스킬·연락처). 섹션은 해시(`#about`, `#philosophy`, `#skills`, `#contact`, `#works`)로 열림, 내용은 `src/locales/{en,ko}/content.json`(임시 문구).

## 품질 등급 (`src/config/quality.ts`)
터치/소형 화면/저사양(deviceMemory·코어 ≤ 4) → `low`: DPR 1, 그림자맵 512, AA 끔, 안개 거리 단축. `?q=low|high`로 강제.

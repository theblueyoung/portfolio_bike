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

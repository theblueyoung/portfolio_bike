# 레퍼런스 분석 (sebastien-lempens.com / pixila.net 케이스)

분석일 2026-12-14. **분석 범위의 한계**: 정적 HTML, 케이스 스터디 텍스트, JS 번들 문자열, 네트워크 요청 목록만 확인함. 헤드리스(소프트웨어 렌더링) 환경에서 사이트가 로딩 화면(000%)에서 진행되지 않아 **실제 3D 장면의 카메라 시점·그래픽·장면 전환은 직접 보지 못함.** 시각 요소는 사용자가 제공하는 스크린샷/녹화로 보완 필요.

## 확인된 사실
- (Pixila 케이스) "장면은 Blender에서 모델링하고 **카메라도 Blender에서 애니메이션**한 뒤 **브라우저 스크롤과 동기화**." UI는 **React Three Fiber**. 성능 최적화에 상당한 비중.
- 번들: three, zustand 사용 / **AnimationMixer + KeyframeTrack** 사용 → 베이크된 애니메이션을 스크롤 진행도로 재생(scrub). GSAP·Lenis·drei·post-processing 흔적은 번들 문자열에서 발견되지 않음.
- `/vendors/momentum.min.js` = **Impetus** 계열(관성 물리 라이브러리) → 스크롤/드래그 입력을 **관성(momentum)** 으로 변환해 진행도를 구동.
- 에셋: 메인 `gltf/model.glb` + 지역별 `country-*.glb` (장면을 GLB 단위로 분할 로드), 전환용 텍스처(JPG), 효과음(wind, whoosh, transition 등 mp3), 로딩 화면은 2D 일러스트(스쿠터+도시 실루엣)와 진행률 카운터.
- 폰트: Zen Dots(Google Fonts) + Radikal(자체). 안내문구 "Turn your sound on / Switch to desktop" → **데스크톱 중심**, 사운드 사용.
- 어워드: Awwwards SOTD 등 (성능·연출 평가가 높음).

## 우리 프로젝트에 적용할 점
1. **입력 → 관성 속도 → 진행도** 구조(적용 완료, `src/scene/Rig.tsx`): 스크롤 속도에 비례해 이동 속도가 변하고, 멈추면 감속 정지.
2. **카메라 경로를 데이터로 분리**: 현재는 CatmullRom 곡선. 최종 단계에서 Blender에서 카메라 경로/컷을 export(GLB 애니메이션 또는 JSON 키프레임)해 같은 진행도 `t`로 scrub 가능하도록 확장 여지를 둠(`path.ts` 교체 지점).
3. **장면을 챕터별 GLB로 분할 로드**(성능·메모리). 현재 프리미티브 → 이후 챕터 GLB로 교체.
4. 로딩 화면은 브랜드 일러스트 + 진행률 카운터 (우리 캐릭터 확정 후 제작).
5. 사운드는 선택 사항(레퍼런스는 사용). 우리 범위에서는 보류 — 필요 시 결정 요청.

## 미확인 (사용자 자료 필요)
- 실제 카메라 높이/거리/FOV, 장면 전환 연출, 조명·그림자 스타일, 타이포 배치, 장면 전환 효과.

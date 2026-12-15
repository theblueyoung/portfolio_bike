# 3D 에셋 제작 기준 (제안, 2026-12-14)

> Cloud의 `docs/MODEL_CONTRACT.md`(claude 브랜치)와 다른 점, 합의 요청은 `CLOUD_HANDOFF.md`를 먼저 읽는다.

에셋 작업 브랜치: `assets/3d-production`. 아래 수치와 배치 방식은 **Cloud 세션·사용자 합의 전의 제안**이며, 실기기 측정 전이다.
캐릭터 외형과 그래픽 스타일은 **미확정**이다. 지나치게 여성스럽거나 유아적인 캐릭터는 만들지 않는다.
(웹의 임시 캐릭터는 중성 마네킹이며 최종 디자인이 아니다.)

## 1. 폴더와 담당

| 경로 | 내용 | 담당(제안) |
|---|---|---|
| `assets/source/*.blend` | Blender 원본, 텍스처는 pack, 압축 저장 | 에셋 세션 |
| `assets/glb/*.glb` | 최적화 전 export | 에셋 세션 |
| `public/models/*.glb` | 웹에서 로드하는 최종본 | 에셋 세션이 파일만 추가 |
| `scripts/blender/` | export·검증 스크립트 | 에셋 세션 |
| `src/**`, `package.json` | 로더, 디코더, 씬 코드 | Cloud 세션 |

`_test/` 하위 파일은 파이프라인 검증용이며 웹에서 쓰지 않는다.

파일 이름(소문자 snake_case): `rider.glb`, `bike.glb`, `city_common.glb`, `ch01_roots.glb` … `ch09_mywork.glb`
(챕터 id는 `src/data/chapters.ts`와 동일).

## 2. 좌표·스케일 (현재 웹 코드 기준)

- 1 unit = 1 m. export한 GLB는 Y-up, **진행 방향 -Z**, 오른쪽 +X, 지면 y = 0.
- Blender에서는 Z-up, **코를 +Y로** 향하게 모델링한다(일반적인 -Y 정면 습관과 반대).
- 모든 오브젝트는 scale 1로 적용(Apply Scale)한다.
- 자전거 원점: 두 바퀴 축 중간의 지면.
- 바퀴 반지름 0.36, 바퀴 축 z = -0.62(앞) / +0.62(뒤). 크랭크 (0, 0.34, 0.1), 크랭크 반지름 0.17.
- 안장 부근 골반 (±0.1, 0.92, 0.28), 어깨 (±0.17, 1.34, -0.08), 핸들 그립 (±0.24, 1.0, -0.5).
- 라이더 원점은 자전거 원점과 같다(같은 그룹에 그대로 얹으면 맞도록).

## 3. 이름과 애니메이션

ASCII만 사용. 웹 코드가 이름으로 찾으므로 합의 후 바꾸지 않는다.

- 자전거 노드: `Bike_Root` > `Frame`, `Handlebar`, `Wheel_F`, `Wheel_R`, `Crank` > `Pedal_L`, `Pedal_R`
- 회전 노드의 원점은 회전축. 바퀴·크랭크·페달은 X축 회전. **바퀴 회전은 굽지 않는다**(웹이 이동 거리로 계산).
- 라이더 armature: `Rider_Rig`
- 클립(NLA 트랙 이름 = 클립 이름), 30 fps:

| 클립 | 길이 | 용도 |
|---|---|---|
| `Pedal` | 1.0 s = 크랭크 1회전, 루프 | 필수 |
| `Idle` | 루프 | 정지 상태 |
| `LookAround` | 선택 | 챕터 연출 |

`Stop` (2026-12-15 추가): 자세 1개짜리 클립. 왼발은 바닥, 오른발은 크랭크 +π/4 페달 위, 양손은 핸들. 자전거 좌표 기준으로 만들며 웹이 자전거+캐릭터 루트를 왼쪽으로 LEAN = 10° 기울이면 왼발바닥이 지면에 닿는다. 전환 조건·블렌드는 `docs/MODEL_CONTRACT.md` "정지 자세".

`Pedal` 0프레임: 왼발 페달이 뒤, 오른발이 앞(수평). 왼발은 뒤 → 위 → 앞 순서로 돈다.
웹은 자동 재생하지 않고 크랭크 각도로 시간을 지정한다(역방향·정지 지원):
`action.time = THREE.MathUtils.euclideanModulo(-crankAngle / (2 * Math.PI), 1) * clip.duration`

## 4. 최적화 예산

> 캐릭터는 ≤ 10,000 삼각형, ≤ 1.5 MB 재검토안이 있다(`CHARACTER_PLAN.md`, 승인 전).

대상: MacBook M3 8GB(통합 메모리), 학원 PC VRAM 3GB.

| 항목 | 삼각형 | 텍스처 | 웹 GLB 용량 | 기타 |
|---|---|---|---|---|
| 캐릭터 | ≤ 8,000 | 1024 1장 | ≤ 1 MB | 본 ≤ 50, 정점당 4 웨이트, 재질 1–2 |
| 자전거 | ≤ 5,000 | 없음 또는 512 | ≤ 0.5 MB | 재질 ≤ 2 |
| 도시 모듈 1개 | 300–2,000 | 공용 512–1024 팔레트 아틀라스 | 챕터당 ≤ 3 MB | 인스턴싱 전제 |
| 랜드마크 1개 | ≤ 10,000 | 위 아틀라스 공용 | 챕터 용량에 포함 | 챕터당 1–2개 |

화면 전체: 삼각형 ≤ 200k(상한 300k), draw call ≤ 100(그림자 패스 포함 확인), 텍스처 GPU 메모리 ≤ 128 MB,
첫 로딩 ≤ 5 MB, 전체 모델 ≤ 25 MB, 목표 60 fps(학원 PC 최소 30 fps).

- 2048 텍스처는 쓰지 않는다. PNG/WebP는 다운로드만 줄이고 GPU 메모리는 그대로다(1024² ≈ 5.3 MB, 밉맵 포함).
- 단색·정점 색·팔레트 아틀라스를 우선한다. 노멀맵은 캐릭터에도 필요가 확인될 때만.
- 투명 재질은 피한다.

### 도시 모듈 규칙
- 원점은 바닥 중심, 정면은 glTF +X(도로 왼쪽에 놓으면 도로를 향함. 오른쪽은 웹에서 180° 회전).
- 건물 폭 5–10 m. 도로 8 m, 인도 2.4 m이므로 인도 바깥선은 중심선에서 6.4 m이고, 건물은 그 바깥에 둔다.
- 반복물(건물·나무·가로등)은 파일 안에서 모듈당 메시 1개, 재질 1개.

## 5. 작업 순서

```bash
# .blend -> GLB
/Applications/Blender.app/Contents/MacOS/Blender -b assets/source/NAME.blend --python-exit-code 1 --python scripts/blender/export_glb.py -- assets/glb/NAME.glb

# 파이프라인 왕복 테스트 (프록시 생성 -> export -> glTF 좌표 검사 -> 재가져오기 비교)
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 --python scripts/blender/test_roundtrip.py
```

학원 Windows에서는 Blender 5.2.5의 `blender.exe` 경로로 바꿔 실행한다.

`assets/glb` → `public/models` 최적화(meshopt 압축 등)는 아직 스크립트가 없다. 첫 실제 에셋이 나오면 정한다.

## 6. Git LFS

`.blend`, `.glb`, `.ktx2` 등은 `.gitattributes`로 이미 LFS 추적된다. 확인: `git lfs ls-files`.
`.png`/`.jpg`는 추적하지 않으므로 텍스처는 `.blend`/`.glb` 안에 pack한다.

**배포 주의:** `public/models`가 LFS이므로 배포 환경이 LFS를 받아야 한다.
GitHub Pages의 브랜치 직접 배포는 포인터 텍스트를 그대로 서빙한다. Actions 배포라면 `actions/checkout`에 `lfs: true`,
Vercel이라면 프로젝트 설정의 Git LFS를 켜야 한다. 저장소가 공개이므로 올린 원본은 누구나 받을 수 있다.
LFS 저장·대역폭 한도도 확인한다.

## 7. Cloud 세션과 합의할 것

1. 1절의 담당 구분, 특히 `public/models`에 에셋 세션이 파일을 추가해도 되는지.
2. 다리·팔: 지금의 코드 계산(IK식)을 유지할지, 스킨 메시 + `Pedal` 클립 스크럽으로 바꿀지(제안: 후자).
3. 압축: meshopt(drei `useGLTF` 기본 지원) 제안. Draco는 디코더 로딩이 추가로 필요. KTX2는 텍스처가 커질 때만.
4. 건물 배치: 단위 박스 스케일링(`World.tsx`)에서 실제 크기 모듈 인스턴싱(scale ≈ 1)으로 바꿀지.
5. 챕터별 지연 로딩 단위를 챕터당 GLB 1개로 할지.
6. 배포 대상(6절의 LFS 설정).
7. 병합: `assets/3d-production`(또는 `public/models`만)을 언제 누가 `main`에 병합할지.
8. Cloud 환경의 LFS: 이 브랜치에서 `git lfs version`, `git lfs pull` 후 `assets/glb/_test/proxy.glb`가 48,280 bytes인지 확인.
   약 130 bytes라면 포인터만 받은 것이고, `useGLTF`는 404가 아니라 파싱 오류를 낸다.

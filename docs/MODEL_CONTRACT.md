# GLB 모델 계약 (Local/Blender → Web)

`src/config/models.ts`에 경로를 지정하면 임시 모델이 교체됨. 코드 수정 불필요.

## 공통
- 단위: 1 = 1m (자전거 전체 길이 약 1.8). 바퀴 반지름은 `WHEEL_RADIUS`(기본 0.36)와 일치시키거나 config 값 수정.
- 좌표: glTF 기준 Y-up, **앞 방향 = -Z**, 원점 = 자전거 중심 바로 아래 지면.
- 예산(사용자 승인 12/14): **캐릭터 ≤ 10,000 삼각형, 자전거 ≤ 5,000 삼각형**(합계 15k), 캐릭터 GLB ≤ 1.5 MB, 자전거 ≤ 0.5 MB, 텍스처 ≤ 1024px, meshopt 압축.
- 골반 높이 1.02 m는 후보값(승인). 상세 합의: `docs/CLOUD_REPLY.md`.
- 파일 위치: `public/models/` (Git LFS). 원본 .blend는 `assets/source/`.

## 자전거 GLB (`MODELS.bike`)
회전 노드 이름 (회전 중심 = 노드 원점, 축 = 로컬 X):
- `Wheel_F`, `Wheel_R` 앞/뒤 바퀴 (이동 거리에 연동, 역방향 시 반대로 회전)
- `Crank` 크랭크(페달 축), 선택: `Pedal_L`, `Pedal_R` (수평 유지용 역회전)
노드가 없으면 해당 회전만 생략됨.

## 캐릭터 GLB (`MODELS.character`)
- 자전거 위에 앉은 자세 기준으로 배치(좌표는 위 자전거와 같은 원점).
- 클립 이름 **`Pedal`** (없을 때만 첫 클립)을 페달 각도로 스크럽. 1.0 s = 크랭크 1회전, 루프, 시작/끝 포즈 동일. **클립 정방향 = 전진.** 웹: `time = euclideanModulo(-crankAngle/2π, 1) × duration`.
- 스킨 메시는 SkeletonUtils.clone으로 복제(본 재바인딩).
- 클립이 없으면 정적 포즈.

## 확인 방법
로드 실패 시 콘솔에 경고 후 자동으로 임시 모델로 대체됨.

## Landmark GLB (2026-12-15)
`public/models/landmark_<name>.glb`, ≤3 MB, ≤20k tris (`npm run check:models`). 슬롯은 `src/config/models.ts` `LANDMARKS`(null=절차적 placeholder 유지): `namsan_tower`, `geunjeongmun`, `opera_house`, `myeongdong_cathedral`, `itaewon_shop`. 원점=랜드마크 바닥 중심, 앞=-Z, 1유닛=1m, 카메라/조명 없음. 미승인 모델은 커밋 금지. 배치(z/off)와 `scale`은 Cloud가 조정.

### Namsan 배치 (PM 승인 2026-12-15)
GLB 원본은 236m 실척 유지, **씬 scale 0.45**(타워 약 106m)와 `NAMSAN.hillY = 34`(언덕 꼭대기 슬롯 원점) 사용. 배치: Perspective 진입 지점 기준 좌 28°, 540m. **다른 랜드마크에 일괄 적용 금지**(랜드마크별 개별 결정).

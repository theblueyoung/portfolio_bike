# Cloud 세션 전달: 에셋 변경 사항과 합의 요청 (2026-12-14)

브랜치 `assets/3d-production`. `src/`, `public/`, `package.json`은 바꾸지 않았고 `main`에 병합하지 않았다.
비교 기준은 `claude/inspiring-meitner-ntynz7`의 `655e0cf`.

## 변경 사항
- `scripts/blender/`: GLB export, 왕복 테스트, 기본 라이더 생성.
- `assets/glb/_test/rider_base.glb`: 기술 테스트용 인체(316 KB, 7,900 삼각형, 본 23, 클립 `Pedal` 1.0 s). 최종 캐릭터 아님.
- `docs/ASSET_PIPELINE.md`, `docs/CHARACTER_PLAN.md`: 규격, 측정값, 예산.

## 합의 요청 (1–3번은 캐릭터를 연결하기 전에 필요)
코드를 읽고 판단한 것이며 실행해서 확인하지는 않았다.

1. **클립 재생 방향.** `Glb.tsx`는 `time = frac(crankAngle / 2π)`인데 전진하면 `crankAngle`이 감소하므로 클립이 거꾸로 돌고,
   `Crank` 노드와 발이 반대로 움직인다. 테스트 GLB는 "클립 정방향 = 전진"이다.
   근거: 에셋의 `f`프레임 페달 위치는 `PlaceholderCharacter` 식에 `a = -2π·f/30`을 넣은 것과 같다. 즉 `t = -crankAngle / 2π`.
   제안: `const turns = -crankAngle() / (Math.PI * 2)`. 코드를 두려면 에셋 쪽에서 클립을 뒤집을 수 있으니 하나를 정해 달라.
2. **스킨 메시 복제.** `scene.clone(true)`는 `SkinnedMesh`가 원본 본을 계속 참조한다.
   제안: `three/examples/jsm/utils/SkeletonUtils.js`의 `clone`.
3. **클립 찾기.** `names[0]` 대신 이름 `Pedal`로 찾고, 없을 때만 첫 클립을 쓴다. `Idle` 등이 추가되면 첫 클립이 바뀔 수 있다.
4. **골반 높이 1.02 (현재 0.92).** 무릎이 48–111° → 63–139°. 안장 윗면 0.925, 핸들 (±0.24, 1.0, -0.5), 페달 원은 그대로.
   `PlaceholderCharacter`의 `HIP`/`SHOULDER`도 맞출지(어깨 y 약 1.32, z 약 -0.04). 안장 폭을 16 → 8 cm로 좁히면 허벅지 겹침이 줄어든다(없어지지는 않음).
5. **예산.** `MODEL_CONTRACT`의 합계 15k에 맞춰 자전거 ≤ 5k, 캐릭터 ≤ 10k를 제안한다.
6. **압축.** meshopt(drei `useGLTF` 기본 지원) 제안. export 쪽 적용은 최종 에셋에서 한다.
7. **배포와 LFS.** `public/models`는 LFS다. 배포 환경에서 LFS를 받는지 확인해 달라(`ASSET_PIPELINE.md` 6절).
8. **LFS 수신 확인.** `git lfs pull` 후 `assets/glb/_test/rider_base.glb`가 약 316 KB인지.
9. **얼굴 컷.** 후방 카메라에서는 얼굴이 안 보인다. 인트로나 챕터에 얼굴이 보이는 컷을 넣을지.
10. **병합.** `public/models`에 최종 GLB를 누가 언제 올리고 `main`에 병합할지.

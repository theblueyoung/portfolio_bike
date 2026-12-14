# 캐릭터 제작 검토 (2026-12-14)

상태: 검토만 함. 설치·제작 전. 기준 예산은 `ASSET_PIPELINE.md` 4절.

## 방향 (결정됨)
중성적인 스트리트 스타일, 미니멀한 디자이너 스타일, 자유로운 여행자 분위기, 본인의 얼굴·헤어 반영,
Stylized 3D. 지나치게 여성스럽거나 유아적인 표현 제외.

## 개인 사진·얼굴 자료 (필수 규칙)
- 사진과 기존 얼굴 이미지는 **저장소 폴더 밖**에 둔다. 커밋하지 않는다.
- `.blend`에 레퍼런스 이미지를 남기지 않는다(pack·Image Empty 모두). 레퍼런스를 얹은 작업 파일은 저장소 밖에 두고,
  커밋하는 `.blend`는 이미지를 지운 사본으로 저장한다.
- `/private/`와 HEIC의 `.gitignore` 규칙은 실수 대비용일 뿐이다. `.blend` 안의 이미지는 막지 못한다.
- `.blend` 커밋 전에 아래로 확인한다. `Render Result`, `Viewer Node` 외의 이미지가 있으면 커밋하지 않는다.
  `Blender -b FILE.blend --python-expr "import bpy;print([(i.name,i.filepath,bool(i.packed_file)) for i in bpy.data.images])"`
- 사진 투영 텍스처 대신 직접 칠한 stylized 텍스처를 쓴다.
- 저장소가 공개이므로 **완성된 캐릭터(닮은 얼굴)를 커밋·배포하면 누구나 받을 수 있다.** 첫 커밋 전에 승인받는다.
- 외부 AI 3D 생성 서비스에는 사진을 올리지 않는다(별도 승인 없이는).

## 도구

| 도구 | 버전·호환 | 라이선스·비용 | 판단 |
|---|---|---|---|
| Blender 5.2.5 LTS | 설치됨 | GPL, 무료 | 사용 |
| MPFB2 (MakeHuman) | 2.0.18(2026-10-10). 최소 4.2, 5.2용 헤어 에디터 수정 포함. **이 맥에서는 미설치·미검증** | 코드 GPL, 코어 에셋 CC0. 서드파티 에셋 팩은 팩마다 확인 | 몸·리그 베이스로 추천 |
| KeenTools FaceBuilder | 유료 구독 | 유료 | 제외 |
| Hunyuan3D-2 | - | 라이선스가 EU·영국·**대한민국**을 사용 지역에서 제외 | 사용 불가 |

출처: [MPFB 2.0.18 릴리스](https://static.makehumancommunity.org/mpfb/releases/release_2018.html),
[MPFB 저장소](https://github.com/makehumancommunity/mpfb2),
[라이선스](https://static.makehumancommunity.org/about/license.html),
[Hunyuan3D-2 LICENSE](https://github.com/Tencent-Hunyuan/Hunyuan3D-2/blob/main/LICENSE)

라이선스 페이지는 export한 캐릭터를 직접 언급하지 않고 "에셋과 그 파생물은 자유롭게 사용"이라고만 한다.

## 추천 방식
1. MPFB2로 몸 비율과 `game_engine` 리그(53본) 생성.
2. 얼굴: MPFB 얼굴 슬라이더로 골격을 맞추고, 정면·측면 사진을 보며 Blender에서 sculpt.
3. stylized 단순화 후 8,000 삼각형 이하로 리토폴로지(얼굴에 우선 배분). 옷에 가려진 몸은 삭제.
4. 헤어: 실제 스타일을 덩어리형 저폴리 메시로 직접 모델링(MPFB 헤어는 geometry nodes라 GLB로 그대로 나가지 않는다).
5. 옷: 절제된 색의 재킷, 발목이 좁아지는 팬츠(체인 간섭 방지), 스니커즈, 작은 백팩.
6. 리깅 후 페달링 클립 제작, `export_glb.py`로 export.

닮은 정도는 stylized 기준이다. 사진 수준의 유사도는 이 방식으로 보장할 수 없다.

**카메라가 뒤에서 따라가므로** 주행 중에는 얼굴이 거의 안 보인다. 뒷머리 실루엣, 재킷 뒷면, 가방이 인상을 결정한다.
얼굴은 인트로·챕터 연출 컷에서 보여줘야 하며 그 컷이 있는지 Cloud와 정해야 한다.

## GLB export 주의
- shape key(MPFB 타깃)는 export 전에 베이크한다. `export_glb.py`는 Apply Modifiers를 켜므로 shape key가 GLB에 남지 않는다(표정 morph를 쓰려면 설정 변경 필요).
- 헬퍼 지오메트리와 mask modifier는 실제 삭제.
- 절차적 피부·눈 재질은 GLB로 나가지 않는다. 텍스처로 베이크하거나 단색 재질 사용.
- `game_engine` 리그 53본은 예산(≤ 50)을 넘는다. 그중 손가락이 30본이라 빼면 23본이다.

## 리깅·페달링
가능하다. Blender에서 발은 페달 원 궤적에, 손은 핸들 그립에 IK로 고정하고 1회전(30프레임)을
`Pedal` 클립으로 bake한다. 접점 좌표는 `ASSET_PIPELINE.md` 2절을 따른다.
스킨 메시 + 클립의 GLB 왕복은 프록시로 확인했다. MPFB 리그로는 아직 확인하지 않았다.
웹에서 클립을 쓰려면 Cloud 합의(7절 2번)가 필요하다.

## 필요한 자료
- 얼굴: 정면, 좌우 45°, 좌우 측면. 무표정, 고른 빛, 1.5 m 이상 떨어져 2배 줌.
- 헤어: 뒷모습, 위쪽.
- 전신 정면 1장, 키(비율용).
- 기존 3D 얼굴 이미지, 원하는 옷·색 레퍼런스.

## 일정 위험
캐릭터 목표일은 12/15이고 같은 날 도시 3곳 작업이 있다. 위 6단계 전부는 하루에 끝내기 어렵다.
대안: MPFB proxy 메시를 토폴로지로 써서 리토폴로지를 생략하고, 닮음은 얼굴 슬라이더 + 헤어·뒷모습 실루엣으로 낸다.
얼굴 sculpt는 근접 컷이 확정된 경우에만 한다.

## 승인 후 첫 단계
1. MPFB2 2.0.18 이상 설치 후 버전 확인(Extensions에 구버전만 있으면 GitHub 릴리스 zip).
2. proxy·피부·눈은 mpfb2 저장소에 없다. 별도 시스템 에셋 팩이 필요한지와 그 라이선스를 확인한다(추가 다운로드, 별도 승인).
3. 닮음 없는 기본 인체 + 리그 → GLB 왕복 테스트 → 뒷모습 실루엣 시안 2–3개.

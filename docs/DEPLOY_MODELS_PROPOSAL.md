# 제안: `public/models`를 Git LFS에서 제외 (미적용 — 승인 대기)

> **상태: 승인·적용됨 (2026-12-14).** `.gitattributes` 마지막 줄 `public/models/*.glb -filter -diff -merge -text`.

현재 `.gitattributes`는 `*.glb`를 전부 LFS로 추적한다. 아래 변경은 **적용하지 않았고**, 승인 후에만 반영한다.

## 문제
- GitHub Pages 브랜치 직접 배포는 LFS 파일 대신 포인터 텍스트(~130 B)를 서빙 → `useGLTF` 파싱 오류.
- Actions/Vercel 배포는 LFS 설정이 필요하고, 빌드마다 LFS 대역폭(무료 1 GB/월)을 소모.

## 제안 (A안, 권장)
`public/models/`의 웹용 최종 GLB만 일반 git으로 저장. `assets/glb/`, `assets/source/`(원본 .blend, 큰 GLB)는 LFS 유지.
`.gitattributes`의 `*.glb` 규칙 **아래**에 추가:
```
public/models/*.glb -filter -diff -merge -text
```
- 현재 어느 브랜치에도 `public/models`의 GLB가 없어 **기존 파일 마이그레이션 불필요**(확인: `assets/3d-production`은 `assets/glb/_test`만 있음).
- 용량 기준(캐릭터 ≤ 1.5 MB, 자전거 ≤ 0.5 MB, 전체 모델 ≤ 25 MB)이라 일반 git으로 충분. 수정할 때마다 전체 복사본이 이력에 쌓이므로 최종본만 커밋.
- 배포 환경에 LFS 설정이 필요 없어짐.
- Local 파이프라인은 그대로: `assets/glb`(LFS) → 최적화 → `public/models`(일반 git).

## 대안 (B안)
LFS 유지 + 배포 설정: Actions는 `actions/checkout`에 `lfs: true`, Vercel은 프로젝트의 Git LFS 켜기. 배포 대상이 정해져야 선택 가능.

## 주의 (공통)
- 저장소가 **공개**이므로 `public/models`에 커밋한 모델은 누구나 받을 수 있다. 최종 캐릭터(본인 이미지 반영)는 **사용자 승인 후에만** 커밋.
- 개인 얼굴 레퍼런스·미승인 모델은 커밋하지 않는다(`.gitignore`에 `/private/`, `/reference*/`, `*.heic`, `public/models/_tmp*` 추가함).

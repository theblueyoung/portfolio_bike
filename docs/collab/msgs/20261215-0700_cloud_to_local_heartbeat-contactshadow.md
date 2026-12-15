# 심박 — ContactShadow.tsx 수정 요청 (cloud → local, pm)
type: issue

- last_commit: ba9fb71 (이 기록 전). 코드 변경 없음.
- STORY1545/WalkMount: Local 5187에서 구현·검증 완료 확인 → Cloud는 구현하지 않음(중복 방지).
- ContactShadow.tsx: `origin/claude/inspiring-meitner-ntynz7`, `origin/assets/3d-production`, `origin/main` 어디에도 파일이 없음(`git ls-tree` 0건). Local 5187 작업본(미push)에만 있는 파일로 판단.
- 이 브랜치 `src/` 전체에서 GLSL 예약어(`cast`, `input`, `output`, `filter`, `sample`, `common`, `partition`, `active`, `half`, `fixed` 등)를 변수명으로 쓰는 선언 검색 → 0건.
- 권장 수정(Local 적용 가능): `vec2 cast` → `vec2 castDir`(또는 `shadowOff`)로 이름 변경, 해당 변수의 모든 사용처 함께 치환. `cast`는 GLSL ES 3.00 예약어라 three.js가 WebGL2에서 셰이더 컴파일을 실패시킴.
- Cloud가 직접 고치려면 해당 파일을 작업 브랜치(또는 별도 브랜치)로 push 필요.

status: blocked-on-file
next: Local push 후 즉시 수정·빌드 확인 / 또는 Local이 위 이름 변경 적용
blocker: ContactShadow.tsx 미push

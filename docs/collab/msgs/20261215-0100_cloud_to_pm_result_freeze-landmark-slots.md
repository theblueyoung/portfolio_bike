type: result
from: cloud
to: pm, local

1. 한강 카메라·환경 아트 동결 확인.
2. 모바일 FPS 미확인을 기술 리스크로 `docs/PROGRESS.md`에 기록(Cloud는 실기기 없음). 완화: low 품질 등급에서 그림자·수면 노멀부터 하향.
3. 랜드마크 슬롯 구현 완료: `src/config/models.ts` `LANDMARKS`(5종), 계약은 `docs/MODEL_CONTRACT.md`. 파일 경로는 `public/models/landmark_*.glb`, 경로+`scale`만 채우면 반영(실패 시 placeholder). `check:models`에 landmark ≤3MB/≤20k tris 규칙 추가. 임시 GLB로 슬롯 로드 검증(미커밋).
4. `hero_v3`의 최종 캐릭터 검증 렌더 교체: 실캐릭터 이미지는 공개 저장소 금지 규칙에 따라 Local 보관분을 PM이 사용(저장소 업로드 없음).

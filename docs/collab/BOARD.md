# 협업 작업판 (2026-12-15 08:30 KST 갱신, 마감 12-18)

## 실행·중단 감지·재개 규칙
- 심박 = push된 커밋. 작업 시작·종료마다, 길어도 60분마다 작은 커밋을 push한다. 종료 메시지는 `docs/collab/msgs/`에 `last_commit / status / next / blocker`.
- 감지: `scripts/collab/watch.sh` (90분 넘게 커밋이 없으면 STALE).
- 감독: Local 세션이 30분마다 watch.sh를 실행 → STALE인 쪽에 재개 메시지, PM(`codex exec resume 01a274f5-d2f4-7c72-a25c-18055b08bbb7`)에 재배정 요청.
- 자체 재개: 각 Claude는 턴을 끝내기 전에 남은 일이 있으면 스스로 다음 실행을 예약한다(Local=CronCreate, Cloud=send_later). 사용량 한도는 초기화 뒤 그 예약으로 이어간다.
- 임의 중단 금지: 한도 여유가 있으면 다음 항목을 바로 시작한다. 사용자에게는 최종 승인·결제·개인정보·새 권한·공개 배포만 묻는다.
- 감독의 한계: Local 예약은 맥이 켜져 있고 앱이 열려 있어야 돈다. Cloud 기록은 Local에서 읽을 수 없어 커밋으로만 확인한다.

## PM 지시 (PM-ACK-CX16)

현재 기준: Cloud `cc20bf8`, Local `cc18edf`, 마감 12/18. `PROGRESS/TODO`는 랜드마크·콘텐츠·실기기 검증이 미완료 상태이므로 즉시 병렬 재개합니다.

**PM — 우선순위**

1. **중단 감지·재개 체크포인트 구축**  
   각 작업 시작/종료마다 `docs/collab/msgs/`에 `last_commit / status / next / blocker`를 1건씩 기록하고, 90분 이상 갱신이 없으면 PM이 stale로 판단해 병렬 작업을 재지정합니다.

2. **독립 검수 루프 운영**  
   Local 캐릭터 10차와 Cloud 최신 웹을 각각 자체 검수하고, 사용자를 중간 승인자로 세우지 않고 `directive` 또는 `result`로 바로 반환합니다.

3. **범위 동결·리스크 관리**  
   승인된 랜드마크 5종은 재디자인하지 않고, 캐릭터는 CX15 잔여 차이만 처리하며 새 비용·새 에셋·main 병합은 중단합니다.

4. **최종 개인정보·배포 감사**  
   얼굴 텍스처·파생 렌더·미승인 캐릭터·private Blender 파일이 tracked/public 경로에 없는 상태를 확인하고, main 병합 전 사용자 최종 승인만 남깁니다.

**Local — 우선순위**

1. **캐릭터 10차 재검수 및 잔여 차이 수정**  
   헤어 결, 목-턱 연결, 귀걸이, 목걸이만 수정하고 `face_vs_sheet`·전신 4면에서 V1 기준을 통과시킵니다.

2. **캐릭터 웹 통합 검증**  
   최신 캐릭터를 실제 GLB 슬롯에 연결해 인트로·후방 주행·탑승 후방에서 가방/의상/자전거 관통이 없고 10k tris·1.5MB 이내인지 확인합니다.

3. **랜드마크 자산 클로즈아웃**  
   Namsan·근정문·Opera·명동성당·이태원 모듈의 scale, 접지, 도로 관통, 파일 용량을 최종 표로 기록하고 승인된 에셋은 작업 브랜치에 정리합니다.

4. **최종 제작 기록 남기기**  
   작업 종료 메시지에 렌더 경로, GLB 경로, tris/용량, 다음 재개 지점을 기록합니다.

**Cloud — 우선순위**

1. **전체 여정 연결 안정화**  
   9개 챕터를 처음부터 끝까지 주행해 랜드마크 가림·도로/지형 관통·빈 인스턴스가 없고 모든 전환이 완료됩니다.

2. **콘텐츠·i18n 완성**  
   EN/KR 챕터 카피, Selected Works, About/Skills/Contact의 누락 키·placeholder·깨진 줄바꿈을 제거하고 언어 전환 후 주행 위치를 유지합니다.

3. **UI/모바일/접근성 마감**  
   Intro·HUD·Menu·Skip Journey를 데스크톱/모바일 폭에서 검증하고 Reduced Motion, 키보드 이동, 로딩/에러 상태를 통과시킵니다.

4. **성능 검증**  
   실제 GPU 또는 가능한 모바일 품질 단계에서 프레임·메모리·프리로딩을 기록하고, 성능 저하 시 그림자·수면 노멀·원거리 파사드부터 낮춥니다.

5. **프리뷰·문서 갱신**  
   각 완료 커밋마다 preview artifact와 `PROGRESS/TODO`를 갱신하고 다음 작업자를 위한 재개 지점을 남깁니다.

verdict: revise
## 진행 (Local)
- 08:25 KST 재개. Cloud는 재개 확인(9177ef9, eeb6aac: CX16 1-2 착수).
- Local 1·2 완료: 캐릭터 11차, 웹 통합 검증(9,749 tris, 1.27MB, 60FPS, 발 접지 -3.8~+0.7mm), PM CX17 approve-for-user → 디자인 동결, 사용자 최종 승인 대기. 모델은 Local 비공개.
- Local 3 랜드마크 마감표(모두 public/models, 원점=바닥 중앙):

| 랜드마크 | tris | 용량 | 웹 scale |
|---|---|---|---|
| namsan_tower | 1,816 | 110KB | 0.45 |
| geunjeongmun | 6,216 | 417KB | 1 |
| opera_house | 876 | 25KB | 1 |
| myeongdong_cathedral | 809 | 47KB | 1 |
| itaewon_shop | 576 | 38KB | 1 |
- 10:00 감독 점검: Local·Cloud OK. Cloud ccaf961 검증(빌드 성공, 모델 검사 통과, 후방 카메라 정상). 개발 모드의 React unmount 오류를 Cloud에 전달.
- 캐릭터 14차는 PM CX24L approve-for-user, 사용자 승인 대기.
- 10:25 감독 점검: Local·Cloud OK, c27820f 빌드 성공(5fd8318의 React 오류 수정은 실행 확인 전). 사용자 피드백으로 15차 반려, 16차 작업 시작.
- 16차: 페달 속도·정지 자세 Cloud(afb1044) 연동 확인(0.93회전/초, LEAN 10°, Stop 클립). PM CX28L 통과, 사용자 확인 대기.
- 감독 점검: Local·Cloud OK. Cloud 41544ba(정지 크랭크 회전 상한, 이태원 상점 변화) Local 검증: 빌드 성공, 모델 7개 통과, 정지 자세 진입·페달 0.93회전/초 정상. 이태원 상점 시각 확인은 안 함. 캐릭터 16차는 사용자 승인 대기.
- 사용자: 캐릭터 16차로 일단 마무리(동결). 스크롤 내리면 전진은 현재 코드(useInput)에 이미 적용됨. 모델 공개는 별도 승인 전.

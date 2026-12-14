# COURTSIDE CHAOS v11
- 아바타 편집 화면에서 Three.js 캔버스를 미리보기 패널 안에 배치해 편집 UI에 가려지지 않도록 개선
- 선수 정면이 잘 보이도록 미리보기 카메라 위치와 시선 조정
- 유니폼 기본색과 사용자 그림을 별도 캔버스로 분리해, 색상 변경 시 기존 그림을 보존하고 새 색상 위에 표시
- 유니폼 디자인 지우기는 그림만 지우며 기본색은 유지
- 자유투 실패 확률을 방해 게이지와 동일한 퍼센트로 선형 적용: 게이지 0%면 실패 확률 0%, 50%면 50%, 100%면 100%
실행: 폴더를 열고 Live Server로 index.html 실행. Three.js CDN 및 YouTube iframe API 사용을 위해 인터넷 연결 필요.


## v12 변경 사항
- 선수 대사를 집중력 단계별 대사 풀에서 무작위로 표시하고, 반복 대사를 연속 선택하지 않도록 개선했습니다.
- 선수의 눈, 눈썹, 입 비율과 각도를 단계별로 바꾸어 놀람/당황/짜증/분노 표정을 표현합니다.
- 1인칭 플랜카드 응원 시 손가락과 엄지 형태가 보이도록 손 메시를 추가하고, 손목·팔꿈치·팔 흔들림을 함께 애니메이션합니다.
- 실제 브라우저 WebGL 렌더링과 플레이 동작은 별도 확인이 필요합니다.


v13 update: added jersey number customization (0–99). The number is drawn into the jersey texture, updates live, and resets to 23 with the avatar reset control.


v14 cinematic update: closer first-person sign and articulated arm motion; ending sequence sweeps arena, cuts to a close-up of the fan avatar holding the sign, then shows three ball-bounce free-throw routine from a side angle before the shot.

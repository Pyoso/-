# MY COURTSIDE — Premium Prototype Build

## 실행
1. 압축을 푼 뒤 `index.html`, `style.css`, `app.js`, `js/` 폴더가 같은 루트에 있는지 확인합니다.
2. 로컬 서버에서 실행합니다. ES Module과 Three.js import map을 사용하므로 `file://` 직접 실행보다 로컬 서버를 권장합니다.
3. 예: VS Code Live Server 또는 `python3 -m http.server 8000`
4. 브라우저에서 `http://localhost:8000`으로 접속합니다.

## 기존 게임에서 보존한 항목
- 기존 16단계 선수 생성 및 커스터마이징
- 포지션, 얼굴, 피부, 헤어 6종, 헤어 컬러, 체형 슬라이더
- 유니폼 색상/스타일, 등번호/등번호 색상
- 로컬 자동 저장 및 기존 저장 데이터 마이그레이션
- 선수 완료 화면, 게임 진입/편집 복귀
- 쓰담기, 볼콕, 하이파이브 및 포지션별 대화
- Three.js 다마고치 외장, A/B/C 물리 버튼

## 이번 품질 개선
- 얼굴 메시의 턱선을 부드럽게 테이퍼링하고 볼 볼륨을 보강해 구형 실루엣을 완화
- 피부/헤어/얼굴/유니폼 재질의 roughness와 clearcoat를 분리해 재질 차이를 강화
- 유니폼 텍스처에 미세한 니트 조직과 봉제선 디테일 추가
- 하이파이브 동작에 접촉 순간의 짧은 임팩트 비트 추가
- 밀키 핑크/크림/버터 옐로/민트/세이지/코코아 팔레트로 UI 정돈
- 모바일 LCD 레이아웃과 터치 타깃, 포커스 상태, 작은 화면 대응 보강
- 파일명을 실행 구조에 맞게 정리 (`app.js`, `style.css`, `js/*.js`)

## 검수 범위와 제한
- 모든 JavaScript 파일은 `node --check` 구문 검사를 통과했습니다.
- HTML의 import 경로와 로컬 프로젝트 구조를 정리했습니다.
- 이 작업 환경에서는 실제 브라우저의 WebGL 렌더링과 iOS/Android 터치 동작을 직접 실행할 수 없으므로, 기기별 시각 검수 및 실기기 상호작용 테스트까지 완료했다고 주장하지 않습니다.
- 실제 배포 전 데스크톱 Chrome/Safari와 모바일 Safari/Chrome에서 WebGL, 화면 회전, 저장/복귀, 각 터치 영역을 확인해야 합니다.


## V2 — Mobile-first refinement

- Phone portrait is the primary layout target; the device is centered with safe-area padding.
- LCD height responds to dynamic viewport height, with a compact mode for short phones.
- Customization controls and physical buttons have larger touch targets.
- Hair and color options wrap more safely on narrow screens.
- Input text uses a 16px minimum on phones to avoid iOS Safari auto-zoom.
- Pinch zoom is no longer disabled by the viewport meta tag.
- Two Three.js renderers use a lower mobile pixel-ratio cap to reduce GPU load.
- WebGL drawing is skipped while the page is hidden.

### Mobile QA checklist

Test at 320×568, 360×800, 390×844, and 430×932 in portrait, plus one short landscape viewport.
Verify start → create → complete → play → edit; all 16 customization pages; color/number inputs; tool selection; head/cheek/hand touches; and local save/restore.


## V3 — Character detail and expressive rig pass

- Replaced the jersey's hair-stubble bump source with a dedicated woven-fabric bump texture.
- Added subtle skin-volume shading to the face texture and radial iris depth with a limbal ring and lower-lid warmth.
- Modeled four separate rounded fingers and small nail details for each hand; kept the overall chibi/toy silhouette.
- Added elbow and wrist transition pads to soften visible joint intersections.
- Added shorts hem piping and simple sneaker lace/tongue details.
- High-five now opens the selected hand; pet and poke reactions add a restrained finger response.
- Facial reactions now include a very small mesh squash/stretch in addition to the existing face-texture expressions.
- Kept all six hair style IDs, saved customization fields, uniform style values, and existing interaction names unchanged.

### V3 verification
- `node --check` passed for app.js and all seven JavaScript modules.
- HTML parser passed.
- CSS parser passed.
- Local relative module paths passed.
- Automated browser launch was blocked by the execution environment, so WebGL rendering, visual appearance, and real-device touch behavior still require a browser/device QA pass.

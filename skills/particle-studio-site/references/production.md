# 입자 랜딩페이지 제작 노트

## 1. 구조와 실행

HTML과 CSS가 타이포그래피, 설명, 버튼, 문의 링크를 담당한다. 자바스크립트는 스크롤, 입력, 시간과 카메라를 관리한다. Three.js 0.180.0으로 WebGL 2 장면을 구성하고 GLSL에서 각 점의 위치와 밝기를 계산한다. esbuild 0.28.2가 셰이더를 문자열로 읽어 자바스크립트에 묶는다. 별도의 프런트엔드 프레임워크나 앱 서버가 필요 없는 정적 구조다.

`assets/site`를 원하는 위치에 복사한다. 이 문서에 나온 파일 경로는 복사한 사이트 폴더가 기준이다. Node.js 20과 npm으로 다음을 실행한다.

```sh
npm ci
npm run preview
npm start
```

- 브라우저에서 http://127.0.0.1:4173/ 을 연다. 종료할 때 터미널에서 Ctrl+C를 누른다. 서버는 public 폴더만 제공한다.
- `npm run build`는 public을 생성하고 검사한다. `npm run preview`는 여기에 Preview.html도 만든다. 이 파일은 폰트 외 모든 데모 데이터를 내장하므로 단독으로 전달할 수 있다. 글꼴은 시스템 폰트를 쓴다. 파일 크기가 큰 실제 영상은 HTTP 서버에서 확인하는 편이 좋다.
- 빌드 전 원본을 배포 폴더에 넣지 않는다. Preview.html에 들어가는 모든 장면과 영상 데이터도 전달 상대가 읽을 수 있다.

## 2. 눈에 보이는 효과를 코드에서 찾기

| 원하는 변화 | 고칠 곳 | 조절 방법 |
| --- | --- | --- |
| 첫인상과 브랜드 | page.html, 404.html, site.css, public/mark.svg | 회사명, 제목, 두 줄 소개, 문의 메일, 메타데이터와 푸터를 함께 교체한다. 모바일은 360px 폭에서 먼저 긴 이름을 본다. |
| 공간을 그리는 빛 | gallery/hall.js, gallery/trace.js | block에서 물체의 크기와 위치에 따라 start와 span을 준다. EdgesGeometry에서 모서리를 뽑아 화면 기준 폭을 가진 삼각형 띠로 만든다. |
| 따라오는 표면 | gallery/trace.js, gallery/hall.glsl | onset과 fill로 정점마다 arrival을 기록한다. 선이 먼저 지나가고 뒤따르는 면이 드러나도록 두 시각을 맞춘다. |
| 입자와 색 | sculptures.js, sculptures.glsl, main.js | works의 색은 0~1 범위 RGB다. shape는 위치 xyz와 광량 w를 돌려준다. vertex 셰이더 안에서 시간과 시드로 움직임을 계산한다. |
| 형태가 바뀌는 방식 | sculptures.glsl의 main | 두 형상의 점을 보간한다. edgeBand로 다음 형상의 바깥 부분이 먼저 모이게 하고 전환 중간에 소용돌이가 가장 크게 보이게 한다. |
| 바닥 반사 | main.js의 draw, gallery/hall.js | 반사용 카메라의 높이를 반전한다. 바닥을 숨기고 반사 텍스처를 그린 뒤 본 장면에서 바닥을 다시 켠다. |
| 안개와 빛줄기 | lens.js, gallery/atmosphere.glsl | 화면 깊이로 광선 길이를 제한한다. 64³ 노이즈와 22회 샘플로 안개를 누적한다. 안개 패스의 가로·세로는 본 화면의 1/3이다. |
| 빛 번짐과 블랙홀 | lens.js | 다섯 단계의 mip 레벨에서 밝은 부분을 합친다. 블랙홀일 때만 중심 주변의 화면 좌표를 굴절시킨다. |
| 세 가지 음파 | waves.js, waves.glsl | 투명 캔버스 한 장에서 뷰포트를 옮겨 구형 파동, 기울어진 격자, 꼬이는 음파를 그린다. 마이크 입력 없이 시간 함수로 움직인다. |
| 포트폴리오 | films.js, page.html, site.css | 동영상 요소 하나를 재사용한다. 양쪽 화살표, 좌우 스와이프와 키보드를 지원하고 가장자리는 .film-frame:after에서 어둡게 한다. |
| 공개 전 검사 | build.mjs, check-public.mjs, firebase.json | JS와 CSS, scene.bin의 무결성 값을 다시 계산한다. 파일 목록과 심볼릭 링크를 검사한다. 배포용 응답에 CSP와 프레임 차단 정책을 설정한다. |

## 3. 장면 시간표

| 경과 시간 | 화면 | 수정 위치 |
| --- | --- | --- |
| 약 0.24초부터 | 중앙 바닥과 천장, 옆 계단과 기둥의 외곽을 따라 빛이 이동한다. | gallery/trace.js의 start, span |
| 2.81~3.39초 | 짧은 빛의 막이 나타나고 구조물의 면이 차례로 채워진다. | main.js의 U.flash, gallery/veil.js |
| 4.55초 | 선 렌더링을 끈다. | main.js의 strokes.visible |
| 5.05~7.04초 | 흩어진 입자가 첫 형상으로 모인다. | U.startup |
| 17초 | 첫 자동 전환을 시작한다. 이후 12초마다 반복한다. | firstChange, dwell |
| 전환당 1.95초 | 이전 형상을 풀고 다음 형상으로 다시 모은다. | U.k, phaseA, phaseB |

빛이 너무 빨리 지나가면 해당 구조물의 span을 키운다. 선이 끝나기도 전에 면이 생기면 onset도 늦춘다. 선의 끝 시각이 4.55초를 넘는다면 strokes.visible도 함께 늘린다. 입자 전환 주기를 바꾸려면 dwell을 조절한다. 한 번의 전환이 느려지길 원하면 dt/1.95에서 분모를 키운다.

## 4. 자신만의 조형물

고래 → DNA → 뇌 → 꽃 → **매듭** → 고리 행성 → 무한대 → 블랙홀 → 불사조 → 나무 순서다. 원래 선박 모델을 읽던 다섯 번째 자리는 공유용 매듭으로 바꿨다. 0부터 시작하는 ID에서 블랙홀은 7, 불사조는 8, 나무는 9다.

1. Blender 등에서 고정 메시를 GLB 2.0으로 내보낸다. 외부 링크, 재질 텍스처, 압축 확장, 리깅, 애니메이션과 인스턴스는 제거한다. Y축을 위로 둔다.
2. package.json 옆에 model.glb를 두고 sculptures.js의 Knot을 바꾼다. 공개할 수 있는 메시만 사용한다. 빌드된 점의 위치로 형태를 추정할 수 있다.
3. `npm run preview` 후 오른쪽 화살표로 05까지 이동한다. 폭·높이·깊이 중 가장 긴 축이 3.38이 되도록 빌드에서 자동 정렬한다. 모델 방향과 흔들림은 surfaceModel을 수정한다.
4. 빌드는 MeshSurfaceSampler로 148,000개 표면점을 고정 시드로 뽑는다. 점 하나당 좌표 3개를 16비트 정수로 저장해 scene.bin은 888,000바이트다. 원본 GLB는 public에 복사하지 않는다.

## 5. 포트폴리오 교체

예제는 동봉한 3d-effect-vfx에서 제작한 Tide, Eclipse, Lotus의 5초 무음 영상이다. 샘플은 960×540, 30fps, H.264다. 운영 사이트에서는 FFmpeg로 1080p 무음 MP4와 JPG 포스터를 준비했다.

새 작업을 work-a로 넣는 예시다. 원본은 public 바깥에 둔다. FFmpeg가 필요하다. 두 명령은 같은 이름의 결과물이 있으면 덮어쓰지 않는다.

```sh
ffmpeg -n -i input.mp4 -map 0:v:0 -an -map_metadata -1 -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1" -c:v libx264 -crf 19 -pix_fmt yuv420p -movflags +faststart public/films/work-a-silent.mp4
ffmpeg -n -ss 1 -i public/films/work-a-silent.mp4 -frames:v 1 -q:v 2 -update 1 public/films/work-a.jpg
```

page.html에서 data-file, data-duration, aria-label을 바꾼다. 첫 작품의 제목, 재생 버튼, 포스터와 시간도 맞춘다. check-public.mjs의 films 배열을 같은 목록으로 바꾼다. 교체한 이전 샘플은 public 밖에 보관한다. 브라우저의 음소거 옵션과 영상 자체의 오디오 트랙 제거를 함께 사용한다.

## 6. 가벼운 화면과 공개 전 검사

- 폭 761px 미만 또는 세로 화면은 69,560개 점만 그린다. 전체 버퍼와 다운로드 크기는 유지한다. 화면 픽셀 상한은 모바일 120만, 데스크톱 240만이다. 반사의 가로·세로는 본 화면의 48%다. 느린 기기에서는 이 값부터 낮춘다.
- 화면에서 벗어나거나 비활성 탭이면 렌더를 건너뛴다. 모션 줄이기에서는 정지 상태로 시작한다. WebGL 2가 없으면 공유본은 그라데이션과 텍스트를 보여준다.
- 360px와 넓은 화면에서 메뉴, 문의, 일시정지, 10→1 순환, 드래그, 작품 전환을 확인한다. 동영상 재생 중 넘기면 이어서 재생하고 화면 밖으로 나가면 멈춰야 한다.
- 운영 페이지의 원본 회사 정보, 영상, Firebase 프로젝트 연결, DNS 설정은 제외했다. 빌드 결과는 도메인 루트에 배포하는 구조다. 경로 접두사가 필요한 환경에서는 절대 경로부터 조정한다.
- 선택적으로 Firebase Hosting을 쓴다면 복사한 폴더에서 `npm run build`와 `node check-public.mjs --deploy`가 통과한 뒤, 본인 계정의 대상 프로젝트를 확인하고 `firebase deploy --only hosting --project YOUR_PROJECT_ID`를 실행한다. 이 명령은 해당 프로젝트의 기본 Hosting 사이트를 갱신한다. 예제 이름과 메일이 남으면 배포 검사가 중단된다.
- 이식 시 Three.js 라이선스 파일과 번들 고지를 유지한다. HTTPS, 보안 헤더, 영상 구간 응답(206), 404는 배포 주소에서 별도 검증한다. 도메인을 연결할 때는 기존 메일 레코드를 보존한다.

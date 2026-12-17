# 독립 시안과 게임 엔진 적용

## 동봉 키트 실행

설치된 이 스킬의 루트에서 `assets/studio`를 새 작업 폴더로 복사한 뒤 수정한다. 아래 명령은 복사한 studio 폴더 안에서 실행하는 예시다. 출력 폴더를 재사용하면 같은 이름의 파일이 갱신되므로 승인본과 다른 경로를 쓴다.

```sh
bash render.sh out/web web all
bash render.sh out/check proof tide
bash render.sh out/angle single lotus 2.83 2
bash render.sh out/final movie all
```

- 첫 인수는 출력 폴더다. 두 번째는 출력 방식, 세 번째는 `tide`, `eclipse`, `lotus` 또는 `all`이다. 네 번째와 다섯 번째는 스틸의 초와 시점 번호로 0은 연출, 1은 측면, 2는 상단이다.
- `web`은 Node.js 내장 모듈만 사용한다. `Studio.html` 하나에 지오메트리, 셰이더, 시드 노이즈를 압축한다. WebGL 2와 gzip DecompressionStream이 있는 브라우저에서 열면 된다. 일시정지 후 효과를 바꾸면 해당 효과의 대표 시점으로 이동한다. 시점 전환은 같은 시간을 유지한다.
- `single`, `proof`, `movie`는 추가로 macOS 그래픽 세션, clang++와 OpenGL, FFmpeg가 필요하다. 기본 스틸은 1920×1080이다. `proof`는 0.42초부터 0.5초 간격의 9개 샘플을 `.build/*-sheet.png`로 만든다. `movie`는 5초 60fps 무음 MP4를 출력한다. `all`이면 15초짜리 Reel.mp4도 만든다.
- CGLChoosePixelFormat 오류는 macOS 그래픽 세션 접근 여부를 확인한다. 다른 환경에서도 web 모드는 독립적으로 동작한다. 렌더를 못 했다면 확인된 단계까지만 보고한다.

## 바꾸는 위치

| 변경 대상 | 파일과 함수 |
| --- | --- |
| 시작, 정점과 충돌, 카메라 동선 | src/common.glsl의 powerAt, pulseAt, viewFrame과 각 효과의 env |
| 쌍해일 단면, 물마루 낙하와 입자 발생 | common.glsl의 sea, tideRise, crash와 tide.frag, spark.vert |
| 일식, 상하 마법진, 대상 기둥 | eclipse.frag, floor.frag의 script, common.glsl의 beacon, pillar.vert |
| 꽃잎 42장, 수술 94개, 흩날리는 꽃잎 186장 | pack.mjs의 arrayGrid와 lotus.vert의 층 인덱스, stamen.vert, flurry.vert |
| 리본, 물보라, 빛 부스러기 | common.glsl의 path, stream.vert, spark.vert와 대응 frag |
| 수면 반사, 파문, 빛 번짐, 화면 흔들림 | floor.frag, post.frag, common.glsl의 viewFrame |
| 재생기, 해상도, 출력 길이 | demo.html, render.sh, render.cpp |

새 연출을 만들 때는 가장 가까운 패스를 복제하거나 교체하고 공간 구성과 발생 규칙을 다시 설계한다. 메시 정점은 3개의 vec4를 사용한다. pack.mjs의 패스 번호 십의 자리는 장면 번호이며 0이면 공통이다. 일의 자리는 0 불투명, 1 알파와 깊이 기록, 2 스크린 합성과 깊이 읽기, 4 최종 후처리다. 반사 패스, 본 장면, 후처리 순서와 버퍼 규약은 demo.html과 render.cpp 양쪽에서 맞춘다. 장면을 추가하면 선택 목록과 네이티브 렌더러의 장면 범위도 함께 수정한다. 길이를 바꾸면 키프레임과 UI의 duration 및 슬라이더, MP4 프레임 수를 함께 바꾼다.

## 엔진 이식과 검증

- Unity에서는 기존 URP, HDRP, Built-in 및 대상 기기 지원을 확인한다. 메시 변형과 마스크는 버텍스 및 프래그먼트 셰이더나 Shader Graph로, 입자는 프로젝트에서 지원하는 Particle System 또는 VFX Graph로 옮긴다.
- Unreal에서는 메시 재질 변형과 Niagara의 월드 공간 입자, 리본, 타임라인 또는 기존 애니메이션 이벤트를 연결할 수 있다. 변형 메시가 컬링 경계를 벗어나지 않는지 확인한다.
- 게임플레이의 판정 시점은 게임 로직에 둔다. 이펙트의 로컬 시간은 해당 이벤트를 따라가게 한다. 풀에 반환할 때 잔상, 타깃 참조, 재질 파라미터, 카메라 제어를 초기화한다.
- GPU 비용은 투명 면적과 겹침, 반사 재렌더, 화면 후처리 해상도부터 확인한다. 느린 기기에서는 반사 해상도와 안개 면적을 먼저 줄이고 실루엣 및 판정 표시를 보존한다. 오프라인 영상의 출력 fps와 게임 실행 성능은 따로 검증한다.

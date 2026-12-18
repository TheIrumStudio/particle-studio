# Particle Studio

[AI에게 작업 맡기기](#ai에게-작업-맡기기) · [스킬과 플러그인](https://github.com/TheIrumStudio/creative-plugins) · [작품과 요청 예시](https://theirumstudio.github.io/creative-plugins/) · [MCP Registry](https://registry.modelcontextprotocol.io/?q=irum-creative-mcp)

**3D 모델 하나를 14만 8천 개의 입자로 바꿔 보세요.** 고래에서 꽃으로, 다시 빛의 고리로 이어지는 장면을 브라우저에서 직접 돌려볼 수 있습니다.

[갤러리 열기](https://theirumstudio.github.io/particle-studio/) · [이펙트 플레이어](https://theirumstudio.github.io/particle-studio/effects.html) · [English](README.md) · [비영리 이용 조건](LICENSE)

[![입자 고래가 꽃과 빛의 고리로 바뀌는 장면](docs/media/morph.gif)](https://theirumstudio.github.io/particle-studio/?scene=1)

## 보고 싶은 장면부터 열기

사진을 누르면 해당 장면으로 들어갑니다. 드래그로 돌리고, 일시정지로 형태를 살펴보세요. 원형 화살표를 누르면 빛이 방을 그리는 순간부터 다시 볼 수 있습니다.

<table>
<tr>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=1"><img src="docs/media/01.jpg" alt="고래"><br><sub>01 · 고래</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=2"><img src="docs/media/02.jpg" alt="이중 나선"><br><sub>02 · 이중 나선</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=3"><img src="docs/media/03.jpg" alt="신경망"><br><sub>03 · 신경망</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=4"><img src="docs/media/04.jpg" alt="꽃"><br><sub>04 · 꽃</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=5"><img src="docs/media/05.jpg" alt="매듭"><br><sub>05 · 매듭</sub></a></td>
</tr>
<tr>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=6"><img src="docs/media/06.jpg" alt="궤도"><br><sub>06 · 궤도</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=7"><img src="docs/media/07.jpg" alt="무한대"><br><sub>07 · 무한대</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=8"><img src="docs/media/08.jpg" alt="특이점"><br><sub>08 · 특이점</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=9"><img src="docs/media/09.jpg" alt="불사조"><br><sub>09 · 불사조</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=10"><img src="docs/media/10.jpg" alt="잔광"><br><sub>10 · 잔광</sub></a></td>
</tr>
</table>

## 내 모델로 바꾸기

Node.js 22와 npm을 준비합니다. 갤러리 실행에 AI 계정이나 API 키는 필요 없습니다.

```sh
git clone https://github.com/TheIrumStudio/particle-studio.git
cd particle-studio
npm ci
npm start
```

1. [로컬 사이트](http://127.0.0.1:4173/)를 확인하고 터미널에서 Ctrl+C로 종료합니다.
2. 텍스처, 외부 파일, 리깅, 애니메이션, 인스턴싱이 없는 비압축 삼각형 메시를 `skills/particle-studio-site/assets/site/model.glb`로 저장합니다.
3. `npm start`를 다시 실행하고 [5번 장면](http://127.0.0.1:4173/?scene=5)을 엽니다. 파일을 빼고 다시 빌드하면 매듭으로 돌아옵니다.

원본 GLB는 로컬에 남습니다. **빌드 결과에는 모델 표면을 샘플링한 좌표가 들어 있으므로** 비공개 모델로 만든 파일은 공유하지 마세요.

## 빛이 공간을 그리는 순서

![벽에 빛이 흐르고 입자가 모여 고래가 되는 과정](docs/media/light.jpg)

[모서리](skills/particle-studio-site/assets/site/gallery/trace.js)에 빛이 도착하는 시간을 정하고, 뒤따라 [표면](skills/particle-studio-site/assets/site/gallery/hall.glsl)을 드러냅니다. 약 3초에 빛의 막이 지나가고, 5~7초 사이에 입자가 모입니다. 첫 자동 전환은 17초에 시작합니다.

- [제작 노트](skills/particle-studio-site/references/production.md)에서 안개, 반사, 색상, 이동 속도와 영상 교체 방법을 볼 수 있습니다.
- `npm run preview`는 `skills/particle-studio-site/assets/site/Preview.html`에 단일 파일을 만듭니다.
- `npm run effects`는 `out/Studio.html`에 쌍해일·일식 마법진·연꽃 개화 플레이어를 만듭니다. 연꽃을 2.83초에서 멈추고 상단 시점으로 바꿔 보세요.
- `npm test`는 기본 모델로 공개 데모를 빌드하고 배포 목록, 파일 무결성, 장면 링크와 라이선스를 검사합니다.

## AI에게 작업 맡기기

사용하는 AI에 맞춰 **한 가지** 방식으로 설치하세요. 터미널에서 명령을 실행하고 AI를 다시 연 뒤 아래 요청을 붙여 넣으세요. 예제 스크립트 자체에는 유료 모델 API가 필요 없습니다.

**실행 환경**  Node.js 22, npm, WebGL 2. VFX 네이티브 영상 출력에는 macOS, clang++, FFmpeg가 필요합니다.

### 플러그인 또는 스킬 설치

**Claude Code**

```sh
claude plugin marketplace add TheIrumStudio/creative-plugins
claude plugin install particle-studio@theirumstudio
```

**Codex CLI**

```sh
codex plugin marketplace add TheIrumStudio/creative-plugins
codex plugin add particle-studio@theirumstudio
```

[스튜디오 마켓플레이스](https://github.com/TheIrumStudio/creative-plugins)는 클라이언트마다 처음 한 번만 추가하세요. 아래 명령은 사용하는 도구에 맞는 부분만 실행하세요.

```sh
# Google Antigravity
agy plugin install https://github.com/TheIrumStudio/particle-studio

# Gemini CLI
gemini extensions install https://github.com/TheIrumStudio/particle-studio --ref=v1.1.0

# GitHub Copilot CLI
copilot plugin marketplace add TheIrumStudio/creative-plugins
copilot plugin install particle-studio@theirumstudio

# Cursor / Agent Skills
npx skills add TheIrumStudio/particle-studio --skill particle-studio-site -a cursor
```

다른 AI나 스킬을 선택하려면 다음 명령으로 설치 목록을 여세요. `npx skills add TheIrumStudio/particle-studio` 또는 [skills/](skills/)에서 필요한 폴더 전체를 라이선스와 에셋까지 프로젝트의 `.agents/skills/` 또는 `.claude/skills/`에 복사하세요.

### 복사해서 쓸 요청문

Claude Code에서는 플러그인 명령을, Codex에서는 달러 기호가 붙은 스킬 이름을 아래 요청문 앞에 붙이세요. Gemini, Antigravity, Copilot, Cursor에서는 스킬 이름과 요청을 함께 적으세요.

**[particle-studio-site](skills/particle-studio-site/SKILL.md)** · Claude Code `/particle-studio:particle-studio-site` · Codex `$particle-studio-site`

> 기본 매듭을 사용해 로컬 갤러리를 만들어 줘. 5번 장면은 구릿빛 입자로 바꾸고 전환을 3초로 맞춰. Preview.html을 만들고 1440px와 390px 폭에서 형태가 잘 보이는지 확인해 줘.

**직접 변경하기**

> 내 무텍스처 sculpture.glb를 검사하고 5번 장면에 넣어 줘. 결과물은 로컬에만 저장해 줘.

**[3d-effect-vfx](skills/3d-effect-vfx/SKILL.md)** · Claude Code `/particle-studio:3d-effect-vfx` · Codex `$3d-effect-vfx`

> 연꽃 이펙트를 WebGL 플레이어로 만들어 줘. 2.83초에서 멈추고 위와 옆에서 꽃잎 겹침을 확인한 뒤 Studio.html을 전달해 줘.

**직접 변경하기**

> 1.4초에 물마루가 정점에 닿는 독창적인 파도 연출을 만들어 줘. 중앙이 잘 보이게 하고 반복 재생을 확인해 줘.

로컬 실행 기능이 없는 채팅에서는 해당 SKILL.md를 첨부하거나 링크를 주고 “수정할 파일, 실행 명령, 검증 방법을 적고 미실행 단계는 구분해 줘”라고 요청하세요. 링크만으로 내 컴퓨터의 도구가 실행되지는 않습니다.

[다섯 스킬과 선택형 읽기 전용 MCP 안내](https://github.com/TheIrumStudio/creative-plugins) · [비영리 무료](LICENSE) · [영리 이용 전 유료 서면 계약](COMMERCIAL.md)

## 이용 조건

© 2026 The Irum Studio Co., Ltd. [비영리 목적에 한해 무료](LICENSE)입니다. 광고·협찬·유료 납품·기업 홍보 등에는 사전 서면 계약이 필요합니다. [상업 이용 안내](COMMERCIAL.md) · [문의하기](mailto:support@theirumstudio.com)

Three.js에는 [별도 MIT 라이선스](skills/particle-studio-site/assets/site/THREE-LICENSE.txt)가 적용됩니다.

상업 이용 문의와 이용 등록(선택): [theirumstudio.com/license](https://theirumstudio.com/license/)

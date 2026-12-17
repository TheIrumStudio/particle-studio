# Particle Studio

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

## Codex로 수정하기

[입자 사이트 스킬](skills/particle-studio-site/)과 [3D 이펙트 스킬](skills/3d-effect-vfx/) 중 필요한 폴더를 프로젝트의 `.agents/skills/` 아래에 통째로 복사합니다.

> $particle-studio-site 내 GLB를 5번 장면에 적용하고 구릿빛 입자로 바꿔줘. 전환은 3초로 늘리고 넓은 화면과 모바일 폭에서 실루엣을 확인해줘. 로컬에서만 작업해줘.

## 이용 조건

© 2026 The Irum Studio Co., Ltd. [비영리 목적에 한해 무료](LICENSE)입니다. 광고·협찬·유료 납품·기업 홍보 등에는 사전 서면 계약이 필요합니다. [상업 이용 안내](COMMERCIAL.md) · [문의하기](mailto:support@theirumstudio.com)

Three.js에는 [별도 MIT 라이선스](skills/particle-studio-site/assets/site/THREE-LICENSE.txt)가 적용됩니다.

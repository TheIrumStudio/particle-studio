<div align="center">

# Particle Studio

**Turn a GLB into 148,000 particles. Morph them into a whale, a phoenix or a black hole.**

[**Enter the gallery ↗**](https://theirumstudio.github.io/particle-studio/) &nbsp; · &nbsp; [Play the VFX studies](https://theirumstudio.github.io/particle-studio/effects.html) &nbsp; · &nbsp; [한국어](README.ko.md) &nbsp; · &nbsp; [Noncommercial license](LICENSE)

<a href="https://theirumstudio.github.io/particle-studio/?scene=1"><img src="docs/media/morph.gif" alt="Blue whale particles spiral into a pink bloom, become golden rings, then gather into a whale again" width="100%"></a>

<sub>Three.js · WebGL 2 · GLSL &nbsp; / &nbsp; Captured from the renderer. The gallery runs live in your browser.</sub>

</div>

## Pick a sculpture

Click a frame to skip the opening sequence. **Drag** to rotate, **pause** to inspect the geometry, or hit **replay** to see light draw the room around it.

<table>
<tr>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=1"><img src="docs/media/01.jpg" alt="Whale"><br><sub>01 · Whale</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=2"><img src="docs/media/02.jpg" alt="Genesis"><br><sub>02 · Genesis</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=3"><img src="docs/media/03.jpg" alt="Neural Core"><br><sub>03 · Neural Core</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=4"><img src="docs/media/04.jpg" alt="Bloom"><br><sub>04 · Bloom</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=5"><img src="docs/media/05.jpg" alt="Knot"><br><sub>05 · Knot</sub></a></td>
</tr>
<tr>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=6"><img src="docs/media/06.jpg" alt="Horizon"><br><sub>06 · Horizon</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=7"><img src="docs/media/07.jpg" alt="Infinity"><br><sub>07 · Infinity</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=8"><img src="docs/media/08.jpg" alt="Singularity"><br><sub>08 · Singularity</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=9"><img src="docs/media/09.jpg" alt="Phoenix"><br><sub>09 · Phoenix</sub></a></td>
<td align="center" width="20%"><a href="https://theirumstudio.github.io/particle-studio/?scene=10"><img src="docs/media/10.jpg" alt="Afterglow"><br><sub>10 · Afterglow</sub></a></td>
</tr>
</table>

## Bring your own mesh

You can use the gallery without an account, API key or AI tool. For local development, use Node.js 22 and npm.

```sh
git clone https://github.com/TheIrumStudio/particle-studio.git
cd particle-studio
npm ci
npm start
```

Open [the local site](http://127.0.0.1:4173/). To change the fifth sculpture, stop the server, put a **static, untextured** GLB at the path below, then run `npm start` again.

```text
skills/particle-studio-site/assets/site/model.glb
```

Go straight to [scene 05](http://127.0.0.1:4173/?scene=5). The build samples the triangle surfaces and packs the coordinates into an 888,000-byte buffer. Remove the file and rebuild to restore the knot. Use an uncompressed mesh with no linked resources, skins, animation or instancing. The original GLB stays local. **Anyone with a published build can read its sampled geometry.**

## How the room appears

![Light traces the hall, particles rise through the mist, and a whale takes shape](docs/media/light.jpg)

| Moment | What to look for | Start reading |
| --- | --- | --- |
| 0.24 s | Thin streaks travel down the edges. Surfaces fill behind the light. | [Edge timing](skills/particle-studio-site/assets/site/gallery/trace.js) · [Surface shader](skills/particle-studio-site/assets/site/gallery/hall.glsl) |
| 3.1 s | A curtain of light crosses the room. Fog stops at scene geometry. | [Veil](skills/particle-studio-site/assets/site/gallery/veil.js) · [Fog](skills/particle-studio-site/assets/site/gallery/atmosphere.glsl) |
| 5–7 s | The scattered points find their places on the whale. | [Shape functions](skills/particle-studio-site/assets/site/sculptures.glsl) |
| 17 s | The first automatic morph begins. Each transition takes 1.95 seconds. | [Clock and camera](skills/particle-studio-site/assets/site/main.js) · [Palette](skills/particle-studio-site/assets/site/sculptures.js) |

The renderer draws 69,560 points on narrow or portrait screens. It downsamples fog and reflections separately. Reduced motion starts paused. The HTML stays readable without WebGL 2.

## Three more effects to take apart

<a href="https://theirumstudio.github.io/particle-studio/effects.html"><img src="skills/particle-studio-site/assets/site/public/films/tide.jpg" width="32%" alt="Twin waves"></a>
<a href="https://theirumstudio.github.io/particle-studio/effects.html"><img src="skills/particle-studio-site/assets/site/public/films/eclipse.jpg" width="32%" alt="Solar eclipse"></a>
<a href="https://theirumstudio.github.io/particle-studio/effects.html"><img src="skills/particle-studio-site/assets/site/public/films/lotus.jpg" width="32%" alt="Lotus opening above water"></a>

[Open the player](https://theirumstudio.github.io/particle-studio/effects.html), pause the lotus at **2.83 seconds**, then switch to the top view. The overlapping petals separate into concentric rings. [Read the vertex shader](skills/3d-effect-vfx/assets/studio/src/lotus.vert).

| Command | Result |
| --- | --- |
| `npm run preview` | Self-contained portfolio at `skills/particle-studio-site/assets/site/Preview.html` |
| `npm run effects` | Standalone VFX player at `out/Studio.html`. Requires WebGL 2 and browser gzip decompression. |
| `npm run demo` | English showcase in `dist/` with relative asset paths. Uses the stock model only. |
| `npm test` | Rebuilds the showcase and checks the publish list, integrity, scene links and license files. |

The portfolio template and VFX controls are in Korean. The gallery linked above has English controls. Optional native video export requires macOS, clang++, OpenGL and FFmpeg.

## Optional Codex skills

Copy either complete folder into your project's `.agents/skills/` directory. Keep its assets and license beside the instructions.

- [particle-studio-site](skills/particle-studio-site/SKILL.md) — build a particle portfolio, tune the room and replace the silent films.
- [3d-effect-vfx](skills/3d-effect-vfx/SKILL.md) — time a procedural effect, inspect multiple views and render a study.

Try this prompt after installing the first skill.

> $particle-studio-site Make a local study of my untextured GLB in scene 05. Use a copper palette, slow the morph to 3 seconds, and check the silhouette at desktop and phone widths. Keep it local.

## Share your experiment

If this helped you learn a shader technique, a **star** helps others find the project. [Show a noncommercial remix or report a rendering issue](https://github.com/TheIrumStudio/particle-studio/issues). Include your browser, GPU if known, and a screenshot you have permission to share. Please keep private models and business details out of issues.

## License

© 2026 **The Irum Studio Co., Ltd.** · [Noncommercial use only](LICENSE) · [Commercial licensing](COMMERCIAL.md)

The source is available for noncommercial use under the linked terms. Paid projects, advertising, client work and business promotion require a **separate written license in advance**. Contact [support@theirumstudio.com](mailto:support@theirumstudio.com). Three.js retains its [MIT license](skills/particle-studio-site/assets/site/THREE-LICENSE.txt).

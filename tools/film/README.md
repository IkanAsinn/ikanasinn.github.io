# Project films

Each film is a page that can be drawn at any moment in time, so every frame is exact.

- `<app>.js` is the film itself, `lib.js` has the shared shapes and easing, `corners.js` places app screens on the rendered phone.
- `render.js <app> --sheet 0.5,2,4` makes a contact sheet. `render.js <app> --fps 60` writes every frame to `out/`.
- `scores/<app>.json` is the music and sound effects, played by a small synthesiser. Nothing is sampled.
- Sources are read from `a/`: `a/work` is `assets/work`, `a/logos` is the Waypost mark, `a/phone` holds the phone frames from `tools/render`.

Frames and sound are joined with ffmpeg: H.264, 1920x1080, 60 fps, loudness at -14 LUFS.

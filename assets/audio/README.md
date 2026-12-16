# Background music

Place your own local MP3 files in this folder:

- `chapter-01.mp3` — Opening
- `chapter-02.mp3` — Our Time Together
- `chapter-03.mp3` — The Numbers
- `chapter-04.mp3` — Our Memories
- `chapter-05.mp3` — Top 5 Reasons
- `chapter-06.mp3` — Our Favorite Memory
- Chapter 7 — no background track
- `chapter-08.mp3` — A Letter For You
- `chapter-09.mp3` — One Last Thing
- `chapter-10.mp3` — The Ending

The paths are configured in `js/content-config.js`. Keep the filenames and
paths in sync if you rename any files. Vite serves these files during local
development and copies this folder into `dist/assets/audio` on production
builds. Missing files are reported in the browser console; navigation remains
available.

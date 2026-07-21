# Video placeholders

No video files ship by default -- the hero section currently uses a static
image (`../images/hero-placeholder.jpg`) since the reference design's hero
is also a static image.

To add a real video later:
1. Drop the file in here, named `hero-placeholder.mp4` (matching the path in
   `src/utils/placeholders.ts` -> `placeholderVideos.hero`).
2. Point the Hero component at a `<video>` element instead of `<img>` -- the
   path is already wired up in `placeholders.ts`, just not consumed by a
   `<video>` tag yet.

# Company logos

Logos no longer live here. The real marks are in `src/assets/images/logos/`, registered in
`src/content/media.ts` (`brandArt`) and assigned to each organisation in
`src/content/logos.ts` (`art`). Next.js imports them statically, so they render on the
server — no run-time probing, no flash.

See `docs/IMAGE_MANIFEST.md` for every logo, how it was processed and where it appears, and
for how to add or swap one.

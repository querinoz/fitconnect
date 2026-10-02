# Visual-test fixtures (NOT production data)

Used only by `scripts/visual-capture.mjs --fixtures design/visual-tests/fixtures` to fill data slots
so STRUCTURE (layout, card geometry, crop, overlays) can be compared against the Canva reference.

- Images are procedural placeholders generated for tests — never Canva reference photography.
- Names are labelled "Fixture …" so a fixture capture can never be mistaken for real athletes.
- Production code never imports this folder.

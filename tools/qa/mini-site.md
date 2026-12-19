# The Fallow Crown mini-site

The reference is [Mara at the flood line](../../art/concepts/mini-site.png). The two production captures show [desktop at 1487 by 1058](../../dist/screens/mini-site.jpg) and [portrait at 390 by 844](../../dist/screens/mini-phone.jpg). The replay test also saved a [phone frame with a caption](../../dist/screens/replay-phone.jpg). The site uses the existing game server, at `/visit/`.

I compared the reference and the full desktop render with the image viewer at the same scale. The Chrome tests run with Playwright, since the in-app browser was unavailable.

| Element | Visual check |
| --- | --- |
| Composition | The horizontal gold seam hits 43.5% of the viewport width, leaving space for the title and the three full thumbnails at the reference size. |
| Portrait | The scar remains clear. The split halo, scarlet cloth and armour stay in the right half. On a narrow phone the face moves above the title. |
| Type and words | The three gold lines are a transparent wordmark. The one-line pitch, Wishlist and Watch trailer retain their order. The serif headings and tracked capitals use the game's fonts. |
| Navigation | The crown, links and Play game share the top edge of the painting. The selected collection changes its label and film strip in place. |
| Palette | The hero uses red, midnight blue and gilding. The film strip sits on a fine dark grain with gold rule and square controls. |
| Footage | Actual game footage takes the place of the imagined concept thumbnails. The reel scrolls across three full items at desktop width and shows a sliver of the next item on phones. |
| Controls | Wishlist persists on reload and can be removed. It stores a single local flag. The trailer, gameplay, artwork and cutscene all opened and closed during the test. |

To repeat, use `node tools/qa/visit.cjs http://127.0.0.1:3000` against a server rooted at `dist`. The test uses disposable storage, captures seven viewports from 320 to 1487 pixels wide, checks for overflow and obscured primary controls, and verifies playback and collection switching.

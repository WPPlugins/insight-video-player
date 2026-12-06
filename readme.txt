=== Insight Video Player ===
Contributors: BasBuis
Tags: video, popup, mp4, hls, poster
Requires at least: 6.4
Tested up to: 7.1
Stable tag: 4.1.35
Requires PHP: 7.4
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Video block for a direct MP4, WebM, HLS, or oEmbed URL. A poster opens the player in a popup.

== Description ==

Insight Video Player is a Gutenberg block. It plays a direct video URL: MP4, WebM, HLS (.m3u8), or an oEmbed link such as YouTube, Vimeo, Livid, Bunny, or Gumlet.

The page shows a poster and a play button. A click opens the video in a popup modal. Set the poster from a URL or the Media Library, or keep the default poster. Choose an aspect ratio (16:9, 4:3, 1:1, 3:4, 21:9, or circle) and the play-icon color. Safari plays HLS on its own. HLS.js plays .m3u8 in other browsers.

== Pro ==

Insight Video Player Pro adds:

* Video schema
* A custom poster logo
* Video and poster URLs from custom fields
* Hiding the player on the page and opening it from anywhere with a CSS class
* Converting a Bunny playlist.m3u8 to MP4

== Screenshots ==

1. Block settings 1
2. Block settings 2
3. Block settings 3
4. Block settings 4
5. Poster ratio's
6. Plugin settings
7. Custom fields as video source [pro]
8. Popup trigger [pro]
9. Poster dynamic field [pro]
10. Poster custom logo [pro]

== Frequently Asked Questions ==

= How do I add a video block that opens a popup? =

Add the Insight Video Player block, paste an MP4, WebM, HLS, or oEmbed URL, and set a poster. The play button opens the player in a popup.

= Does it play HLS or an m3u8 URL? =

Yes. Safari plays HLS natively. Other browsers use HLS.js when the popup opens.

= Can I use a YouTube or Vimeo URL? =

Yes. Paste the watch URL. The poster opens that video in the popup. The plugin does not download the file.

= Can the video URL come from a custom field? =

Not in this free plugin. Insight Video Player Pro adds custom-field video and poster URLs, a poster logo, video schema, and a CSS class that opens the popup.

== External services ==

Insight Video Player does not send visitor accounts or form data to these services. A direct MP4 or WebM URL is loaded by the visitor's browser from the address you saved. HLS.js is included in the plugin and is not loaded from a third-party site.

YouTube
YouTube hosts the video. When an editor uses Fetch video poster, this site requests a thumbnail from img.youtube.com for that video ID and saves the image in the Media Library. When a visitor opens the popup, their browser loads www.youtube.com/embed for that video.
Terms: https://www.youtube.com/t/terms
Privacy: https://policies.google.com/privacy

Vimeo
Vimeo hosts the video. When an editor uses Fetch video poster, this site sends the video URL to https://vimeo.com/api/oembed.json and then downloads the thumbnail Vimeo returns. When a visitor opens the popup, their browser loads player.vimeo.com for that video.
Terms: https://vimeo.com/legal/
Privacy: https://vimeo.com/legal/privacy/policy

Gumlet
Gumlet hosts the video. When an editor uses Fetch video poster, this site may send the watch URL to https://api.gumlet.com/v1/oembed and may request thumbnail-1-0.png, or a thumbnail parameter, from video.gumlet.io or another gumlet.io address in the video URL. The image is saved in the Media Library. Playback requests the Gumlet URL you saved.
Terms: https://www.gumlet.com/terms/
Privacy: https://www.gumlet.com/privacy/

Livid
Livid hosts the video. When an editor uses Fetch video poster, this site sends the watch URL to https://livid.com/oembed and downloads the thumbnail from the address Livid returns. WordPress can also call that oEmbed endpoint when it resolves a Livid URL. When a visitor opens the popup, their browser loads https://livid.com/embed/ for that video.
Terms: https://support.livid.com/article/18-livid-terms-of-service
Privacy: https://support.livid.com/article/17-livid-privacy-policy

Bunny Stream
Bunny Stream hosts the video on mediadelivery.net and on the Bunny CDN address in the video URL, often b-cdn.net. When an editor uses Fetch video poster for a Bunny Stream URL, this site requests the embed page at iframe.mediadelivery.net and files in that video's folder, including metadata and the playlist, to find a thumbnail name. Any query string on the saved video URL, such as a token, is sent with those requests. The thumbnail is then downloaded into the Media Library. Playback requests the Bunny URL you saved.
Terms: https://bunny.net/tos/
Privacy: https://bunny.net/privacy/

== Installation ==

INSTRUCTIONS INSIGHT VIDEO PLAYER


ADVANTAGES
The Insight Video Player plays videos from direct URLs.
- MP4, WebM, HLS (.m3u8), and oEmbed / provider URLs (YouTube, Vimeo, Livid, Bunny, Gumlet, etc.)
- Optional poster image with popup player
- Adjustable play icon color (including transparency)
- Standalone block — avoids conflicts with themes that modify core/video


FREE EDITION
This copy plays a direct video URL, including MP4 and HLS (.m3u8) in Safari, with an optional poster and popup. HLS.js can play .m3u8 in other browsers.

Support
https://wpinsight.eu/support/


INSIGHT VIDEO PLAYER SETTINGS
- Install and activate the plugin in WordPress
- Add the "Insight Video Player" block from the block inserter (Media category)


USING THE BLOCK
1. Add the block "Insight Video Player".
2. Set a direct video URL (MP4, WebM, or oEmbed).
3. Optionally set a poster (direct URL, Media Library, or the default simple poster).
4. Choose poster aspect ratio (16:9, 4:3, 1:1, 3:4, 21:9, or circle) and optional corner radius in px.
5. Adjust popup width, play icon color, and accessible label as needed.
6. Publish.


LEGACY SUPPORT
- core/video with Dynamic Video (legacy) panel — still works on themes without conflicts
- Custom HTML blocks that store a direct video URL — still supported

New sites and themes like Twentig should use the standalone "Insight Video Player" block.


CACHE & OPTIMIZATION PLUGINS
Tested with WP Compress, LiteSpeed Cache, FlyingPress, and similar plugins that delay JavaScript, combine CSS, or serve cached HTML (including mobile cache variants).

The player is built for delayed assets:

- One external script (assets/frontend.js), enqueued when a video block is on the page — same pattern as Dynamic Popup & Fly-out.
- Script uses type="text/javascript" with data-wpc-nd / data-no-defer for WP Compress and similar plugins (do not defer this file).
- Inline onclick on each poster opens the popup before frontend.js loads (important when Delay JS is enabled).
- YouTube popup injects a fresh iframe from the video ID (Kadence-style); emergency handler copies data-wpc-src to iframe src when needed.

After installing or updating the plugin, purge all caches: optimization plugin (HTML + Delay JS), host or CDN page cache (for example LiteSpeed at hosting level), and your browser — then test on mobile.

If videos do not open (especially on mobile):

1. Purge every cache layer (WP Compress, LiteSpeed plugin or host panel, FlyingPress, CDN).
2. WP Compress → Delay JS → gear icon → exclusions → add: dynamic-video-block
   (or path: /wp-content/plugins/dynamic-video-player/)
2b. WP Compress → Lazy Load → gear icon → exclusions → add: dvb-video-file
   (URL cache exceptions do not disable Lazy Load Videos or Delay JS on that page.)
3. LiteSpeed Cache → Toolbox → Purge All (hosting LiteSpeed HTML cache is separate from WP Compress).
4. FlyingPress → clear cache after plugin update; if Delay JavaScript is on, exclude dynamic-video-block or the frontend.js URL.
5. Hard refresh and test again.

You should see in page source:
<script type="text/javascript" data-wpc-nd="" ... src=".../assets/frontend.js">
If the script type is text/javascript-no-delay or plain text/javascript without data-wpc-nd on a delayed-JS site, add the exclude keyword above and purge caches.

Poster buttons include inline onclick so the popup can open even when JavaScript is delayed.


DEACTIVATING INSIGHT VIDEO PLAYER
Deactivate the plugin from the Plugins screen. Existing block content stays in your posts.


SUPPORT & BUGS
Support: https://wpinsight.eu/support/
Purchase: https://wpinsight.eu/dynamic-video-player-block-plugin/
Payhip: https://payhip.com/wpinsight

== Changelog ==

4.1.35
- Text domain is insight-video-player.

Current free edition: direct URL, poster, and popup.

Entries before 4.1.24 also describe features that now belong to Insight Video Player Pro: video schema, poster logo, custom fields, a CSS-class trigger, and Bunny playlist.m3u8 to MP4.

4.1.34
- Readme title matches the plugin header: Insight Video Player.
- Block category callback is dvply_register_block_category. The shared unprefixed name is not declared here.
- Player render variables stay inside the render callback.

4.1.33
- Display name is Insight Video Player. The inserter title is Insight Video Player. Existing blocks stay dynamic-video-block/player.
- HLS.js 1.5.7 loads from assets/hls.min.js in this plugin. The plugin no longer calls jsDelivr.
- Readme documents YouTube, Vimeo, Gumlet, Livid, and Bunny Stream.

4.1.32
- Group Stack and Row no longer collapse the player to zero size. The default Group layout is unchanged.

4.1.31
- WordPress.org checklist: five-character dvply_ prefix with the old poster map still read, assets load only with the player, Tested up to 7.1 stays in the readme, and the licence tab is gone.

4.1.30
- Text domain is dynamic-video-player. Settings tabs verify a nonce. Poster reuse no longer scans post meta by meta_key. Failed poster downloads use wp_delete_file().

4.1.29
- Livid: open the embed player once on the first click. The popup no longer reloads the same iframe, which delayed the start and sometimes needed a second try.

4.1.28
- The free plugin registers dynamic-video-block/player again. Direct URL, media-library poster, default poster, popup, and HLS.js stay. License, schema, poster logo, custom fields, footer class, and Bunny m3u8-to-MP4 conversion stay out.

4.1.27
- Fix a critical error after switching from Pro: the player called dvb_get_play_button_label(), which the free plugin no longer defined. Saved Pro blocks and options no longer take the site down.

4.1.26
- Licence tab links to https://wpinsight.eu/support/. Removed unused custom-field list helpers.

4.1.25
- Free edition no longer converts Bunny playlist.m3u8 to MP4. Direct MP4 and Safari HLS still play. Saved block settings are kept for Pro.

4.1.24
- Free edition. Removes licensing, VideoObject schema, poster logos, custom-field video and poster URLs, and the site-wide CSS-class popup trigger.

4.1.23
- Fix a fatal error on the plugins screen when a stored license revalidates (missing update-cache purge).

4.1.22
- License: enforce Woo product IDs 364 + 362 (reject foreign keys when product_id is returned)


4.1.21
- Poster source: add Media Library as an option; Direct URL is URL-only. Poster logo moved to its own sidebar panel.
- Collapse the “fetch poster” help text behind an accordion in the Poster source panel.

4.1.20
- Livid posters: Fetch video poster downloads the Livid oEmbed thumbnail to the Media Library (same flow as Vimeo).

4.1.19
- Livid support: convert livid.com/watch/… (share link) to the embed player so Direct URL popups show the video.
- Register Livid as an oEmbed provider; also rewrite Livid URLs in frontend.js / emergency popup handler.

4.1.18
- Poster logo: remove Center position (overlapped the play icon); existing Center blocks fall back to top-left.
- Fix poster logo max width field: allow free typing and clamp on blur (same pattern as popup width).

4.1.17
- Poster logo overlay: optional transparent PNG or WebP on the page poster via URL or Media Library; max width (px); position top-left, top-right, bottom-left, or bottom-right. Logo is not shown in the popup.

4.1.16
- Poster corner radius: optional px setting for rounded corners on the page poster (all corners equal). Ignored when Circle aspect ratio is selected.

4.1.15
- Fix MP4/WebM popup on WP Compress cached pages: restore data-wpc-src / data-src on video and source tags when opening the modal (iframe fix existed; native video did not).
- Emergency poster onclick handler: apply popup width and native-video modal classes; restore delayed video sources on the video element too.
- Mark template video/source with skip-lazy; keep frontend.css out of delayed CSS when possible.

4.1.14
- Fix frontend.js not running on sites without WP Compress: keep type="text/javascript" (browsers ignore text/javascript-no-delay, so class triggers and popup JS never loaded).
- Class trigger handler now resolves players on each click (more reliable with lazy-loaded content).

4.1.13
- Fix block editor crash in 4.1.12: JavaScript syntax error prevented the Video — Dynamic block from loading ("Your site doesn't include support for…").

4.1.12
- Poster source: "Default simple poster" (renamed from the old "None" option) and new "None" for a truly hidden poster.
- Popup trigger: open the video popup with a CSS class on any button, image, or text block (separate panel, works with or without a poster).
- Poster aspect ratio: 16:9, 4:3, 1:1, 3:4, 21:9, and circle.
- Backward compatible: existing blocks that used the old "None" poster setting still show the default simple poster.

4.1.10
- Updates: show plugin icon in Dashboard → Updates by mapping WCKM icon URLs to WordPress format (1x, 2x, default).

4.1.9
- Block inserter: Video — Dynamic block uses shared WPInsight category (with other WPInsight plugins).

4.1.8
- Stable release on the proven 4.1.5 codebase (Kadence-style YouTube popup, inline poster onclick for delayed JavaScript).
- Tested with WP Compress, LiteSpeed Cache, FlyingPress, and similar optimization plugins; expanded README cache section with setup and troubleshooting.

4.1.5
- YouTube popup: inject fresh iframe from video ID (Kadence-style), skip oEmbed template clone
- Same direct embed in mobile emergency onclick handler; Vimeo/MP4 still use template

4.1.4
- Fix mobile YouTube rich UI: rebuild clean embed URL from video ID (strip WordPress ?feature=oembed)
- Same clean URL in PHP template, frontend.js addAutoplay, and mobile emergency onclick handler

4.1.3
- Fix mobile MP4: append video to DOM before play(); call load() on source-based videos
- YouTube embed: modestbranding, rel=0, fs=1; allowfullscreen on iframe (mobile emergency + desktop)

4.1.2
- Mobile popup: inline onclick on poster opens modal without waiting for delayed frontend.js (WP Compress)
- Emergency handler clones embed template, applies data-wpc-src, autoplay for iframe/video

4.1.1
- Restore 4.0.31 poster markup and direct click/touchend handlers (mobile touch overlay + popup)
- Restore global frontend.js enqueue on all pages (like 4.0.31)
- Fix broken HTML: data-video-type no longer injected inside the class attribute
- Fix video playback with WP Compress: copy data-wpc-src to iframe src when opening popup

4.1.0
- Simplify WP Compress compatibility: remove inline onclick, bootstrap, and emergency handlers (damage-control layers)
- One external frontend.js + one modal + document click handler (same pattern as Dynamic Popup & Fly-out)
- Script tag uses text/javascript-no-delay; add dynamic-video-block to WP Compress Delay JS excludes if needed
- Fixes MP4 on mobile (previous emergency path only supported YouTube)

4.0.41
- Fix desktop double popup: onclick now prefers dvbOpenModal; emergency YouTube inline only when JS is not ready
- ensureModal reuses existing #dvb-modal instead of creating a duplicate; closeModal stops all iframes

4.0.40
- Fix mobile popup: footer script no longer overwrote dvbOpenPosterClick without YouTube fallback
- Bootstrap + critical modal CSS moved to wp_head; emergency YouTube open via dvbEmergencyOpenPoster
- Poster onclick falls back to emergency handler when delayed JS has not loaded yet

4.0.39
- Fix WP Compress mobile taps: poster image moved out of button; transparent hit-layer button on top; YouTube fallback in bootstrap script

4.0.38
- Fix mobile scroll-to-top: replace href="#" link with button; inline onclick fallback opens popup without waiting for delayed event listeners

4.0.37
- Fix mobile tap: poster is now a link (like flyout triggers); direct touchend + click handlers on each poster

4.0.36
- Match Dynamic Popup & Fly-out pattern: document-level click handler, assets enqueued only when block renders
- Print frontend JavaScript inline with text/javascript-no-delay so WP Compress cannot delay it
- Revert to 4.0.31 CSS/JS behaviour; remove broken bootstrap queue and MutationObserver

4.0.35
- Fix mobile regression: revert poster to div (theme button styles broke play overlay); restore direct click handlers
- Add no-delay footer bootstrap script so popup opens when cache plugins delay frontend.js
- Play icon always visible on touch devices; poster image no longer intercepts taps

4.0.34
- Fix mobile popup: poster is now a real button with touch handlers; touchend + click support for iOS/Android
- Fix mobile playback: playsinline, muted autoplay fallback, eager iframe loading in popup (no lazy-load in template)
- Restore global frontend script enqueue for reliable loading with mobile cache variants

4.0.33
- Cache plugin compatibility (WP Compress and similar): frontend.js excluded from Delay JS/defer; delegated click handlers for late-loaded HTML
- README: cache/optimization plugin troubleshooting notes

4.0.32
- Cache plugin compatibility: exclude frontend.js from Delay JS/defer (WP Compress and similar); use delegated click handlers so players work when HTML loads late

4.0.31
- VideoObject schema description fallback: post excerpt, then accessibility text, then post title

4.0.30
- VideoObject schema: optional per-block schema description field; when empty, keeps existing fallback (accessibility text, post excerpt, post title)

4.0.29
- VideoObject schema: keep description required even when optional fields are empty; prefer post excerpt for description when accessibility text is empty

4.0.28
- Fix tablet/mobile popup width px input: allow typing freely; clamp 320–1920 only on blur; empty stays inherit

4.0.27
- Fix responsive popup width inspector layout: three equal columns with unit selectors below tablet/mobile fields

4.0.26
- Responsive popup width: separate desktop (px), tablet, and mobile settings with px or % units
- Tablet and mobile inherit desktop width when left empty

4.0.25
- Rebranded plugin name from Dynamic Video block to Dynamic Video Player
- Guide and documentation now use Dynamic Video Player Block

4.0.24
- Gumlet support: play video.gumlet.io HLS/MP4 URLs; auto-fetch poster via workspace/asset thumbnail-1-0.png, oEmbed, or votf.gumlet.io redirects
- HLS.js: auto-detects m3u8 and plays in Chrome, Firefox, and Edge (loaded only when the popup opens); optional toggle for Safari override
- Bunny m3u8 convert UI hidden for non-Bunny streams (for example Gumlet); inactive Bunny hints use lighter grey
- Block editor: spacing between Media Library button and HLS toggle; updated HLS help text
- Settings guide: Gumlet examples and documentation

4.0.20
- Settings: License tab renamed to "License & Documentation"
- License tab links split into separate lines: purchase, WPinsight documentation, and support

4.0.19
- Accessibility field: renamed label to "Accessibility text (optional)"; help text now mentions video schema name and description
- VideoObject schema: use accessibility text or post title for name and description; add embedUrl for YouTube/Vimeo; use contentUrl only for direct video files

4.0.18
- Settings License tab: removed Payhip link

4.0.17
- Settings page: Guide and License tabs (Guide opens by default)

4.0.16
- Fetch video poster: Bunny Stream support (playlist.m3u8 / play_720p.mp4 → thumbnail in same folder)

4.0.15
- Poster source: fetch YouTube/Vimeo thumbnail to Media Library, with filename feedback and optional "Use as poster URL"

4.0.14
- Bunny HLS conversion: renamed to "Convert Bunny m3u8 to MP4"; custom field source now uses a toggle to enable or disable conversion

4.0.13
- Auto-play toggle in Display & accessibility: start video when the popup opens (MP4, HLS, YouTube, Vimeo)

4.0.12
- Fix empty custom field dropdown: safer field discovery, no empty-result cache lock, broader ACF/Meta Box/Modern Fields collection
- Dropdown stays visible when no fields are found instead of switching back to manual entry

4.0.11
- Field dropdown: show all custom fields (removed text-type filter); includes fields from ACF, Meta Box, ACPT, Modern Fields, registered meta, and recent post meta

4.0.10
- Fix editor preview for default light-grey poster placeholder (visibility, border, z-index)

4.0.9
- Field dropdown: Modern Fields support (field group blocks + mf-json), broader registered meta discovery, ACPT groups
- Refresh field list also scans recent post meta keys on the current post type
- Display & accessibility UI: cleaner play icon color footer; moved custom-field notice to Video source panel

4.0.8
- Field dropdown: "Refresh field list" button (editor-only); ACPT field discovery; auto cache flush for Meta Box / ACPT settings saves

4.0.7
- Default poster placeholder: light grey (#F2F2F2) with rounded corners
- Custom field keys: dropdown in block editor (text, textarea, rich text fields from ACF, Meta Box, and registered meta), cached server-side; manual entry fallback

4.0.6
- Fix plugin activation failures after upgrading from older installs (legacy main file cleanup, incomplete ZIP detection, safer bootstrap loading)

4.0.5
- Bunny HLS → MP4 conversion also works for custom field video sources (block setting, not the field value itself)

4.0.4
- Bunny HLS (.m3u8): button to convert playlist.m3u8 to play_720p.mp4 for all browsers

4.0.3
- Without a poster, show a light grey 16:9 placeholder with play icon; video always opens in popup
- Fix small popup width for Bunny Direct Play URLs and iframe embeds
- Support HLS (.m3u8) via HTML5 video in popup

4.0.2
- Added standard main file dynamic-video-block.php so WordPress recognizes the plugin header on activation
- Removed duplicate nested plugin copy from the package

4.0.1
- Demo mode now uses the same poster + popup player as the licensed frontend

4.0.0
- WC Key Manager licensing integration (activate_key, get_version with instance)
- Settings page under Settings → Insight Video Player
- Demo frontend content without license; full editor access without license
- Automatic updates via WPinsight license server

3.3.0
- Color play icon setting
- Direct URL support for video and poster

Copyright WPinsight.eu - Bas Buis

( function () {
	'use strict';

	var modal = null;
	var lastFocused = null;
	var hlsJsPromise = null;

	function localHlsJsUrl() {
		var src = '';
		var current = document.currentScript;

		if ( current && current.src ) {
			src = current.src;
		}

		if ( ! src || src.indexOf( 'frontend.js' ) === -1 ) {
			var scripts = document.getElementsByTagName( 'script' );
			var index;

			for ( index = scripts.length - 1; index >= 0; index-- ) {
				if ( scripts[ index ].src && scripts[ index ].src.indexOf( '/assets/frontend.js' ) !== -1 ) {
					src = scripts[ index ].src;
					break;
				}
			}
		}

		if ( ! src || src.indexOf( 'frontend.js' ) === -1 ) {
			return '';
		}

		return src.replace( /frontend\.js(?=($|\?))/, 'hls.min.js' );
	}

	function shouldAutoplay( player ) {
		return player && player.getAttribute( 'data-autoplay' ) === '1';
	}

	function isHlsUrl( url ) {
		return /\.m3u8(\?|#|$)/i.test( String( url || '' ) );
	}

	function getDelayedMediaSrc( element ) {
		if ( ! element ) {
			return '';
		}

		return (
			element.getAttribute( 'data-wpc-src' ) ||
			element.getAttribute( 'data-src' ) ||
			''
		);
	}

	function getVideoSourceUrl( video, player ) {
		if ( video ) {
			var source = video.querySelector( 'source' );

			if ( source ) {
				if ( source.src ) {
					return source.src;
				}

				var delayedSource = getDelayedMediaSrc( source );

				if ( delayedSource ) {
					return delayedSource;
				}
			}

			if ( video.currentSrc ) {
				return video.currentSrc;
			}

			if ( video.src ) {
				return video.src;
			}

			var delayedVideo = getDelayedMediaSrc( video );

			if ( delayedVideo ) {
				return delayedVideo;
			}
		}

		return player ? player.getAttribute( 'data-video-url' ) || '' : '';
	}

	function nativeHlsIsSupported( video ) {
		if ( ! video || typeof video.canPlayType !== 'function' ) {
			return false;
		}

		return (
			video.canPlayType( 'application/vnd.apple.mpegurl' ) !== '' ||
			video.canPlayType( 'application/x-mpegURL' ) !== ''
		);
	}

	function needsHlsJs( video, url, player ) {
		var sourceUrl = url || getVideoSourceUrl( video, player );

		if ( ! isHlsUrl( sourceUrl ) ) {
			return false;
		}

		if ( player && player.getAttribute( 'data-use-hls-js' ) === '1' ) {
			return true;
		}

		return ! nativeHlsIsSupported( video );
	}

	function loadHlsJs() {
		if ( window.Hls ) {
			return Promise.resolve( window.Hls );
		}

		if ( hlsJsPromise ) {
			return hlsJsPromise;
		}

		var hlsUrl = localHlsJsUrl();

		if ( ! hlsUrl ) {
			return Promise.reject( new Error( 'HLS.js could not be loaded.' ) );
		}

		hlsJsPromise = new Promise( function ( resolve, reject ) {
			var script = document.createElement( 'script' );
			script.src = hlsUrl;
			script.async = true;
			script.onload = function () {
				if ( window.Hls ) {
					resolve( window.Hls );
					return;
				}

				reject( new Error( 'HLS.js failed to initialize.' ) );
			};
			script.onerror = function () {
				reject( new Error( 'HLS.js could not be loaded.' ) );
			};
			document.head.appendChild( script );
		} );

		return hlsJsPromise;
	}

	function destroyHlsPlayback( video ) {
		if ( ! video || ! video._dvbHls ) {
			return;
		}

		video._dvbHls.destroy();
		delete video._dvbHls;
	}

	function initHlsPlayback( video, url ) {
		if ( ! video || ! url || ! isHlsUrl( url ) || nativeHlsIsSupported( video ) ) {
			return Promise.resolve();
		}

		return loadHlsJs()
			.then( function ( Hls ) {
				if ( ! Hls.isSupported() ) {
					return;
				}

				destroyHlsPlayback( video );

				if ( ! video.getAttribute( 'crossorigin' ) ) {
					video.setAttribute( 'crossorigin', 'anonymous' );
				}

				return new Promise( function ( resolve ) {
					var hls = new Hls();
					var settled = false;

					function finish() {
						if ( settled ) {
							return;
						}

						settled = true;
						resolve();
					}

					video._dvbHls = hls;

					hls.on( Hls.Events.MANIFEST_PARSED, finish );
					hls.on( Hls.Events.ERROR, function ( event, data ) {
						if ( data && data.fatal ) {
							finish();
						}
					} );

					hls.loadSource( url );
					hls.attachMedia( video );
				} );
			} )
			.catch( function () {
				// Native source tag remains available as a fallback.
			} );
	}

	function prepareIframeForModal( iframe ) {
		if ( ! iframe ) {
			return;
		}

		iframe.removeAttribute( 'loading' );

		var delayedSrc = getDelayedMediaSrc( iframe );

		if ( delayedSrc ) {
			iframe.setAttribute( 'src', delayedSrc );
			iframe.removeAttribute( 'data-wpc-src' );
			iframe.removeAttribute( 'data-src' );
		}

		iframe.classList.remove( 'wpc-iframe-delay' );
	}

	function prepareVideoForModal( video, fallbackUrl ) {
		if ( ! video ) {
			return;
		}

		var delayedVideoSrc = getDelayedMediaSrc( video );

		if ( delayedVideoSrc ) {
			video.setAttribute( 'src', delayedVideoSrc );
			video.removeAttribute( 'data-wpc-src' );
			video.removeAttribute( 'data-src' );
		}

		var sources = video.querySelectorAll( 'source' );

		for ( var i = 0; i < sources.length; i++ ) {
			var source = sources[ i ];
			var delayedSrc = getDelayedMediaSrc( source );

			if ( delayedSrc ) {
				source.setAttribute( 'src', delayedSrc );
				source.removeAttribute( 'data-wpc-src' );
				source.removeAttribute( 'data-src' );
			} else if ( fallbackUrl && ! source.getAttribute( 'src' ) ) {
				source.setAttribute( 'src', fallbackUrl );
			}
		}

		if ( fallbackUrl && ! getVideoSourceUrl( video, null ) ) {
			if ( sources.length ) {
				sources[ 0 ].setAttribute( 'src', fallbackUrl );
			} else {
				video.setAttribute( 'src', fallbackUrl );
			}
		}

		video.classList.remove( 'wpc-iframe-delay' );
		video.removeAttribute( 'loading' );
	}

	function buildYoutubeAutoplaySrc( videoUrlOrSrc ) {
		var match = String( videoUrlOrSrc || '' ).match( /(?:[?&]v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/ );

		if ( ! match ) {
			return '';
		}

		return (
			'https://www.youtube.com/embed/' + match[ 1 ] +
			'?autoplay=1&mute=1&playsinline=1&modestbranding=1&rel=0&controls=1&fs=1&iv_load_policy=3'
		);
	}

	function isYoutubeVideoUrl( videoUrl ) {
		return /(?:[?&]v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/.test( String( videoUrl || '' ) );
	}

	function getLividVideoId( videoUrl ) {
		var match = String( videoUrl || '' ).match( /livid\.com\/(?:watch|embed)\/([A-Za-z0-9_-]+)/i );

		return match ? match[ 1 ] : '';
	}

	function isLividVideoUrl( videoUrl ) {
		return getLividVideoId( videoUrl ) !== '';
	}

	function getLividEmbedUrl( videoUrl, autoplay ) {
		var id = getLividVideoId( videoUrl );

		if ( ! id ) {
			return '';
		}

		var src = 'https://livid.com/embed/' + encodeURIComponent( id );

		if ( autoplay ) {
			src += ( src.indexOf( '?' ) > -1 ? '&' : '?' ) + 'autoplay=1&mute=1&playsinline=1';
		}

		return src;
	}

	function appendProviderIframe( body, player, embedSrc, providerClass ) {
		if ( ! embedSrc ) {
			return false;
		}

		var accessibleLabel = player.getAttribute( 'data-accessible-label' ) || 'Video';
		var figure = document.createElement( 'figure' );
		figure.className = 'wp-block-embed is-type-video ' + ( providerClass || 'is-provider-generic' );

		var wrapper = document.createElement( 'div' );
		wrapper.className = 'wp-block-embed__wrapper';

		var iframe = document.createElement( 'iframe' );
		iframe.src = embedSrc;
		iframe.title = accessibleLabel;
		iframe.setAttribute( 'allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share' );
		iframe.setAttribute( 'allowfullscreen', '' );
		iframe.setAttribute( 'referrerpolicy', 'strict-origin-when-cross-origin' );

		wrapper.appendChild( iframe );
		figure.appendChild( wrapper );
		body.appendChild( figure );

		return true;
	}

	function appendYoutubeEmbed( body, player, autoplay ) {
		var videoUrl = player.getAttribute( 'data-video-url' ) || '';
		var embedSrc = autoplay ? buildYoutubeAutoplaySrc( videoUrl ) : getYoutubeEmbedUrl( videoUrl );

		return appendProviderIframe(
			body,
			player,
			embedSrc,
			'is-provider-youtube wp-block-embed-youtube'
		);
	}

	function appendLividEmbed( body, player, autoplay ) {
		var videoUrl = player.getAttribute( 'data-video-url' ) || '';

		return appendProviderIframe(
			body,
			player,
			getLividEmbedUrl( videoUrl, autoplay ),
			'is-provider-livid wp-block-embed-livid'
		);
	}

	function addAutoplay( iframe, videoUrl ) {
		if ( ! iframe ) {
			return;
		}

		prepareIframeForModal( iframe );

		var sourceHint = videoUrl || iframe.getAttribute( 'data-wpc-src' ) || iframe.src || '';
		var cleanYoutube = buildYoutubeAutoplaySrc( sourceHint );

		if ( cleanYoutube ) {
			iframe.src = cleanYoutube;
			iframe.setAttribute( 'allow', 'autoplay; fullscreen; picture-in-picture' );
			iframe.setAttribute( 'allowfullscreen', '' );
			return;
		}

		if ( ! iframe.src ) {
			return;
		}

		try {
			var url = new URL( iframe.src );
			var previousSrc = iframe.src;

			if ( ! url.searchParams.has( 'autoplay' ) ) {
				url.searchParams.set( 'autoplay', '1' );
			}

			if ( ! url.searchParams.has( 'mute' ) ) {
				url.searchParams.set( 'mute', '1' );
			}

			if ( ! url.searchParams.has( 'playsinline' ) ) {
				url.searchParams.set( 'playsinline', '1' );
			}

			if ( url.toString() !== previousSrc ) {
				iframe.src = url.toString();
			}
		} catch ( error ) {
			if ( iframe.src.indexOf( 'autoplay=1' ) === -1 ) {
				iframe.src += iframe.src.indexOf( '?' ) > -1 ? '&autoplay=1&mute=1&playsinline=1' : '?autoplay=1&mute=1&playsinline=1';
			}
		}

		iframe.setAttribute( 'allow', 'autoplay; fullscreen; picture-in-picture' );
		iframe.setAttribute( 'allowfullscreen', '' );
	}

	function playNativeVideo( video ) {
		if ( ! video ) {
			return;
		}

		if ( video.querySelector( 'source' ) ) {
			video.load();
		}

		video.setAttribute( 'playsinline', '' );
		video.setAttribute( 'webkit-playsinline', '' );

		function attemptPlay( allowMutedFallback ) {
			video.muted = false;

			var playPromise = video.play();

			if ( ! playPromise || typeof playPromise.then !== 'function' ) {
				return;
			}

			playPromise.catch( function () {
				if ( ! allowMutedFallback ) {
					return;
				}

				video.muted = true;
				video.play().catch( function () {
					// Controls remain available.
				} );
			} );
		}

		if ( video.readyState >= 2 ) {
			attemptPlay( true );
			return;
		}

		video.addEventListener(
			'loadeddata',
			function onLoadedData() {
				video.removeEventListener( 'loadeddata', onLoadedData );
				attemptPlay( true );
			}
		);

		attemptPlay( true );
	}

	function ensureModal() {
		if ( modal && document.body.contains( modal ) ) {
			return modal;
		}

		var existing = document.querySelectorAll( '#dvb-modal' );

		if ( existing.length ) {
			modal = existing[ 0 ];

			for ( var d = 1; d < existing.length; d++ ) {
				existing[ d ].parentNode.removeChild( existing[ d ] );
			}
		} else {
			modal = document.createElement( 'div' );
			modal.id = 'dvb-modal';
			modal.className = 'dvb-modal';
			modal.setAttribute( 'hidden', 'hidden' );
			modal.innerHTML =
				'<div class="dvb-modal__backdrop" data-dvb-close></div>' +
				'<div class="dvb-modal__dialog" role="dialog" aria-modal="true" aria-label="Video">' +
				'<button type="button" class="dvb-modal__close" data-dvb-close aria-label="Sluiten">&times;</button>' +
				'<div class="dvb-modal__body wp-embed-responsive"></div>' +
				'</div>';

			document.body.appendChild( modal );
		}

		if ( modal.getAttribute( 'data-dvb-wired' ) !== '1' ) {
			modal.setAttribute( 'data-dvb-wired', '1' );

			modal.addEventListener( 'click', function ( event ) {
				if ( event.target.hasAttribute( 'data-dvb-close' ) ) {
					closeModal();
				}
			} );
		}

		if ( ! ensureModal.keydownWired ) {
			ensureModal.keydownWired = true;

			document.addEventListener( 'keydown', function ( event ) {
				if ( event.key === 'Escape' && document.querySelector( '.dvb-modal.dvb-modal--open' ) ) {
					closeModal();
				}
			} );
		}

		return modal;
	}

	function stopVideos( container ) {
		if ( ! container ) {
			return;
		}

		var videos = container.querySelectorAll( 'video' );

		for ( var i = 0; i < videos.length; i++ ) {
			destroyHlsPlayback( videos[ i ] );
			videos[ i ].pause();
			videos[ i ].currentTime = 0;
		}
	}

	function stopEmbeds( container ) {
		if ( ! container ) {
			return;
		}

		var iframes = container.querySelectorAll( 'iframe' );

		for ( var i = 0; i < iframes.length; i++ ) {
			iframes[ i ].src = '';
		}

		stopVideos( container );
	}

	function closeModal() {
		var modals = document.querySelectorAll( '.dvb-modal' );

		for ( var m = 0; m < modals.length; m++ ) {
			var body = modals[ m ].querySelector( '.dvb-modal__body' );

			stopEmbeds( body );

			if ( body ) {
				body.innerHTML = '';
				body.classList.remove( 'dvb-modal__body--native-video' );
			}

			var dialogBox = modals[ m ].querySelector( '.dvb-modal__dialog' );

			if ( dialogBox ) {
				dialogBox.classList.remove( 'dvb-modal__dialog--native-video' );
			}

			hideModal( modals[ m ] );
		}

		modal = document.getElementById( 'dvb-modal' );

		document.body.classList.remove( 'dvb-modal-open' );

		if ( lastFocused && typeof lastFocused.focus === 'function' ) {
			lastFocused.focus();
		}
	}

	function sizeModalEmbeds( body, width ) {
		var embedHeight = Math.round( width * 9 / 16 );
		var iframes = body.querySelectorAll( 'iframe' );

		for ( var i = 0; i < iframes.length; i++ ) {
			iframes[ i ].style.width = width + 'px';
			iframes[ i ].style.maxWidth = '100%';
			iframes[ i ].style.height = embedHeight + 'px';
			iframes[ i ].style.aspectRatio = '16 / 9';
		}

		var wrappers = body.querySelectorAll( '.wp-block-embed__wrapper' );

		for ( var j = 0; j < wrappers.length; j++ ) {
			wrappers[ j ].style.width = width + 'px';
			wrappers[ j ].style.maxWidth = '100%';
		}
	}

	function resolvePopupWidth( player ) {
		var desktop = player.getAttribute( 'data-popup-width' ) || '720px';
		var tablet = player.getAttribute( 'data-popup-width-tablet' );
		var mobile = player.getAttribute( 'data-popup-width-mobile' );

		if ( window.matchMedia( '(max-width: 767px)' ).matches ) {
			return mobile || tablet || desktop;
		}

		if ( window.matchMedia( '(max-width: 1024px)' ).matches ) {
			return tablet || desktop;
		}

		return desktop;
	}

	function popupWidthToPixels( widthValue ) {
		if ( ! widthValue ) {
			return 720;
		}

		var value = String( widthValue );

		if ( value.indexOf( '%' ) !== -1 ) {
			var percent = parseFloat( value );

			if ( isNaN( percent ) ) {
				return 720;
			}

			return Math.round( ( window.innerWidth - 48 ) * percent / 100 );
		}

		var pixels = parseInt( value, 10 );

		if ( isNaN( pixels ) || pixels < 320 ) {
			return 720;
		}

		return pixels;
	}

	function getYoutubeEmbedUrl( videoUrl ) {
		var match = String( videoUrl || '' ).match( /(?:[?&]v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/ );

		if ( ! match ) {
			return '';
		}

		return 'https://www.youtube.com/embed/' + match[ 1 ];
	}

	function buildFallbackEmbedMarkup( player ) {
		var videoUrl = player.getAttribute( 'data-video-url' ) || '';

		if ( isYoutubeVideoUrl( videoUrl ) ) {
			var youtubeSrc = buildYoutubeAutoplaySrc( videoUrl );

			if ( ! youtubeSrc ) {
				return '';
			}

			return (
				'<figure class="wp-block-embed is-type-video is-provider-youtube wp-block-embed-youtube">' +
				'<div class="wp-block-embed__wrapper">' +
				'<iframe src="' + youtubeSrc + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>' +
				'</div></figure>'
			);
		}

		if ( isLividVideoUrl( videoUrl ) ) {
			var lividSrc = getLividEmbedUrl( videoUrl, true );

			if ( ! lividSrc ) {
				return '';
			}

			return (
				'<figure class="wp-block-embed is-type-video is-provider-livid wp-block-embed-livid">' +
				'<div class="wp-block-embed__wrapper">' +
				'<iframe src="' + lividSrc + '" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>' +
				'</div></figure>'
			);
		}

		return '';
	}

	function showModal( dialog ) {
		dialog.removeAttribute( 'hidden' );
		dialog.classList.add( 'dvb-modal--open' );
		document.body.classList.add( 'dvb-modal-open' );
	}

	function hideModal( dialog ) {
		dialog.classList.remove( 'dvb-modal--open' );
		dialog.setAttribute( 'hidden', 'hidden' );
		document.body.classList.remove( 'dvb-modal-open' );
	}

	function openModal( player ) {
		if ( ! player ) {
			return;
		}

		var template = player.querySelector( '.dvb-video__embed-template' );
		var dialog = ensureModal();
		var body = dialog.querySelector( '.dvb-modal__body' );
		var dialogBox = dialog.querySelector( '.dvb-modal__dialog' );
		var widthCss = resolvePopupWidth( player );
		var widthPx = popupWidthToPixels( widthCss );
		var autoplay = shouldAutoplay( player );
		var videoUrl = player.getAttribute( 'data-video-url' ) || '';

		lastFocused = document.activeElement;
		body.innerHTML = '';
		body.classList.remove( 'dvb-modal__body--native-video' );
		dialogBox.classList.remove( 'dvb-modal__dialog--native-video' );

		if ( isYoutubeVideoUrl( videoUrl ) ) {
			appendYoutubeEmbed( body, player, autoplay );
		} else if ( isLividVideoUrl( videoUrl ) ) {
			appendLividEmbed( body, player, autoplay );
		} else if ( template && template.content ) {
			var fragment = template.content.cloneNode( true );
			var templateIframes = fragment.querySelectorAll( 'iframe' );
			var templateVideos = fragment.querySelectorAll( 'video' );

			for ( var i = 0; i < templateIframes.length; i++ ) {
				prepareIframeForModal( templateIframes[ i ] );

				// Rewrite Livid watch-page iframe src to the real embed player.
				var iframeSrc =
					templateIframes[ i ].getAttribute( 'src' ) ||
					templateIframes[ i ].getAttribute( 'data-wpc-src' ) ||
					templateIframes[ i ].getAttribute( 'data-src' ) ||
					'';
				var lividEmbed = getLividEmbedUrl( iframeSrc || videoUrl, false );

				if ( lividEmbed ) {
					templateIframes[ i ].setAttribute( 'src', lividEmbed );
					templateIframes[ i ].removeAttribute( 'data-wpc-src' );
					templateIframes[ i ].removeAttribute( 'data-src' );
				}

				if ( autoplay ) {
					addAutoplay( templateIframes[ i ], player.getAttribute( 'data-video-url' ) );
				}
			}

			for ( var v = 0; v < templateVideos.length; v++ ) {
				prepareVideoForModal( templateVideos[ v ], videoUrl );

				if ( autoplay ) {
					templateVideos[ v ].setAttribute( 'autoplay', '' );
					templateVideos[ v ].setAttribute( 'playsinline', '' );
					templateVideos[ v ].preload = 'auto';
				}
			}

			body.appendChild( fragment );
		} else {
			var fallbackMarkup = buildFallbackEmbedMarkup( player );

			if ( fallbackMarkup ) {
				body.innerHTML = fallbackMarkup;
			}
		}

		dialogBox.style.setProperty( '--dvb-popup-width', widthCss.indexOf( '%' ) !== -1 ? widthCss : widthPx + 'px' );

		sizeModalEmbeds( body, widthPx );

		var accessibleLabel = player.getAttribute( 'data-accessible-label' ) || '';
		dialogBox.setAttribute( 'aria-label', accessibleLabel || 'Video' );

		var iframe = body.querySelector( 'iframe' );
		var video = body.querySelector( 'video' );

		if ( video ) {
			prepareVideoForModal( video, videoUrl );

			body.classList.add( 'dvb-modal__body--native-video' );
			dialogBox.classList.add( 'dvb-modal__dialog--native-video' );

			if ( accessibleLabel ) {
				video.setAttribute( 'aria-label', accessibleLabel );
				video.setAttribute( 'title', accessibleLabel );
			}

			var sourceUrl = getVideoSourceUrl( video, player );

			var startPlayback = function () {
				if ( autoplay ) {
					playNativeVideo( video );
				}
			};

			if ( needsHlsJs( video, sourceUrl, player ) ) {
				initHlsPlayback( video, sourceUrl ).then( startPlayback );
			} else if ( autoplay ) {
				playNativeVideo( video );
			}
		} else if ( iframe && autoplay && ! isYoutubeVideoUrl( videoUrl ) && ! isLividVideoUrl( videoUrl ) ) {
			addAutoplay( iframe, videoUrl );
		}

		showModal( dialog );
	}

	function initPlayer( player ) {
		var poster = player.querySelector( '.dvb-video__poster, .dvb-video__poster-hit' );

		if ( ! poster || player.getAttribute( 'data-dvb-keydown' ) === '1' ) {
			return;
		}

		player.setAttribute( 'data-dvb-keydown', '1' );

		poster.addEventListener( 'keydown', function ( event ) {
			if ( event.key === 'Enter' || event.key === ' ' ) {
				event.preventDefault();
				openModal( player );
			}
		} );
	}

	function initAllPlayers() {
		var players = document.querySelectorAll( '.dvb-video--poster' );

		for ( var i = 0; i < players.length; i++ ) {
			initPlayer( players[ i ] );
		}

	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', initAllPlayers );
	} else {
		initAllPlayers();
	}

	window.addEventListener( 'load', initAllPlayers );

	window.dvplyOpenModal = openModal;
} )();

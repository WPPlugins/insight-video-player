( function ( blocks, blockEditor, components, element, i18n, data, hooks ) {
	'use strict';

	if (
		! blocks ||
		! blocks.registerBlockType ||
		! blockEditor ||
		! components ||
		! element ||
		! element.createElement ||
		! i18n ||
		! hooks ||
		! hooks.addFilter
	) {
		return;
	}

	var registerBlockType = blocks.registerBlockType;
	var useBlockProps = blockEditor.useBlockProps;
	var InspectorControls = blockEditor.InspectorControls;
	var MediaUpload = blockEditor.MediaUpload;
	var MediaUploadCheck = blockEditor.MediaUploadCheck;
	var PanelBody = components.PanelBody;
	var TextControl = components.TextControl;
	var TextareaControl = components.TextareaControl;
	var SelectControl = components.SelectControl;
	var RadioControl = components.RadioControl;
	var Button = components.Button;
	var ColorPicker = components.ColorPicker;
	var ToggleControl = components.ToggleControl;
	var Fragment = element.Fragment;
	var createElement = element.createElement;
	var useState = element.useState;
	var useEffect = element.useEffect;
	var __ = i18n.__;
	var sprintf = i18n.sprintf;
	var useSelect = data.useSelect;
	var addFilter = hooks.addFilter;

	var BLOCK_NAME = 'dynamic-video-block/player';
	var DEFAULT_POPUP_WIDTH = 720;
	var MIN_POPUP_WIDTH = 320;
	var MAX_POPUP_WIDTH = 1920;
	var DEFAULT_PLAY_ICON_COLOR = 'rgba(0, 0, 0, 0.55)';
	var BLOCK_KEYWORDS = [
		'video',
		'videos',
		'custom',
		'dynamic',
		'mp4',
		'webm',
		'bunny',
		'acf',
		'embed',
		'movie',
		'film',
		'url',
		'media',
	];

	function normalizePopupWidth( raw ) {
		var width = parseInt( raw, 10 );

		if ( isNaN( width ) || raw === '' ) {
			return DEFAULT_POPUP_WIDTH;
		}

		if ( width < MIN_POPUP_WIDTH ) {
			return MIN_POPUP_WIDTH;
		}

		if ( width > MAX_POPUP_WIDTH ) {
			return MAX_POPUP_WIDTH;
		}

		return width;
	}

	function normalizeOptionalPopupWidth( raw ) {
		if ( '' === String( raw ).trim() ) {
			return '';
		}

		var width = parseInt( raw, 10 );

		if ( isNaN( width ) ) {
			return '';
		}

		if ( width < MIN_POPUP_WIDTH ) {
			return String( MIN_POPUP_WIDTH );
		}

		if ( width > MAX_POPUP_WIDTH ) {
			return String( MAX_POPUP_WIDTH );
		}

		return String( width );
	}

	function commitResponsivePopupWidth( raw, unit ) {
		if ( '' === String( raw ).trim() ) {
			return '';
		}

		if ( '%' === unit ) {
			var percent = parseFloat( String( raw ).replace( /[^0-9.]/g, '' ) );

			if ( isNaN( percent ) ) {
				return '';
			}

			if ( percent < 0 ) {
				return '0';
			}

			if ( percent > 100 ) {
				return '100';
			}

			return String( percent );
		}

		return normalizeOptionalPopupWidth( raw );
	}

	function isInheritPopupWidth( value ) {
		return ! value || 'inherit' === String( value ).toLowerCase();
	}

	function PopupWidthField( props ) {
		return createElement(
			'div',
			{ className: 'dvb-popup-width-control__cell' },
			createElement( TextControl, {
				label: props.label,
				hideLabelFromVision: true,
				value: props.value,
				placeholder: props.placeholder,
				inputMode: props.inputMode || 'numeric',
				onChange: props.onChange,
				onBlur: props.onBlur,
				onKeyDown: props.onKeyDown,
			} )
		);
	}

	function PopupWidthColumn( props ) {
		return createElement(
			'div',
			{ className: 'dvb-popup-width-control__column' + ( props.modifier ? ' dvb-popup-width-control__column--' + props.modifier : '' ) },
			createElement(
				'span',
				{ className: 'dvb-popup-width-control__column-label' },
				props.columnLabel
			),
			createElement( PopupWidthField, {
				label: props.label,
				value: props.value,
				placeholder: props.placeholder,
				onChange: props.onChange,
				onBlur: props.onBlur,
				onKeyDown: props.onKeyDown,
			} ),
			props.footer
				? createElement(
						'div',
						{ className: 'dvb-popup-width-control__column-footer' },
						props.footer
				  )
				: null
		);
	}

	function ResponsivePopupWidthControl( props ) {
		var attributes = props.attributes;
		var setAttributes = props.setAttributes;
		var desktopState = useState( String( attributes.dvbPopupWidth || DEFAULT_POPUP_WIDTH ) );
		var desktopInput = desktopState[ 0 ];
		var setDesktopInput = desktopState[ 1 ];
		var tabletState = useState(
			isInheritPopupWidth( attributes.dvbPopupWidthTablet )
				? ''
				: String( attributes.dvbPopupWidthTablet )
		);
		var tabletInput = tabletState[ 0 ];
		var setTabletInput = tabletState[ 1 ];
		var mobileState = useState(
			isInheritPopupWidth( attributes.dvbPopupWidthMobile )
				? ''
				: String( attributes.dvbPopupWidthMobile )
		);
		var mobileInput = mobileState[ 0 ];
		var setMobileInput = mobileState[ 1 ];
		var tabletUnit = attributes.dvbPopupWidthTabletUnit === 'px' ? 'px' : '%';
		var mobileUnit = attributes.dvbPopupWidthMobileUnit === 'px' ? 'px' : '%';

		useEffect(
			function () {
				setDesktopInput( String( attributes.dvbPopupWidth || DEFAULT_POPUP_WIDTH ) );
			},
			[ attributes.dvbPopupWidth ]
		);

		useEffect(
			function () {
				setTabletInput(
					isInheritPopupWidth( attributes.dvbPopupWidthTablet )
						? ''
						: String( attributes.dvbPopupWidthTablet )
				);
			},
			[ attributes.dvbPopupWidthTablet ]
		);

		useEffect(
			function () {
				setMobileInput(
					isInheritPopupWidth( attributes.dvbPopupWidthMobile )
						? ''
						: String( attributes.dvbPopupWidthMobile )
				);
			},
			[ attributes.dvbPopupWidthMobile ]
		);

		function commitDesktopValue() {
			var width = normalizePopupWidth( desktopInput );

			setDesktopInput( String( width ) );
			setAttributes( { dvbPopupWidth: width } );
		}

		function commitTabletValue() {
			var sanitized = commitResponsivePopupWidth( tabletInput, tabletUnit );

			setTabletInput( sanitized );
			setAttributes( {
				dvbPopupWidthTablet: '' === sanitized ? 'inherit' : sanitized,
			} );
		}

		function commitMobileValue() {
			var sanitized = commitResponsivePopupWidth( mobileInput, mobileUnit );

			setMobileInput( sanitized );
			setAttributes( {
				dvbPopupWidthMobile: '' === sanitized ? 'inherit' : sanitized,
			} );
		}

		function filterResponsiveInput( value, unit ) {
			if ( '%' === unit ) {
				return value.replace( /[^0-9.]/g, '' );
			}

			return value.replace( /\D/g, '' );
		}

		return createElement(
			'div',
			{ className: 'dvb-popup-width-control' },
			createElement(
				'span',
				{ className: 'dvb-popup-width-control__label' },
				__( 'Popup width', 'insight-video-player' )
			),
			createElement(
				'p',
				{ className: 'dvb-popup-width-control__help' },
				__(
					'Desktop width in px (default 720). Tablet and mobile are optional — leave empty to inherit. Tablet and mobile support px or %.',
					'insight-video-player'
				)
			),
			createElement(
				'div',
				{ className: 'dvb-popup-width-control__row' },
				createElement( PopupWidthColumn, {
					modifier: 'desktop',
					columnLabel: __( 'Desktop', 'insight-video-player' ),
					label: __( 'Desktop width', 'insight-video-player' ),
					value: desktopInput,
					placeholder: '720',
					onChange: function ( value ) {
						setDesktopInput( value.replace( /\D/g, '' ) );
					},
					onBlur: commitDesktopValue,
					onKeyDown: function ( event ) {
						if ( event.key === 'Enter' ) {
							event.preventDefault();
							commitDesktopValue();
						}
					},
					footer: createElement(
						'span',
						{ className: 'dvb-popup-width-control__fixed-unit' },
						'px'
					),
				} ),
				createElement( PopupWidthColumn, {
					modifier: 'tablet',
					columnLabel: __( 'Tablet', 'insight-video-player' ),
					label: __( 'Tablet width', 'insight-video-player' ),
					value: tabletInput,
					placeholder: __( 'inherit', 'insight-video-player' ),
					onChange: function ( value ) {
						setTabletInput( filterResponsiveInput( value, tabletUnit ) );
					},
					onBlur: commitTabletValue,
					onKeyDown: function ( event ) {
						if ( event.key === 'Enter' ) {
							event.preventDefault();
							commitTabletValue();
						}
					},
					footer: createElement( SelectControl, {
						label: __( 'Tablet unit', 'insight-video-player' ),
						hideLabelFromVision: true,
						className: 'dvb-popup-width-control__unit',
						value: tabletUnit,
						options: [
							{ label: 'px', value: 'px' },
							{ label: '%', value: '%' },
						],
						onChange: function ( value ) {
							setAttributes( { dvbPopupWidthTabletUnit: value } );
						},
					} ),
				} ),
				createElement( PopupWidthColumn, {
					modifier: 'mobile',
					columnLabel: __( 'Mobile', 'insight-video-player' ),
					label: __( 'Mobile width', 'insight-video-player' ),
					value: mobileInput,
					placeholder: __( 'inherit', 'insight-video-player' ),
					onChange: function ( value ) {
						setMobileInput( filterResponsiveInput( value, mobileUnit ) );
					},
					onBlur: commitMobileValue,
					onKeyDown: function ( event ) {
						if ( event.key === 'Enter' ) {
							event.preventDefault();
							commitMobileValue();
						}
					},
					footer: createElement( SelectControl, {
						label: __( 'Mobile unit', 'insight-video-player' ),
						hideLabelFromVision: true,
						className: 'dvb-popup-width-control__unit',
						value: mobileUnit,
						options: [
							{ label: 'px', value: 'px' },
							{ label: '%', value: '%' },
						],
						onChange: function ( value ) {
							setAttributes( { dvbPopupWidthMobileUnit: value } );
						},
					} ),
				} )
			)
		);
	}

	function PopupWidthControl( props ) {
		var savedWidth = props.value;
		var onCommit = props.onCommit;
		var inputState = useState( String( savedWidth ) );
		var inputValue = inputState[ 0 ];
		var setInputValue = inputState[ 1 ];

		useEffect(
			function () {
				setInputValue( String( savedWidth ) );
			},
			[ savedWidth ]
		);

		function commitValue() {
			var width = normalizePopupWidth( inputValue );

			setInputValue( String( width ) );
			onCommit( width );
		}

		return createElement( TextControl, {
			label: __( 'Max. popup width (px)', 'insight-video-player' ),
			help: __(
				'Maximum popup width (320–1920). Default 720. Press Enter or click outside to save.',
				'insight-video-player'
			),
			value: inputValue,
			inputMode: 'numeric',
			onChange: function ( value ) {
				setInputValue( value.replace( /\D/g, '' ) );
			},
			onBlur: commitValue,
			onKeyDown: function ( event ) {
				if ( event.key === 'Enter' ) {
					event.preventDefault();
					commitValue();
				}
			},
		} );
	}

	function resolveAccessibleLabel( about, postTitle ) {
		var subject = about || postTitle || '';

		if ( ! subject ) {
			return __( 'Play video', 'insight-video-player' );
		}

		return sprintf(
			/* translators: %s: video subject — post title or custom text */
			__( 'Play video about %s', 'insight-video-player' ),
			subject
		);
	}

	function isVideoConfigured( attributes ) {
		return Boolean( attributes.dvbVideoUrl );
	}

	function getVideoPreviewLabel( attributes ) {
		return attributes.dvbVideoUrl || '';
	}

	function normalizePosterSource( source ) {
		if ( ! source || source === 'none' ) {
			return 'default';
		}

		return source;
	}

	function getPosterAspectRatioClass( ratio ) {
		return 'dvb-block-editor-preview--ratio-' + ( ratio || '16-9' );
	}

	function sanitizePosterBorderRadius( value ) {
		var radius = parseInt( value, 10 );

		if ( isNaN( radius ) || radius < 0 ) {
			return 0;
		}

		return Math.min( radius, 999 );
	}

	function getPosterPreviewStyle( playIconColor, posterBorderRadius ) {
		var style = { '--dvb-play-icon-color': playIconColor || DEFAULT_PLAY_ICON_COLOR };
		var radius = sanitizePosterBorderRadius( posterBorderRadius );

		if ( radius > 0 ) {
			style['--dvb-poster-radius'] = radius + 'px';
		}

		return style;
	}

	function normalizePosterLogoMaxWidth( value ) {
		var width = parseInt( value, 10 );

		if ( isNaN( width ) || width < 16 ) {
			return 80;
		}

		return Math.min( width, 500 );
	}

	function PosterLogoMaxWidthControl( props ) {
		var value = props.value;
		var onChange = props.onChange;
		var inputState = useState( String( value || 80 ) );
		var inputValue = inputState[ 0 ];
		var setInputValue = inputState[ 1 ];

		useEffect(
			function () {
				setInputValue( String( value || 80 ) );
			},
			[ value ]
		);

		function commitValue() {
			var normalized = normalizePosterLogoMaxWidth( inputValue );

			setInputValue( String( normalized ) );
			onChange( normalized );
		}

		return createElement( TextControl, {
			label: __( 'Poster logo max width (px)', 'insight-video-player' ),
			help: __(
				'Maximum width of the logo on the poster. Height scales automatically.',
				'insight-video-player'
			),
			type: 'text',
			inputMode: 'numeric',
			value: inputValue,
			onChange: function ( nextValue ) {
				setInputValue( nextValue.replace( /\D/g, '' ) );
			},
			onBlur: commitValue,
		} );
	}

	function getPosterLogoPositionClass( position ) {
		if ( 'center' === position ) {
			position = 'top-left';
		}

		return 'dvb-block-editor-preview__logo--' + ( position || 'top-left' );
	}

	function renderPosterLogoPreview( logoUrl, logoMaxWidth, logoPosition ) {
		if ( ! logoUrl ) {
			return null;
		}

		return createElement( 'img', {
			className:
				'dvb-block-editor-preview__logo ' + getPosterLogoPositionClass( logoPosition ),
			src: logoUrl,
			alt: '',
			'aria-hidden': 'true',
			style: { maxWidth: normalizePosterLogoMaxWidth( logoMaxWidth ) + 'px' },
		} );
	}

	function getPosterPreviewLabel( attributes ) {
		var posterSource = normalizePosterSource( attributes.dvbPosterSource || 'field' );

		if ( posterSource === 'default' ) {
			return __( 'Default simple poster', 'insight-video-player' );
		}

		if ( posterSource === 'hidden' ) {
			return __( 'None', 'insight-video-player' );
		}

		if ( posterSource === 'url' || posterSource === 'library' ) {
			return attributes.dvbPosterUrl || '';
		}

		return attributes.dvbPosterKey || '';
	}

	function isHlsPlaylistUrl( url ) {
		return /\.m3u8(\?|#|$)/i.test( String( url || '' ).trim() );
	}

	function HlsJsControl( props ) {
		var videoUrl = props.videoUrl || '';
		var useHlsJs = props.useHlsJs === true;
		var onChange = props.onChange;

		if ( ! isHlsPlaylistUrl( videoUrl ) ) {
			return null;
		}

		return createElement(
			'div',
			{ className: 'dvb-hls-js' },
			createElement( ToggleControl, {
				label: __( 'Use HLS.js for m3u8 streams', 'insight-video-player' ),
				help: __(
					'The plugin auto-detects m3u8 and makes sure it also plays in Chrome, Firefox, and Edge. If you prefer pure HLS, use the toggle.',
					'insight-video-player'
				),
				checked: useHlsJs,
				onChange: function ( value ) {
					onChange( value );
				},
			} )
		);
	}

	function MediaUrlControl( props ) {
		var label = props.label;
		var help = props.help;
		var value = props.value || '';
		var allowedTypes = props.allowedTypes || [ 'video' ];
		var placeholder = props.placeholder || '';
		var onChange = props.onChange;
		var showTextField = props.showTextField !== false;
		var showMediaButton = props.showMediaButton !== false;
		var isImagePicker = allowedTypes.indexOf( 'image' ) !== -1;
		var mediaButtonLabel = isImagePicker
			? value
				? __( 'Replace from Media Library', 'insight-video-player' )
				: __( 'Choose from Media Library', 'insight-video-player' )
			: __( 'Choose video from Media Library', 'insight-video-player' );

		return createElement(
			'div',
			{ className: 'dvb-media-url-control' },
			showTextField
				? createElement( TextControl, {
						label: label,
						help: help,
						value: value,
						onChange: onChange,
						placeholder: placeholder,
				  } )
				: null,
			! showTextField && label
				? createElement(
						'p',
						{ className: 'components-base-control__label' },
						label
				  )
				: null,
			! showTextField && help
				? createElement(
						'p',
						{ className: 'dvb-panel-description' },
						help
				  )
				: null,
			! showTextField && value
				? createElement(
						'div',
						{ className: 'dvb-media-library-selection' },
						isImagePicker
							? createElement( 'img', {
									className: 'dvb-media-library-selection__preview',
									src: value,
									alt: '',
							  } )
							: null,
						createElement(
							'p',
							{ className: 'dvb-media-library-selection__url' },
							value
						)
				  )
				: null,
			showMediaButton
				? createElement(
						MediaUploadCheck,
						null,
						createElement( MediaUpload, {
							onSelect: function ( media ) {
								if ( media && media.url ) {
									onChange( media.url );
								}
							},
							allowedTypes: allowedTypes,
							render: function ( renderProps ) {
								return createElement(
									Button,
									{
										variant: 'secondary',
										onClick: renderProps.open,
										className: 'dvb-media-url-control__button',
									},
									mediaButtonLabel
								);
							},
						} )
				  )
				: null
		);
	}

	function PlayIconColorControl( props ) {
		var color = props.value || DEFAULT_PLAY_ICON_COLOR;
		var onChange = props.onChange;

		return createElement(
			'div',
			{ className: 'dvb-play-icon-color-control' },
			createElement(
				'p',
				{ className: 'components-base-control__label' },
				__( 'Color play icon', 'insight-video-player' )
			),
			createElement(
				'p',
				{ className: 'dvb-panel-description dvb-play-icon-color-control__help' },
				__(
					'Circle color behind the white play arrow. Transparency is supported.',
					'insight-video-player'
				)
			),
			createElement(
				'div',
				{ className: 'dvb-play-icon-color-control__picker' },
				createElement( ColorPicker, {
					color: color,
					enableAlpha: true,
					onChange: onChange,
				} )
			),
			createElement(
				'div',
				{ className: 'dvb-play-icon-color-control__footer' },
				createElement(
					'code',
					{ className: 'dvb-play-icon-color-control__value' },
					color
				),
				createElement(
					Button,
					{
						variant: 'secondary',
						className: 'dvb-play-icon-color-control__reset',
						onClick: function () {
							onChange( DEFAULT_PLAY_ICON_COLOR );
						},
					},
					__( 'Default', 'insight-video-player' )
				)
			)
		);
	}

	function FetchVideoPosterControl( props ) {
		var videoSource = props.videoSource || 'field';
		var videoUrl = props.videoUrl || '';
		var videoKey = props.videoKey || '';
		var postId = props.postId || 0;
		var onUsePoster = props.onUsePoster;
		var fetchState = useState( {
			loading: false,
			result: null,
			error: '',
		} );
		var fetchData = fetchState[ 0 ];
		var setFetchData = fetchState[ 1 ];
		var apiFetch = window.wp && window.wp.apiFetch;
		var canFetch =
			postId > 0 &&
			( ( videoSource === 'url' && videoUrl ) ||
				( videoSource === 'field' && videoKey ) );

		function fetchPoster() {
			if ( ! canFetch || ! apiFetch ) {
				return;
			}

			setFetchData( {
				loading: true,
				result: null,
				error: '',
			} );

			apiFetch( {
				path: '/dynamic-video-block/v1/fetch-video-poster',
				method: 'POST',
				data: {
					post_id: postId,
					video_url: videoSource === 'url' ? videoUrl : '',
					field_key: videoSource === 'field' ? videoKey : '',
				},
			} )
				.then( function ( response ) {
					setFetchData( {
						loading: false,
						result: response || null,
						error: '',
					} );
				} )
				.catch( function ( error ) {
					var message =
						error && error.message
							? error.message
							: __(
									'Could not fetch a video poster.',
									'insight-video-player'
							  );

					setFetchData( {
						loading: false,
						result: null,
						error: message,
					} );
				} );
		}

		return createElement(
			'div',
			{ className: 'dvb-fetch-poster' },
			createElement(
				'details',
				{ className: 'dvb-fetch-poster__help' },
				createElement(
					'summary',
					{ className: 'dvb-fetch-poster__help-summary' },
					__( 'How fetching the poster works', 'insight-video-player' )
				),
				createElement(
					'p',
					{ className: 'dvb-panel-description' },
					__(
						'For YouTube, Vimeo, Livid, Bunny Stream, or Gumlet videos, you can download the platform thumbnail to the Media Library. On success, a modal will appear with the option “Use as poster”. Or choose “Media Library” above and use the fetched image as your poster.',
						'insight-video-player'
					)
				),
				createElement(
					'p',
					{ className: 'dvb-panel-description' },
					__(
						'Details: For Bunny, the poster is fetched from the same video folder (for example playlist.m3u8 → thumbnail.jpg). For Gumlet, the plugin builds thumbnail-1-0.png from the workspace/asset ID, follows votf.gumlet.io redirects, and uses ?thumbnail=true on separate MP4 URLs.',
						'insight-video-player'
					)
				)
			),
			createElement(
				Button,
				{
					variant: 'secondary',
					className: 'dvb-fetch-poster__button',
					disabled: ! canFetch || fetchData.loading,
					isBusy: fetchData.loading,
					onClick: fetchPoster,
				},
				__(
					'Fetch video poster if available',
					'insight-video-player'
				)
			),
			! canFetch
				? createElement(
						'p',
						{ className: 'dvb-panel-description' },
						__(
							'Configure a video URL in Video source first.',
							'insight-video-player'
						)
				  )
				: null,
			fetchData.error
				? createElement(
						'p',
						{ className: 'dvb-fetch-poster__error', role: 'alert' },
						fetchData.error
				  )
				: null,
			fetchData.result && fetchData.result.success
				? createElement(
						'div',
						{ className: 'dvb-fetch-poster__success', role: 'status' },
						createElement(
							'p',
							{ className: 'dvb-fetch-poster__success-text' },
							fetchData.result.reused
								? __(
										'Poster already exists in the Media Library.',
										'insight-video-player'
								  )
								: __(
										'Poster saved to the Media Library.',
										'insight-video-player'
								  )
						),
						fetchData.result.filename
							? createElement(
									'p',
									{ className: 'dvb-fetch-poster__filename' },
									createElement(
										'strong',
										null,
										__( 'File:', 'insight-video-player' )
									),
									' ',
									fetchData.result.filename
							  )
							: null,
						fetchData.result.url
							? createElement(
									Button,
									{
										variant: 'link',
										className: 'dvb-fetch-poster__use',
										onClick: function () {
											onUsePoster( fetchData.result.url );
										},
									},
									__(
										'Use as poster',
										'insight-video-player'
									)
							  )
							: null
				  )
				: null
		);
	}

	function Edit( props ) {
		var attributes = props.attributes;
		var setAttributes = props.setAttributes;
		var videoSource = 'url';
		var videoKey = attributes.dvbVideoKey || '';
		var videoUrl = attributes.dvbVideoUrl || '';
		var posterSource = normalizePosterSource( attributes.dvbPosterSource || 'default' );
		if ( posterSource === 'field' || posterSource === 'hidden' ) {
			posterSource = 'default';
		}
		var posterKey = attributes.dvbPosterKey || '';
		var posterUrl = attributes.dvbPosterUrl || '';
		var posterAspectRatio = attributes.dvbPosterAspectRatio || '16-9';
		var posterBorderRadius = attributes.dvbPosterBorderRadius || 0;
		var posterLogoUrl = attributes.dvbPosterLogoUrl || '';
		var posterLogoMaxWidth = attributes.dvbPosterLogoMaxWidth || 80;
		var posterLogoPosition = attributes.dvbPosterLogoPosition || 'top-left';
		var openWithClass = attributes.dvbOpenWithClass === true;
		var triggerClass = attributes.dvbTriggerClass || '';
		var accessibleAbout = attributes.dvbAccessibleAbout || '';
		var schemaDescription = attributes.dvbSchemaDescription || '';
		var playIconColor = attributes.dvbPlayIconColor || DEFAULT_PLAY_ICON_COLOR;
		var convertHlsToMp4 = attributes.dvbConvertHlsToMp4 === true;
		var useHlsJs = attributes.dvbUseHlsJs === true;
		var autoplay = attributes.dvbAutoplay !== false;
		var contextPostId = props.context && props.context.postId;
		var contextPostType = props.context && props.context.postType;
		var postTitle = useSelect(
			function ( select ) {
				if ( contextPostId ) {
					var postType = contextPostType || 'post';
					var entity = select( 'core' ).getEditedEntityRecord( 'postType', postType, contextPostId );

					if ( entity && entity.title ) {
						return typeof entity.title === 'string' ? entity.title : entity.title.rendered || '';
					}
				}

				if ( select( 'core/editor' ) ) {
					return select( 'core/editor' ).getEditedPostAttribute( 'title' ) || '';
				}

				return '';
			},
			[ contextPostId, contextPostType ]
		);
		var postId = useSelect(
			function ( select ) {
				if ( contextPostId ) {
					return contextPostId;
				}

				if ( select( 'core/editor' ) ) {
					return select( 'core/editor' ).getCurrentPostId() || 0;
				}

				return 0;
			},
			[ contextPostId ]
		);
		var postType = useSelect(
			function ( select ) {
				if ( contextPostType ) {
					return contextPostType;
				}

				if ( select( 'core/editor' ) ) {
					return select( 'core/editor' ).getCurrentPostType() || 'post';
				}

				return 'post';
			},
			[ contextPostType ]
		);
		var accessibleLabel = resolveAccessibleLabel( accessibleAbout, postTitle );
		var blockProps = useBlockProps( { className: 'dvb-block-editor' } );
		var videoPreview = getVideoPreviewLabel( attributes );
		var posterPreview = getPosterPreviewLabel( attributes );
		var videoConfigured = isVideoConfigured( attributes );
		var showPosterImagePreview =
			( posterSource === 'url' || posterSource === 'library' ) && posterUrl;
		var showPlaceholderPreview =
			videoConfigured && posterSource !== 'hidden' && ! showPosterImagePreview;
		var showHiddenPosterPreview = videoConfigured && posterSource === 'hidden';
		var ratioClass = getPosterAspectRatioClass( posterAspectRatio );
		var posterPreviewStyle = getPosterPreviewStyle( playIconColor, posterBorderRadius );

		return createElement(
			Fragment,
			null,
			createElement(
				'div',
				blockProps,
				showPosterImagePreview
					? createElement(
							'div',
							{
								className:
									'dvb-block-editor-preview dvb-block-editor-preview--poster ' +
									ratioClass,
								style: posterPreviewStyle,
							},
							createElement( 'img', {
								className: 'dvb-block-editor-preview__poster-image',
								src: posterUrl,
								alt: '',
							} ),
							createElement( 'span', {
								className: 'dvb-block-editor-preview__play',
								'aria-hidden': 'true',
							} )
					  )
					: showPlaceholderPreview
						? createElement(
								'div',
								{
									className:
										'dvb-block-editor-preview dvb-block-editor-preview--poster dvb-block-editor-preview--placeholder ' +
										ratioClass,
									style: posterPreviewStyle,
								},
								createElement( 'span', {
									className: 'dvb-block-editor-preview__poster-placeholder',
									'aria-hidden': 'true',
								} ),
								createElement( 'span', {
									className: 'dvb-block-editor-preview__play',
									'aria-hidden': 'true',
								} )
						  )
						: showHiddenPosterPreview
							? createElement(
									'div',
									{ className: 'dvb-block-editor-preview dvb-block-editor-preview--hidden-poster' },
									createElement(
										'p',
										{ className: 'dvb-block-editor-preview__hint' },
										openWithClass && triggerClass
											? sprintf(
													/* translators: %s: CSS class name */
													__(
														'No poster on the page. Add class "%s" to a button, image, or text block to open the video popup.',
														'insight-video-player'
													),
													triggerClass
											  )
											: __(
													'No poster on the page. The video still opens from this block.',
													'insight-video-player'
											  )
									)
							  )
							: createElement(
							'div',
							{ className: 'dvb-block-editor-preview' },
							createElement( 'span', { className: 'dvb-block-editor-preview__icon dashicons dashicons-video-alt3' } ),
							createElement(
								'p',
								{ className: 'dvb-block-editor-preview__title' },
								__( 'Insight Video Player', 'insight-video-player' )
							),
							videoConfigured
								? createElement(
										'p',
										{ className: 'dvb-block-editor-preview__meta' },
										videoSource === 'url'
											? __( 'Video URL:', 'insight-video-player' )
											: __( 'Video field:', 'insight-video-player' ),
										' ',
										videoSource === 'url'
											? createElement( 'span', null, videoPreview )
											: createElement( 'code', null, videoPreview )
								  )
								: createElement(
										'p',
										{ className: 'dvb-block-editor-preview__hint' },
										__( 'Set a video source in the block settings →', 'insight-video-player' )
								  ),
							posterPreview
								? createElement(
										'p',
										{ className: 'dvb-block-editor-preview__meta' },
										posterSource === 'url' || posterSource === 'library'
											? __( 'Poster URL:', 'insight-video-player' )
											: posterSource === 'field'
												? __( 'Poster field:', 'insight-video-player' )
												: __( 'Poster:', 'insight-video-player' ),
										' ',
										posterSource === 'url' || posterSource === 'library'
											? createElement( 'span', null, posterPreview )
											: posterSource === 'field'
												? createElement( 'code', null, posterPreview )
												: createElement( 'span', null, posterPreview )
								  )
								: null,
							createElement(
								'p',
								{ className: 'dvb-block-editor-preview__meta' },
								__( 'Accessible label:', 'insight-video-player' ) + ' ',
								createElement( 'span', null, accessibleLabel )
							)
					  )
			),
			createElement(
				InspectorControls,
				null,
				createElement(
					PanelBody,
					{
						title: __( 'Video source', 'insight-video-player' ),
						initialOpen: true,
					},
					createElement( RadioControl, {
						label: __( 'How should the video URL be loaded?', 'insight-video-player' ),
						selected: videoSource,
						options: [
							{
								label: __( 'Direct URL', 'insight-video-player' ),
								value: 'url',
							},
						],
						onChange: function ( value ) {
							setAttributes( { dvbVideoSource: value } );
						},
					} ),
					createElement(
								Fragment,
								null,
								createElement( MediaUrlControl, {
									label: __( 'Video URL', 'insight-video-player' ),
									help: __(
										'Direct MP4/WebM file URL or oEmbed URL (YouTube, Vimeo, Livid, Bunny, Gumlet, etc.).',
										'insight-video-player'
									),
									value: videoUrl,
									allowedTypes: [ 'video' ],
									placeholder: 'https://',
									onChange: function ( value ) {
										setAttributes( { dvbVideoUrl: value.trim() } );
									},
								} ),
								createElement( HlsJsControl, {
									videoSource: 'url',
									videoUrl: videoUrl,
									convertEnabled: false,
									useHlsJs: useHlsJs,
									onChange: function ( value ) {
										setAttributes( { dvbUseHlsJs: value } );
									},
								} )
						  )
				),
				createElement(
					PanelBody,
					{
						title: __( 'Poster source', 'insight-video-player' ),
						initialOpen: false,
					},
					createElement( RadioControl, {
						label: __( 'How should the poster image be loaded?', 'insight-video-player' ),
						selected: posterSource,
						options: [
							{
								label: __( 'Direct URL', 'insight-video-player' ),
								value: 'url',
							},
							{
								label: __( 'Media Library', 'insight-video-player' ),
								value: 'library',
							},
							{
								label: __( 'Default simple poster', 'insight-video-player' ),
								value: 'default',
							},
						],
						onChange: function ( value ) {
							setAttributes( { dvbPosterSource: value } );
						},
					} ),
					createElement( FetchVideoPosterControl, {
						videoSource: 'url',
						videoUrl: videoUrl,
						videoKey: '',
						postId: postId,
						onUsePoster: function ( url ) {
							setAttributes( {
								dvbPosterSource: 'library',
								dvbPosterUrl: url,
							} );
						},
					} ),
					posterSource === 'url'
						? createElement( MediaUrlControl, {
								label: __( 'Poster URL', 'insight-video-player' ),
								help: __(
									'Optional poster image. Clicking it opens the video in a popup.',
									'insight-video-player'
								),
								value: posterUrl,
								allowedTypes: [ 'image' ],
								placeholder: 'https://',
								showMediaButton: false,
								onChange: function ( value ) {
									setAttributes( { dvbPosterUrl: value.trim() } );
								},
						  } )
						: null,
					posterSource === 'library'
						? createElement( MediaUrlControl, {
								label: __( 'Poster image', 'insight-video-player' ),
								help: __(
									'Choose a poster image from the Media Library. Clicking it opens the video in a popup.',
									'insight-video-player'
								),
								value: posterUrl,
								allowedTypes: [ 'image' ],
								showTextField: false,
								onChange: function ( value ) {
									setAttributes( { dvbPosterUrl: value.trim() } );
								},
						  } )
						: null,
					posterSource !== 'hidden'
						? createElement( SelectControl, {
								label: __( 'Poster aspect ratio', 'insight-video-player' ),
								help: __(
									'Shape of the poster on the page. The video popup keeps its own proportions.',
									'insight-video-player'
								),
								value: posterAspectRatio,
								options: [
									{ label: '16:9', value: '16-9' },
									{ label: '4:3', value: '4-3' },
									{ label: '1:1', value: '1-1' },
									{ label: '3:4', value: '3-4' },
									{ label: '21:9', value: '21-9' },
									{ label: __( 'Circle', 'insight-video-player' ), value: 'circle' },
								],
								onChange: function ( value ) {
									setAttributes( { dvbPosterAspectRatio: value } );
								},
						  } )
						: null,
					posterSource !== 'hidden'
						? createElement( TextControl, {
								label: __( 'Poster corner radius (px)', 'insight-video-player' ),
								help: __(
									'Rounded corners for the poster on the page. Leave at 0 for square corners. Ignored when Circle is selected.',
									'insight-video-player'
								),
								type: 'number',
								min: 0,
								max: 999,
								value: String( posterBorderRadius ),
								onChange: function ( value ) {
									setAttributes( {
										dvbPosterBorderRadius: sanitizePosterBorderRadius( value ),
									} );
								},
						  } )
						: null
				),
				createElement(
					PanelBody,
					{
						title: __( 'Display & accessibility', 'insight-video-player' ),
						initialOpen: false,
					},
					createElement( ResponsivePopupWidthControl, {
						attributes: attributes,
						setAttributes: setAttributes,
					} ),
					createElement( PlayIconColorControl, {
						value: playIconColor,
						onChange: function ( value ) {
							setAttributes( { dvbPlayIconColor: value || DEFAULT_PLAY_ICON_COLOR } );
						},
					} ),
					createElement( ToggleControl, {
						label: __( 'Auto-play in popup', 'insight-video-player' ),
						help: __(
							'Start playback automatically when the visitor opens the video popup.',
							'insight-video-player'
						),
						checked: autoplay,
						onChange: function ( value ) {
							setAttributes( { dvbAutoplay: value } );
						},
					} ),
					createElement( TextControl, {
						label: __( 'Accessibility text (optional)', 'insight-video-player' ),
						help: accessibleAbout
							? sprintf(
									/* translators: %s: resolved accessible label */
									__( 'Overrides the post title. Current label: "%s". Used for the accessible name of the video.', 'insight-video-player' ),
									accessibleLabel
							  )
							: postTitle
								? sprintf(
										/* translators: 1: post title, 2: resolved accessible label */
										__( 'Leave empty to use the post title ("%1$s"). Current label: "%2$s". Used for the accessible name of the video.', 'insight-video-player' ),
										postTitle,
										accessibleLabel
								  )
								: __(
										'Leave empty to use the post title. Used for the accessible name of the video.',
										'insight-video-player'
								  ),
						value: accessibleAbout,
						onChange: function ( value ) {
							setAttributes( { dvbAccessibleAbout: value } );
						},
						placeholder: postTitle || __( 'this post', 'insight-video-player' ),
					} ),
				)
			)
		);
	}

	addFilter( 'blocks.registerBlockType', 'dynamic-video-block/player-keywords', function ( settings, name ) {
		if ( name !== BLOCK_NAME ) {
			return settings;
		}

		settings.keywords = BLOCK_KEYWORDS.slice();

		return settings;
	} );

	registerBlockType( BLOCK_NAME, {
		apiVersion: 3,
		title: __( 'Insight Video Player', 'insight-video-player' ),
		description: __( 'Video from a direct URL — MP4, WebM, or oEmbed with optional poster popup.', 'insight-video-player' ),
		category: 'wpinsight',
		icon: 'video-alt3',
		keywords: BLOCK_KEYWORDS,
		edit: Edit,
		save: function () {
			return null;
		},
	} );
} )(
	window.wp && window.wp.blocks,
	window.wp && window.wp.blockEditor,
	window.wp && window.wp.components,
	window.wp && window.wp.element,
	window.wp && window.wp.i18n,
	window.wp && window.wp.data,
	window.wp && window.wp.hooks
);

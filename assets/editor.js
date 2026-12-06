( function () {
	'use strict';

	/**
	 * Legacy: extends core/video for sites that still use the Video block.
	 * Prefer the "Dynamic Video" block to avoid theme/builder conflicts.
	 */
	var addFilter = wp.hooks.addFilter;
	var createHigherOrderComponent = wp.compose.createHigherOrderComponent;
	var Fragment = wp.element.Fragment;
	var createElement = wp.element.createElement;
	var useState = wp.element.useState;
	var useEffect = wp.element.useEffect;
	var InspectorControls = wp.blockEditor.InspectorControls;
	var PanelBody = wp.components.PanelBody;
	var TextControl = wp.components.TextControl;
	var TextareaControl = wp.components.TextareaControl;
	var SelectControl = wp.components.SelectControl;
	var Button = wp.components.Button;
	var ToggleControl = wp.components.ToggleControl;
	var __ = wp.i18n.__;
	var sprintf = wp.i18n.sprintf;
	var useSelect = wp.data.useSelect;

	var LEGACY_BLOCK = 'core/video';
	var DEFAULT_POPUP_WIDTH = 720;
	var MIN_POPUP_WIDTH = 320;
	var MAX_POPUP_WIDTH = 1920;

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

	addFilter( 'blocks.registerBlockType', 'dynamic-video-block/legacy-video-attributes', function ( settings, name ) {
		if ( name !== LEGACY_BLOCK ) {
			return settings;
		}

		settings.attributes = Object.assign( {}, settings.attributes, {
			dvbVideoKey: { type: 'string', default: '' },
			dvbPosterKey: { type: 'string', default: '' },
			dvbPopupWidth: { type: 'number', default: DEFAULT_POPUP_WIDTH },
			dvbPopupWidthTablet: { type: 'string', default: 'inherit' },
			dvbPopupWidthMobile: { type: 'string', default: 'inherit' },
			dvbPopupWidthTabletUnit: { type: 'string', default: '%' },
			dvbPopupWidthMobileUnit: { type: 'string', default: '%' },
			dvbAccessibleAbout: { type: 'string', default: '' },
			dvbSchemaDescription: { type: 'string', default: '' },
			dvbVideoSource: { type: 'string', default: 'url' },
			dvbVideoUrl: { type: 'string', default: '' },
			dvbPosterSource: { type: 'string', default: 'default' },
			dvbPosterUrl: { type: 'string', default: '' },
			dvbPosterLogoUrl: { type: 'string', default: '' },
			dvbOpenWithClass: { type: 'boolean', default: false },
			dvbTriggerClass: { type: 'string', default: '' },
			dvbAutoplay: { type: 'boolean', default: true },
		} );

		return settings;
	} );

	var withLegacyControls = createHigherOrderComponent( function ( BlockEdit ) {
		return function ( props ) {
			if ( props.name !== LEGACY_BLOCK ) {
				return createElement( BlockEdit, props );
			}

			var attributes = props.attributes;
			var accessibleAbout = attributes.dvbAccessibleAbout || '';
			var postTitle = useSelect( function ( select ) {
				if ( select( 'core/editor' ) ) {
					return select( 'core/editor' ).getEditedPostAttribute( 'title' ) || '';
				}

				return '';
			}, [] );
			var postType = useSelect( function ( select ) {
				if ( select( 'core/editor' ) ) {
					return select( 'core/editor' ).getCurrentPostType() || 'post';
				}

				return 'post';
			}, [] );
			var accessibleSubject = accessibleAbout || postTitle || '';
			var accessibleLabel = accessibleSubject
				? sprintf(
						/* translators: %s: video subject — post title or custom text */
						__( 'Play video about %s', 'insight-video-player' ),
						accessibleSubject
				  )
				: __( 'Play video', 'insight-video-player' );

			return createElement(
				Fragment,
				null,
				createElement( BlockEdit, props ),
				createElement(
					InspectorControls,
					null,
					createElement(
						PanelBody,
						{ title: __( 'Dynamic Video (legacy)', 'insight-video-player' ), initialOpen: false },
						createElement(
							'p',
							{ className: 'dvb-panel-description' },
							__(
								'Prefer the "Dynamic Video" block instead — it avoids conflicts with themes like Twentig.',
								'insight-video-player'
							)
						),
						createElement( TextControl, {
							label: __( 'Video URL', 'insight-video-player' ),
							help: __(
								'Direct MP4/WebM file URL or oEmbed URL (YouTube, Vimeo, Livid, Bunny, Gumlet, etc.).',
								'insight-video-player'
							),
							value: attributes.dvbVideoUrl || '',
							onChange: function ( value ) {
								props.setAttributes( { dvbVideoSource: 'url', dvbVideoUrl: value.trim() } );
							},
							placeholder: 'https://',
						} ),
						createElement( ResponsivePopupWidthControl, {
							attributes: attributes,
							setAttributes: props.setAttributes,
						} ),
						createElement( ToggleControl, {
							label: __( 'Auto-play in popup', 'insight-video-player' ),
							help: __(
								'Start playback automatically when the visitor opens the video popup.',
								'insight-video-player'
							),
							checked: attributes.dvbAutoplay !== false,
							onChange: function ( value ) {
								props.setAttributes( { dvbAutoplay: value } );
							},
						} ),
						createElement( TextControl, {
							label: __( 'Accessibility text (optional)', 'insight-video-player' ),
							help: accessibleAbout
								? sprintf(
										/* translators: %s: resolved accessible label */
										__( 'Overrides the post title. Current label: "%s".', 'insight-video-player' ),
										accessibleLabel
								  )
								: postTitle
									? sprintf(
											/* translators: 1: post title, 2: resolved accessible label */
											__( 'Leave empty to use the post title ("%1$s"). Current label: "%2$s".', 'insight-video-player' ),
											postTitle,
											accessibleLabel
									  )
									: __(
											'Leave empty to use the post title.',
											'insight-video-player'
									  ),
							value: accessibleAbout,
							onChange: function ( value ) {
								props.setAttributes( { dvbAccessibleAbout: value } );
							},
							placeholder: postTitle || __( 'this post', 'insight-video-player' ),
						} )
					)
				)
			);
		};
	}, 'withLegacyControls' );

	addFilter( 'editor.BlockEdit', 'dynamic-video-block/legacy-video-controls', withLegacyControls );
} )();

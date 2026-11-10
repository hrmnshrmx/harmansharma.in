/***************************************************
==================== JS INDEX ======================
****************************************************
// Lenis Scroll Js
// Stacking Cards Js
// Sticky Header Js
// Hamburger Menu Js
// OnePage Active Js
// Testimonial Carousel Js
// Post Carousel Js
// Accordion Js
// Brand Slider Js
// Nice Select Js
// All Popup Js
// WoW Js
// Preloader Js
// Services Hover Js
// Portfolio Filter Js
// Portfolio Carousel Js
// Fun Fact Js
// Anim Js
// Contact Form Js

****************************************************/

(function ($) {
	"use strict";
	

	// Lenis Scroll Js
	// Slightly softer interpolation than the default (0.1) for a calmer glide; touch keeps native scrolling.
	// Only for mouse/trackpad users: phones and tablets already scroll natively and
	// smoothly, and running Lenis there costs work on every animation frame.
	if (window.Lenis && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
		const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 });

		if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
		gsap.ticker.add(time => {
			lenis.raf(time * 1000);
		});
		gsap.ticker.lagSmoothing(0);
	}

	var windowSize = $(window).width();

	$(window).on("load resize", function () {
		if (windowSize > 991) {
			// Stacking Cards Js
			const cards = document.querySelectorAll(".stack-item");
			const stickySpace = document.querySelector(".stack-offset");
			const animation = gsap.timeline();
			let cardHeight;
			// (needs ScrollTrigger.min.js, which pages only include if they use stacking cards)
			if (window.ScrollTrigger && document.querySelector(".stack-item")) {
				function initCards() {
					animation.clear();
					cardHeight = cards[0].offsetHeight;
					//console.log("initCards()", cardHeight);
					cards.forEach((card, index) => {
						if (index > 0) {
							gsap.set(card, { y: index * cardHeight });
							animation.to(
								card,
								{ y: 0, duration: index * 0.5, ease: "none" },
								0
							);
						}
					});
				}
				initCards();
				ScrollTrigger.create({
					trigger: ".stack-wrapper",
					start: "top top",
					pin: true,
					end: () =>
						`+=${cards.length * cardHeight + stickySpace.offsetHeight}`,
					scrub: true,
					animation: animation,
					// markers: true,
					invalidateOnRefresh: true,
				});
				ScrollTrigger.addEventListener("refreshInit", initCards);
			}
		}
	});

	// Data Js
	$("[data-bg-image]").each(function () {
		$(this).css(
			"background-image",
			"url(" + $(this).attr("data-bg-image") + ")"
		);
	});

	$("[data-bg-color]").each(function () {
		$(this).css("background-color", $(this).attr("data-bg-color"));
	});

	$(document).ready(function ($) {
		// Sticky Header Js
		// Same rules as before, but checked once per animation frame and the DOM is only
		// touched when the state actually changes (no layout work on every scroll event).
		var lastScrollTop = 0;
		var stickyHeader = document.querySelector(".hs-header-area.header-sticky");
		var headerState = stickyHeader ? (stickyHeader.classList.contains("sticky") ? "sticky" : (stickyHeader.classList.contains("sticky-out") ? "out" : "none")) : "none";
		var headerTicking = false;
		function setHeaderState(state) {
			if (!stickyHeader || state === headerState) return;
			headerState = state;
			if (state === "sticky") document.documentElement.classList.add("hs-sticky-ready");
			stickyHeader.classList.toggle("sticky", state === "sticky");
			stickyHeader.classList.toggle("sticky-out", state === "out");
		}
		function updateStickyHeader() {
			headerTicking = false;
			var scroll = window.pageYOffset || document.documentElement.scrollTop;
			if (scroll > 300) {
				setHeaderState("sticky");
			} else if (scroll < lastScrollTop) {
				if (scroll < 500) setHeaderState("out");
			} else if (headerState === "sticky") {
				setHeaderState("none");
			}
			lastScrollTop = scroll;
		}
		window.addEventListener("scroll", function () {
			if (!headerTicking) { headerTicking = true; requestAnimationFrame(updateStickyHeader); }
		}, { passive: true });

		

		// Hamburger Menu Js
		$(document).on("click", ".menu-bar", function () {
			$(".menu-bar").toggleClass("menu-bar-toggeled");
			$(".mobile-menu").toggleClass("opened");
			$("body").toggleClass("overflow-hidden");
		});

		$(document).on(
			"click",
			".mobile-menu ul li a:not(.mean-expand)",
			function () {
				$(".menu-bar").removeClass("menu-bar-toggeled");
				$(".mobile-menu").removeClass("opened");
				$("body").removeClass("overflow-hidden");
			}
		);

		// Gallery plugins (Isotope grid, Owl carousels, Magnific popups).
		// On the home page their scripts are not in the HTML: they are downloaded once the
		// page has finished loading (or straight away if a popup link is clicked first),
		// so they don't slow down the first load.
		var popupOptions = {
			type: "inline",
			fixedContentPos: false,
			fixedBgPos: true,
			overflowY: "auto",
			closeBtnInside: true,
			preloader: false,
			midClick: true,
			removalDelay: 300,
			mainClass: "popup-mfp",
		};
		function initGalleryPlugins() {
			// Portfolio Filter Js
			if ($.fn.imagesLoaded && $.fn.isotope && $(".portfolio-box").length) $(".portfolio-box").imagesLoaded(function () {
				var $grid = $(".portfolio-box").isotope({
					// options
					masonry: {
						columnWidth: ".portfolio-box .portfolio-sizer",
						gutter: ".portfolio-box .gutter-sizer",
					},
					itemSelector: ".portfolio-box .portfolio-item",
					percentPosition: true,
				});

				// filter items on button click
				$(".filter-button-group").on("click", "button", function () {
					$(".filter-button-group button").removeClass("active");
					$(this).addClass("active");

					var filterValue = $(this).attr("data-filter");
					$grid.isotope({ filter: filterValue });
				});
			});

			// Portfolio Carousel Js
			if ($.fn.owlCarousel && $(".portfolio_gallery.owl-carousel").length) $(".portfolio_gallery.owl-carousel").owlCarousel({
				items: 2,
				loop: true,
				lazyLoad: true,
				center: true,
				// autoWidth: true,
				autoplayHoverPause: true,
				autoplay: false,
				autoplayTimeout: 5000,
				smartSpeed: 800,
				margin: 30,
				nav: false,
				dots: true,
				responsive: {
					// breakpoint from 0 up
					0: {
						items: 1,
						margin: 0,
					},
					// breakpoint from 768 up
					768: {
						items: 2,
						margin: 20,
					},
					992: {
						items: 2,
						margin: 30,
					},
				},
			});

			// Testimonial Carousel Js
			if ($.fn.owlCarousel && $(".testimonial-carousel.owl-carousel").length) $(".testimonial-carousel.owl-carousel").owlCarousel({
				loop: true,
				margin: 30,
				nav: false,
				dots: true,
				autoplay: false,
				active: true,
				smartSpeed: 1000,
				autoplayTimeout: 7000,
				responsive: {
					0: {
						items: 1,
					},
					600: {
						items: 2,
					},
					1000: {
						items: 2,
					},
				},
			});

			// Post Carousel Js
			if ($.fn.owlCarousel && $(".hs-post__gallery.owl-carousel").length) $(".hs-post__gallery.owl-carousel").owlCarousel({
				items: 1,
				loop: true,
				margin: 30,
				dots: false,
				nav: true,
				navText: [
					'<i class="fal fa-arrow-left"></i>',
					'<i class="fal fa-arrow-right"></i>',
				],
				autoplay: false,
				smartSpeed: 1000,
				autoplayTimeout: 3000,
			});

			if ($.fn.magnificPopup && $(".modal-popup").length) $(".modal-popup").magnificPopup(popupOptions);
		}

		var GALLERY_SCRIPTS = ["/js/owl.carousel.min.js", "/js/imagesloaded-pkgd.js", "/js/isotope.pkgd.min.js", "/js/magnific-popup.js"];
		var galleryState = 0, pendingPopup = null; // 0 = not requested, 1 = loading, 2 = ready
		function loadGalleryPlugins() {
			if (galleryState) return;
			galleryState = 1;
			var left = GALLERY_SCRIPTS.length;
			GALLERY_SCRIPTS.forEach(function (src) {
				var s = document.createElement("script");
				s.src = src;
				s.async = false; // run in this order
				s.onload = s.onerror = function () {
					if (--left) return;
					galleryState = 2;
					initGalleryPlugins();
					if (pendingPopup && $.magnificPopup) $.magnificPopup.open($.extend({ items: { src: pendingPopup } }, popupOptions));
				};
				document.body.appendChild(s);
			});
		}
		if (document.body.getAttribute("data-page") === "home" && !$.fn.magnificPopup) {
			$(document).on("click", ".modal-popup", function (e) {
				if (galleryState === 2) return;
				e.preventDefault();
				pendingPopup = $(this).attr("data-mfp-src") || $(this).attr("href");
				loadGalleryPlugins();
			});
			var startGallery = function () {
				if ("requestIdleCallback" in window) requestIdleCallback(loadGalleryPlugins, { timeout: 2000 });
				else setTimeout(loadGalleryPlugins, 200);
			};
			if (document.readyState === "complete") startGallery();
			else $(window).on("load", startGallery);
		} else {
			initGalleryPlugins();
		}

		// Accordion Js
		if ($(".accordion-item").length > 0) {
			$(".accordion-item .faq-title").on("click", function () {
				if ($(this).parent().hasClass("active")) {
					$(this).parent().removeClass("active");
				} else {
					$(this).parent().siblings().removeClass("active");
					$(this).parent().addClass("active");
				}
			});
		}

		// Brand Slider Js
		if ($(".brand-slider").length > 0 && window.Swiper) {
			var brand = new Swiper(".brand-slider", {
				slidesPerView: 6,
				spaceBetween: 30,
				loop: false,
				breakpoints: {
					320: {
						slidesPerView: 2,
					},
					576: {
						slidesPerView: 3,
					},
					640: {
						slidesPerView: 3,
					},
					768: {
						slidesPerView: 4,
					},
					992: {
						slidesPerView: 5,
					},
					1024: {
						slidesPerView: 6,
					},
				},
			});
		}

		// Nice Select Js
		if ($.fn.niceSelect && $("select").length) $("select").niceSelect();

		// All Popup Js
		if ($(".popup_video").length > 0 && $.fn.lightcase) {
			$(`.popup_video`).lightcase({
				transition: "elastic",
				showSequenceInfo: false,
				slideshow: false,
				swipe: true,
				showTitle: false,
				showCaption: false,
				controls: true,
			});
		}

	});

	// Intro (WOW + preloader) starts as soon as the DOM is ready instead of
	// waiting for window "load" (every image, font and third-party script),
	// which kept the loading screen up for several seconds.
	var introStarted = false;
	function startIntro() {
		if (introStarted) return;
		introStarted = true;
		// Reveal the hero (kept hidden under the loading screen until now; see home-refine.css)
		document.documentElement.classList.add("hs-intro");
		// WoW Js
		if (window.WOW) new WOW({
			boxClass: "wow", // default
			animateClass: "animated", // default
			offset: 100, // default
			mobile: true, // default
			live: true, // default
		}).init();

		// Preloader Js
		const svg = document.getElementById("preloaderSvg");
		const svgText = document.querySelector(
			".hero-section .intro_text svg text"
		);
		const tl = gsap.timeline({
			onComplete: startStrokeAnimation,
		});
		const curve = "M0 502S175 272 500 272s500 230 500 230V0H0Z";
		const flat = "M0 2S175 1 500 1s500 1 500 1V0H0Z";

		tl.to(".preloader-heading .load-text , .preloader-heading .cont", {
			duration: 0.1,
			y: -100,
			opacity: 0,
		});
		tl.to(svg, {
			duration: 0.12,
			attr: { d: curve },
			ease: "power2.easeIn",
		}).to(svg, {
			duration: 0.12,
			attr: { d: flat },
			ease: "power2.easeOut",
		});
		tl.to(".preloader", {
			duration: 0.16,
			y: -1500,
			ease: "power2.easeIn",
		});
		tl.to(".preloader", {
			duration: 0,
			zIndex: -1,
			display: "none",
		});

		function startStrokeAnimation() {
			if (svgText) {
				// Add a class or directly apply styles to trigger the stroke animation
				svgText.classList.add("animate-stroke");
				if (svgText.ownerSVGElement) svgText.ownerSVGElement.classList.add("is-on");
			}
		}
	}
	$(startIntro);

	$(window).on("load", function () {
		startIntro();
		
		// Services Hover Js
		function service_animation() {
			var active_bg = $(".services-widget .active-bg");
			var element = $(".services-widget .current");
			$(".services-widget .service-item").on("mouseenter", function () {
				var e = $(this);
				activeService(active_bg, e);
			});
			$(".services-widget").on("mouseleave", function () {
				element = $(".services-widget .current");
				activeService(active_bg, element);
				element.closest(".service-item").siblings().removeClass("mleave");
			});
			activeService(active_bg, element);
		}
		service_animation();

		function activeService(active_bg, e) {
			if (!e.length) {
				return false;
			}
			var topOff = e.offset().top;
			var height = e.outerHeight();
			var menuTop = $(".services-widget").offset().top;
			e.closest(".service-item").removeClass("mleave");
			e.closest(".service-item").siblings().addClass("mleave");
			active_bg.css({ 
                top: topOff - menuTop + "px", 
                height: height + "px",
                "border-radius": "15px"
            });
		}

		$(".services-widget .service-item").on("click", function () {
			$(".services-widget .service-item").removeClass("current");
			$(this).addClass("current");
		});

		// Portfolio Filter Js
		function filter_animation() {
			var active_bg = $(".portfolio-filter .button-group .active-bg");
			var element = $(".portfolio-filter .button-group .active");
			$(".portfolio-filter .button-group button").on("click", function () {
				var e = $(this);
				activeFilterBtn(active_bg, e);
			});
			activeFilterBtn(active_bg, element);
		}
		filter_animation();

		function activeFilterBtn(active_bg, e) {
			if (!e.length) {
				return false;
			}
			var leftOff = e.offset().left;
			var width = e.outerWidth();
			var menuLeft = $(".portfolio-filter .button-group").offset().left;
			e.siblings().removeClass("active");
			e.closest("button")
				.siblings()
				.addClass(".portfolio-filter .button-group");
			active_bg.css({ left: leftOff - menuLeft + "px", width: width + "px" });
		}

		// Dynamic experience counter (years.months since a start date)
		// Reads data-since="YYYY-MM" and sets data-count to "years.months",
		// where the month digit is capped at 9 and resets on each full year.
		$(".odometer[data-since]").each(function () {
			var since = ($(this).attr("data-since") || "").split("-");
			var startYear = parseInt(since[0], 10);
			var startMonth = parseInt(since[1], 10); // 1-12
			if (!startYear || !startMonth) {
				return;
			}
			var now = new Date();
			var totalMonths =
				(now.getFullYear() - startYear) * 12 +
				(now.getMonth() + 1 - startMonth);
			if (totalMonths < 0) {
				totalMonths = 0;
			}
			var years = Math.floor(totalMonths / 12);
			var months = Math.min(totalMonths % 12, 9);
			$(this).attr("data-count", months > 0 ? years + "." + months : years);
		});

		// Fun Fact Js
		if ($(".odometer").length > 0 && $.fn.appear) {
			$(".odometer").appear(function () {
				var odo = $(".odometer");
				odo.each(function () {
					var countNumber = $(this).attr("data-count");
					$(this).html(countNumber);
				});
			});
		}

		// Anim Js
		const target = document.getElementById("anim");
		function splitTextToSpans(targetElement) {
			if (targetElement) {
				const text = targetElement.textContent;
				targetElement.innerHTML = "";
				for (let character of text) {
					const span = document.createElement("span");
					if (character === " ") {
						span.innerHTML = "&nbsp;";
					} else {
						span.textContent = character;
					}
					targetElement.appendChild(span);
				}
			}
		}
		splitTextToSpans(target);

		// Contact Form Js
		if ($("#contact-form").length > 0 && $.fn.validate) {
            $("#contact-form").validate({
                rules: {
                    conName: "required",
                    conEmail: {
                        required: true,
                        email: true,
                    },
                    "g-recaptcha-response": {
                        required: true
                    }
                },
                messages: {
                    conName: "Enter your name.",
                    conEmail: "Enter a valid email.",
                    "g-recaptcha-response": "Please verify that you are not a robot."
                },
                submitHandler: function (form) {
                    // Bootstrap's JS (80 KB) is only needed for the success/error popup,
                    // so it is downloaded the first time the form is sent, not on page load.
                    function showModal(sel) {
                        if ($.fn.modal) return $(sel).modal("show");
                        var s = document.createElement("script");
                        s.src = "/js/bootstrap.bundle.min.js";
                        s.onload = function () { $(sel).modal("show"); };
                        document.body.appendChild(s);
                    }
                    // start ajax request
                    $.ajax({
                        type: "POST",
                        url: "/api/contact",
                        data: $("#contact-form").serialize(),
                        cache: false,
                        success: function (data) {
                            if (data == "Y") {
                                showModal("#message_sent");
                                $("#contact-form").trigger("reset");
                            } else if(data == "nc") {
                                $("#message_fail .modal-body").html("<p>Please Confirm Captcha !!</p>");
                                showModal("#message_fail");
                            } else {
                                showModal("#message_fail");
                            }
                        },
                    });
                },
            });
        }
	});
})(jQuery);
(function(){
  const musicBtn = document.getElementById('music-toggle');
  const audio = document.getElementById('bg-music');
  if (!musicBtn || !audio) return;
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const eqBars = document.getElementById('eq-bars');
  // The 5 MB track is only requested when the visitor presses play.
  let isPlaying = false;
  musicBtn.addEventListener('click', () => {
    if (!audio.getAttribute('src')) audio.src = '/assets/music/akhar-ag.mp3';
    if (!isPlaying) {
      audio.play().catch(() => {});
      musicBtn.classList.add('playing');
      if (eqBars) eqBars.classList.add('active');
      if (iconPlay) iconPlay.style.display = 'none';
      if (iconPause) iconPause.style.display = 'block';
      musicBtn.setAttribute('aria-label', 'Pause music');
    } else {
      audio.pause();
      musicBtn.classList.remove('playing');
      if (eqBars) eqBars.classList.remove('active');
      if (iconPlay) iconPlay.style.display = 'block';
      if (iconPause) iconPause.style.display = 'none';
      musicBtn.setAttribute('aria-label', 'Play music');
    }
    isPlaying = !isPlaying;
  });
})();
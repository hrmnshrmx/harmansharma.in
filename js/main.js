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
		(function raf(time) {
			lenis.raf(time);
			requestAnimationFrame(raf);
		})(performance.now());
	}

	var windowSize = null;

	$(window).on("load resize", function () {
		if (!window.gsap || !window.ScrollTrigger) return;
		// Measured here, not while the page is still being read (that forced an early full layout).
		if (windowSize === null) windowSize = $(window).width();
		if (windowSize > 991) {
			// Stacking Cards Js (needs gsap.min.js + ScrollTrigger.min.js on the page)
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
		var portfolioGalleryOptions = {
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
		};
		function initPortfolioGalleries($els) {
			if ($.fn.owlCarousel && $els.length) $els.not(".owl-loaded").owlCarousel(portfolioGalleryOptions);
		}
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
			callbacks: {
				// Put the close button first in the card so it can stay pinned at the top
				// while the popup scrolls (css/popup.css), and give it a proper label.
				open: function () {
					var $c = this.content;
					if (!$c) return;
					var $x = $c.find(".mfp-close").first();
					if ($x.length) $c.prepend($x.attr("aria-label", "Close"));
					// Screenshot carousels inside popups are set up the first time their popup
					// opens (see initPortfolioGalleries), when they're visible and can be measured.
					initPortfolioGalleries($c.find(".portfolio_gallery.owl-carousel"));
				},
			},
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

			// Portfolio Carousel Js: only the ones already on the page. Those inside hidden
			// popups wait until their popup opens; set up while hidden, each one would make
			// Owl check every 500ms, forever, whether it had become visible.
			initPortfolioGalleries($(".portfolio_gallery.owl-carousel").filter(function () {
				return !$(this).closest(".mfp-hide").length;
			}));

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

		var GALLERY_SCRIPTS = ["/js/owl.carousel.min.js", "/js/imagesloaded-pkgd.min.js", "/js/isotope.pkgd.min.js", "/js/magnific-popup.js"];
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
		if (window.WOW) {
			// Same check as WOW's own, but a section that is entirely below the screen is
			// ruled out by its own position, without measuring everything inside it.
			const isVisible = WOW.prototype.isVisible;
			WOW.prototype.isVisible = function (box) {
				const section = box.closest("#content > section, .hs-sv > section");
				if (section && section !== box && section.getBoundingClientRect().top > window.innerHeight + 300) return false;
				return isVisible.call(this, box);
			};
			// WOW asks the browser for each box's animation name and then writes its style, one
			// box after the other, so the page was restyled once per box. In animate.css the
			// name is the class itself (.fadeInUp runs "fadeInUp"), so take it from there.
			const animationName = WOW.prototype.animationName;
			WOW.prototype.animationName = function (box) {
				const known = String(box.className).match(/(?:^|\s)(fadeIn(?:Up|Left|Right))(?=\s|$)/);
				return known ? known[1] : animationName.call(this, box);
			};
		}
		if (window.WOW) new WOW({
			boxClass: "wow", // default
			animateClass: "animated", // default
			offset: 100, // default
			mobile: true, // default
			live: true, // default
		}).init();

		// Preloader Js
		// The exit animation now runs from a small script in the footer (includes/footer.html),
		// so it doesn't wait for jQuery and this file to download. This is only the backup.
		if (window.hsIntro) { window.hsIntro(); return; }
		// The exit animation, in plain JS (it used to need the 71 KB GSAP library). Same
		// steps and timings as before; every step uses GSAP's default ease (power1.out),
		// which is what the old code ended up with.
		const svg = document.getElementById("preloaderSvg");
		const svgText = document.querySelector(
			".hero-section .intro_text svg text"
		);
		const pre = document.querySelector(".preloader");
		const ease = (t) => 1 - (1 - t) * (1 - t);
		const nums = (d) => d.match(/-?\d*\.?\d+/g).map(Number);
		const pathD = (n) => "M" + n[0] + " " + n[1] + "S" + n[2] + " " + n[3] + " " + n[4] + " " + n[5] +
			"s" + n[6] + " " + n[7] + " " + n[8] + " " + n[9] + "V" + n[10] + "H" + n[11] + "Z";
		const curve = nums("M0 502S175 272 500 272s500 230 500 230V0H0Z");
		const flat = nums("M0 2S175 1 500 1s500 1 500 1V0H0Z");
		const startD = svg ? nums(svg.getAttribute("d")) : null;
		const heading = Array.prototype.slice.call(document.querySelectorAll(".preloader-heading .load-text, .preloader-heading .cont"));
		const headingOpacity = heading.map((el) => parseFloat(getComputedStyle(el).opacity) || 1);
		const lerpD = (from, to, e) => pathD(from.map((v, i) => v + (to[i] - v) * e));
		// One clock, steps back to back exactly like the old GSAP timeline:
		// text 0-100ms, curve 100-220ms, flatten 220-340ms, slide up 340-500ms.
		const seg = (t, a, b) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
		let t0 = null;
		requestAnimationFrame(function frame(now) {
			if (t0 === null) t0 = now;
			const t = now - t0;
			const e1 = seg(t, 0, 100);
			heading.forEach((el, i) => {
				el.style.transform = "translate(0px, " + (-100 * e1) + "px)";
				el.style.opacity = headingOpacity[i] * (1 - e1);
			});
			if (svg && t >= 100) svg.setAttribute("d", t < 220 ? lerpD(startD, curve, seg(t, 100, 220)) : lerpD(curve, flat, seg(t, 220, 340)));
			if (pre && t >= 340) pre.style.transform = "translate(0px, " + (-1500 * seg(t, 340, 500)) + "px)";
			if (t < 500) return requestAnimationFrame(frame);
			if (pre) {
				pre.style.zIndex = -1;
				pre.style.display = "none";
			}
			startStrokeAnimation();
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
		
		// Placing the highlight behind the active item means measuring its section. If that is
		// still below the screen, do it when the browser is idle instead of during the load.
		function whenNear(selector, run) {
			const el = document.querySelector(selector);
			if (!el) return;
			const section = el.closest("#content > section") || el;
			if ("requestIdleCallback" in window && section.getBoundingClientRect().top > window.innerHeight) requestIdleCallback(run, { timeout: 1500 });
			else run();
		}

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
		whenNear(".services-widget", service_animation);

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
		whenNear(".portfolio-filter", filter_animation);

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
		// The homepage loads validate.min.js only when the form gets close (see the loader
		// at the bottom of index.html), so this runs again once that script is in.
		window.hsInitContactForm = function () {
		var $cf = $("#contact-form");
		if (!$cf.length || !$.fn.validate || $cf.data("validator")) return;
            $cf.validate({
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
                    var $form = $(form);
                    var $btn = $form.find('[type="submit"]').first();
                    var label = $btn.html();
                    var name = ($.trim($("#conName").val()) || "").split(/\s+/)[0];
                    var email = $.trim($("#conEmail").val());
                    $btn.prop("disabled", true).attr("aria-busy", "true").html("Sending…");
                    function done() {
                        $btn.prop("disabled", false).removeAttr("aria-busy").html(label);
                        // A used reCAPTCHA token can't be sent again: give a fresh box.
                        try { if (window.grecaptcha) window.grecaptcha.reset(); } catch (e) { /* ignore */ }
                    }
                    $.ajax({
                        type: "POST",
                        url: "/api/contact",
                        data: $form.serialize(),
                        cache: false,
                        timeout: 20000,
                        success: function (data) {
                            done();
                            if (data == "Y") {
                                hsFormPopup("ok", { name: name, email: email });
                                $form.trigger("reset");
                                $form.find("select").niceSelect && $form.find("select").niceSelect("update");
                            } else if (data == "nc") {
                                hsFormPopup("captcha");
                            } else {
                                hsFormPopup("fail");
                            }
                        },
                        error: function () { done(); hsFormPopup("fail"); },
                    });
                },
            });
		};
		window.hsInitContactForm();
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
/* ------------------------------------------------------------------
   Contact form popup (sent / not sent). Self-contained: builds its own
   markup and styles the first time it is used, so nothing loads up front.
------------------------------------------------------------------- */
function hsFormPopup(kind, info) {
  info = info || {};
  var WA = 'https://wa.me/918629061873';
  var esc = function (t) { return String(t || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  if (!document.getElementById('hs-pop-css')) {
    var st = document.createElement('style');
    st.id = 'hs-pop-css';
    st.textContent = [
      '.hs-pop{position:fixed;inset:0;z-index:2147483100;display:grid;place-items:center;padding:20px;background:rgba(8,4,14,.72);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);animation:hsPopFade .25s ease both}',
      '.hs-pop.is-out{animation:hsPopFade .2s ease reverse both}',
      '.hs-pop__card{position:relative;width:100%;max-width:420px;padding:38px 30px 28px;border-radius:24px;text-align:center;color:#ddd;font-family:var(--hs-ff-body,Sora,sans-serif);background:radial-gradient(120% 80% at 50% 0%,rgba(135,80,247,.28),transparent 60%),#140c1c;border:1px solid rgba(135,80,247,.35);box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.04) inset,0 0 60px rgba(135,80,247,.18);animation:hsPopIn .45s cubic-bezier(.2,.9,.3,1.2) both;overflow:hidden}',
      '.hs-pop.is-out .hs-pop__card{animation:hsPopIn .2s ease reverse both}',
      '.hs-pop__x{position:absolute;top:14px;right:14px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.06);color:#c4b5fd;cursor:pointer;display:grid;place-items:center;transition:background .2s,color .2s}',
      '.hs-pop__x:hover{background:rgba(135,80,247,.25);color:#fff}',
      '.hs-pop__icon{width:84px;height:84px;margin:0 auto 20px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#8750f7,#2a1454);box-shadow:0 0 0 8px rgba(135,80,247,.12),0 12px 30px rgba(135,80,247,.45);animation:hsPopPulse 2.4s ease-in-out .6s infinite}',
      '.hs-pop--bad .hs-pop__icon{background:linear-gradient(135deg,#ff5d7a,#5a1430);box-shadow:0 0 0 8px rgba(255,93,122,.12),0 12px 30px rgba(255,93,122,.35);animation:none}',
      '.hs-pop__icon svg{width:42px;height:42px;fill:none;stroke:#fff;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}',
      '.hs-pop__icon path{stroke-dasharray:60;stroke-dashoffset:60;animation:hsPopDraw .5s ease-out .35s forwards}',
      '.hs-pop__title{margin:0 0 10px;font-size:26px;line-height:1.2;font-weight:700;background:linear-gradient(to right,#8750f7,#fff);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}',
      '.hs-pop--bad .hs-pop__title{background:linear-gradient(to right,#ff7a93,#fff);-webkit-background-clip:text;background-clip:text}',
      '.hs-pop__text{margin:0 auto 24px;max-width:320px;font-size:15.5px;line-height:1.6;color:#cfc8dc}',
      '.hs-pop__text strong{color:#fff;font-weight:600}',
      '.hs-pop__actions{display:flex;flex-direction:column;gap:10px}',
      '.hs-pop__btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:14px 22px;border-radius:50px;font-size:15px;font-weight:700;text-decoration:none;cursor:pointer;border:0;transition:transform .2s,box-shadow .2s,background-position .4s}',
      '.hs-pop__btn--main{color:#fff;background-size:200%;background-image:linear-gradient(to right,#8750f7 0%,#2a1454 51%,#8750f7 100%);box-shadow:0 8px 22px rgba(135,80,247,.35)}',
      '.hs-pop__btn--main:hover{background-position:-100%;color:#fff;transform:translateY(-1px)}',
      '.hs-pop__btn--wa{color:#d9fdd3;background:rgba(37,211,102,.1);border:1px solid rgba(37,211,102,.35)}',
      '.hs-pop__btn--wa:hover{background:rgba(37,211,102,.18);color:#fff}',
      '.hs-pop__btn svg{width:18px;height:18px;fill:currentColor}',
      '.hs-pop__btn:focus-visible,.hs-pop__x:focus-visible{outline:3px solid #c7bfff;outline-offset:3px}',
      '.hs-pop__spark{position:absolute;width:7px;height:7px;border-radius:2px;top:96px;left:50%;opacity:0;pointer-events:none;animation:hsSpark .9s ease-out .35s forwards}',
      '@keyframes hsPopFade{from{opacity:0}}',
      '@keyframes hsPopIn{from{opacity:0;transform:translateY(24px) scale(.92)}}',
      '@keyframes hsPopDraw{to{stroke-dashoffset:0}}',
      '@keyframes hsPopPulse{0%,100%{box-shadow:0 0 0 8px rgba(135,80,247,.12),0 12px 30px rgba(135,80,247,.45)}50%{box-shadow:0 0 0 14px rgba(135,80,247,.06),0 12px 34px rgba(135,80,247,.6)}}',
      '@keyframes hsSpark{0%{opacity:1;transform:translate(-50%,-50%) rotate(0)}100%{opacity:0;transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) rotate(220deg)}}',
      '@media (max-width:480px){.hs-pop__card{padding:34px 22px 22px;border-radius:20px}.hs-pop__title{font-size:23px}}',
      '@media (prefers-reduced-motion:reduce){.hs-pop,.hs-pop__card,.hs-pop__icon,.hs-pop__spark{animation:none!important}.hs-pop__spark{display:none}.hs-pop__icon path{animation:none;stroke-dashoffset:0}}',
      'html.light .hs-pop__card,body.light .hs-pop__card{color:#333}'
    ].join('');
    document.head.appendChild(st);
  }
  var ok = kind === 'ok';
  var waIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
  var title, text, actions;
  if (ok) {
    title = (info.name ? 'Thanks, ' + esc(info.name) + '!' : 'Message sent!');
    text = 'Your message is with Harman. You\'ll get a reply within 24 hours' + (info.email ? ' at <strong>' + esc(info.email) + '</strong>' : '') + '.';
    actions = '<button type="button" class="hs-pop__btn hs-pop__btn--main" data-close>Done</button>' +
      '<a class="hs-pop__btn hs-pop__btn--wa" href="' + WA + '" target="_blank" rel="noopener">' + waIcon + 'Need it sooner? WhatsApp</a>';
  } else {
    title = kind === 'captcha' ? 'Almost there' : 'Message not sent';
    text = kind === 'captcha'
      ? 'Please tick <strong>"I\'m not a robot"</strong> and press Send again.'
      : 'Something went wrong on our side. Please try again, or message Harman directly on WhatsApp.';
    actions = '<button type="button" class="hs-pop__btn hs-pop__btn--main" data-close>' + (kind === 'captcha' ? 'OK' : 'Try again') + '</button>' +
      (kind === 'captcha' ? '' : '<a class="hs-pop__btn hs-pop__btn--wa" href="' + WA + '" target="_blank" rel="noopener">' + waIcon + 'WhatsApp Harman</a>');
  }
  var icon = ok
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v6M12 17h.01"/></svg>';
  var sparks = '';
  if (ok) {
    var colors = ['#8750f7', '#c9b2ff', '#4654f9', '#ffffff', '#a855f7'];
    for (var i = 0; i < 14; i++) {
      var a = (i / 14) * Math.PI * 2, d = 70 + (i % 3) * 22;
      sparks += '<i class="hs-pop__spark" style="background:' + colors[i % 5] + ';--x:' + Math.round(Math.cos(a) * d * 1.6) + 'px;--y:' + Math.round(Math.sin(a) * d) + 'px"></i>';
    }
  }
  var prev = document.activeElement;
  var el = document.createElement('div');
  el.className = 'hs-pop' + (ok ? '' : ' hs-pop--bad');
  el.innerHTML = '<div class="hs-pop__card" role="dialog" aria-modal="true" aria-labelledby="hs-pop-t" aria-describedby="hs-pop-d">' + sparks +
    '<button type="button" class="hs-pop__x" data-close aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<div class="hs-pop__icon">' + icon + '</div>' +
    '<h2 class="hs-pop__title" id="hs-pop-t">' + title + '</h2>' +
    '<p class="hs-pop__text" id="hs-pop-d">' + text + '</p>' +
    '<div class="hs-pop__actions">' + actions + '</div></div>';
  function close() {
    document.removeEventListener('keydown', onKey);
    el.classList.add('is-out');
    setTimeout(function () { el.remove(); }, 200);
    if (prev && prev.focus) try { prev.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }
  function onKey(e) {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      var f = el.querySelectorAll('button,a');
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  }
  el.addEventListener('click', function (e) { if (e.target === el || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(el);
  var main = el.querySelector('.hs-pop__btn--main');
  if (main) main.focus({ preventScroll: true });
  if (navigator.vibrate) try { navigator.vibrate(ok ? [12, 60, 18] : 30); } catch (e) { /* ignore */ }
}

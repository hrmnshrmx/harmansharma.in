// Back-to-top button: its ring fills as the page scrolls, it shows after 50px,
// and clicking it scrolls back to the top.
//
// Smooth-scrolling sends a scroll event on every animation frame, so the work here is
// kept to one cheap update per frame: the page height is remembered (and re-read only
// when the page actually changes size) instead of being measured on every event, which
// made the browser redo the page layout each time, and the class is only touched when
// it has to change. Edit this file, then run tools/minify-assets.mjs.
(function ($) {
	"use strict";

	$(".switch").on("click", function () {
		if ($("body").hasClass("light")) {
			$("body").removeClass("light");
			$(".switch").removeClass("switched");
		} else {
			$("body").addClass("light");
			$(".switch").addClass("switched");
		}
	});

	$(function () {
		var wrap = document.querySelector(".progress-wrap");
		var path = wrap && wrap.querySelector("path");
		if (!path) return;

		var length = path.getTotalLength();
		path.style.transition = path.style.WebkitTransition = "none";
		path.style.strokeDasharray = length + " " + length;
		path.style.strokeDashoffset = length;
		path.getBoundingClientRect();
		path.style.transition = path.style.WebkitTransition = "stroke-dashoffset 10ms linear";

		var maxScroll = 0, lastOffset = null, shown = null, ticking = false;

		function measure() {
			maxScroll = document.documentElement.scrollHeight - window.innerHeight;
		}
		function update() {
			ticking = false;
			var y = window.pageYOffset || document.documentElement.scrollTop;
			var offset = maxScroll > 0 ? length - (Math.min(y, maxScroll) * length) / maxScroll : length;
			if (offset !== lastOffset) {
				path.style.strokeDashoffset = offset;
				lastOffset = offset;
			}
			var show = y > 50;
			if (show !== shown) {
				wrap.classList.toggle("active-progress", show);
				shown = show;
			}
		}
		function kick() {
			if (!ticking) { ticking = true; requestAnimationFrame(update); }
		}

		measure();
		update();
		window.addEventListener("scroll", kick, { passive: true });
		window.addEventListener("resize", function () { measure(); kick(); });
		window.addEventListener("load", function () { measure(); kick(); });
		// Lazy images, carousels and fonts change the page height after load.
		if ("ResizeObserver" in window) new ResizeObserver(function () { measure(); kick(); }).observe(document.body);

		$(wrap).on("click", function (e) {
			e.preventDefault();
			$("html, body").animate({ scrollTop: 0 }, 550);
			return false;
		});
	});
})(jQuery);

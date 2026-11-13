// Header and footer are written into each page (see tools/build-includes.py),
// so there is nothing to download here any more.
document.addEventListener("DOMContentLoaded", () => {
	// Meanmenu Js
	$("#headerMenu").meanmenu({
		meanMenuContainer: ".mobile-menu",
		meanScreenWidth: "991",
		meanExpand: [
			"<i class='fa-light fa-plus'></i> <i class='fa-light fa-minus'></i>",
		],
	});

    // Initialize everything after components are loaded
    initTheme();
    initNavigation();
	initHireButton();
    initFooter();
    initCustomCursor();
    initGreetingToast();
});

/* ===============================
   CURSOR ACCENT
   Soft trailing ring layered over the native cursor
   (the default cursor is intentionally kept).
   Fine-pointer only, respects reduced motion.
================================ */

function initCustomCursor() {

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!finePointer || reduceMotion) return;
    if (document.querySelector(".hs-cursor-ring")) return; // guard against double init

    const ring = document.createElement("div");
    ring.className = "hs-cursor-ring";
    document.body.appendChild(ring);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let active = false;

    // Ring follows with easing. It only runs while it is catching up with the pointer,
    // so it costs nothing on frames where the mouse is still (e.g. while wheel-scrolling).
    let rendering = false;
    function render() {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        if (Math.abs(mouseX - ringX) < 0.1 && Math.abs(mouseY - ringY) < 0.1) {
            ringX = mouseX;
            ringY = mouseY;
            rendering = false;
        }
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
        if (rendering) requestAnimationFrame(render);
    }
    function startRender() {
        if (!rendering) { rendering = true; requestAnimationFrame(render); }
    }

    window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!active) {
            active = true;
            ringX = mouseX;
            ringY = mouseY;
            ring.classList.add("is-active");
        }
        startRender();
    }, { passive: true });
    startRender();

    // Grow over interactive elements
    const hoverSel = 'a, button, .hire-btn, .mode-btn, input, textarea, select, label, [role="button"], .cursor-pointer, [onclick]';
    document.addEventListener("mouseover", (e) => {
        if (e.target.closest(hoverSel)) ring.classList.add("is-hover");
    });
    document.addEventListener("mouseout", (e) => {
        if (e.target.closest(hoverSel)) ring.classList.remove("is-hover");
    });

    // Press feedback
    document.addEventListener("mousedown", () => ring.classList.add("is-down"));
    document.addEventListener("mouseup", () => ring.classList.remove("is-down"));

    // Fade out when the pointer leaves the window
    document.addEventListener("mouseleave", () => ring.classList.remove("is-active"));
    document.addEventListener("mouseenter", () => {
        if (active) ring.classList.add("is-active");
    });
}

/* ===============================
   GREETING TOAST
   Time-of-day aware. Shows once per browser session.
================================ */

function initGreetingToast() {

    // Greets on every visit / page load.

    const hour = new Date().getHours();
    let period;
    if (hour >= 5 && hour < 12)       period = "morning";
    else if (hour >= 12 && hour < 17) period = "afternoon";
    else if (hour >= 17 && hour < 21) period = "evening";
    else                              period = "night";

    // Multiple random options for every time of day
    const greetings = {
        morning: [
            { emoji: "☀️", title: "Good morning — I'm Harman" },
            { emoji: "🌅", title: "Rise and shine — welcome" },
            { emoji: "☕", title: "Morning! Coffee then code?" },
            { emoji: "👋", title: "Good morning, glad you're here" },
            { emoji: "🌞", title: "Top of the morning to you!" },
            { emoji: "🐦", title: "Early bird? Me too — welcome" },
            { emoji: "✨", title: "A fresh morning, a fresh visit" },
            { emoji: "🌻", title: "Good morning, thanks for stopping by" },
            { emoji: "🌤️", title: "Bright morning — welcome in" },
            { emoji: "💪", title: "Morning fuel: your visit. Thanks!" },
            { emoji: "🥐", title: "Fresh morning, fresh start — welcome!" },
            { emoji: "🧘", title: "Morning vibes are immaculate today" },
            { emoji: "🎵", title: "Good morning, here's a virtual high-five" },
            { emoji: "🌈", title: "Sun's up, you're up — nice!" },
            { emoji: "📱", title: "First visit of the day? Lucky me!" }
        ],
        afternoon: [
            { emoji: "☀️", title: "Good afternoon — I'm Harman" },
            { emoji: "👋", title: "Good afternoon, thanks for visiting" },
            { emoji: "🍵", title: "Afternoon! Chai break well spent" },
            { emoji: "🌤️", title: "Hope your afternoon's going great" },
            { emoji: "😎", title: "Good afternoon, glad you dropped by" },
            { emoji: "⚡", title: "Afternoon energy — welcome!" },
            { emoji: "🙌", title: "Midday visit? Much appreciated" },
            { emoji: "🌇", title: "Good afternoon, make yourself at home" },
            { emoji: "✨", title: "Afternoon delight — thanks for coming" },
            { emoji: "💼", title: "Productive afternoon? Same — welcome" },
            { emoji: "🥤", title: "Afternoon slump? I've got you covered" },
            { emoji: "🎯", title: "Mid-afternoon and still crushing it" },
            { emoji: "📝", title: "Afternoon plans? Make me one of them" },
            { emoji: "🤝", title: "Great timing — I was just coding" },
            { emoji: "🌟", title: "Afternoon legend detected!" }
        ],
        evening: [
            { emoji: "🌆", title: "Good evening — I'm Harman" },
            { emoji: "👋", title: "Good evening, thanks for visiting" },
            { emoji: "🌇", title: "Evening! Winding down? Welcome" },
            { emoji: "✨", title: "Good evening, glad you're here" },
            { emoji: "🌙", title: "Lovely evening for a visit" },
            { emoji: "🍷", title: "Evening vibes — thanks for stopping by" },
            { emoji: "😌", title: "Good evening, relax and explore" },
            { emoji: "🌃", title: "Evening visitor — much appreciated" },
            { emoji: "⭐", title: "Good evening, hope your day was great" },
            { emoji: "🔥", title: "Evening scroll? Enjoy the visit" },
            { emoji: "🛋️", title: "Comfy evening vibes — stay a while" },
            { emoji: "🎧", title: "Evening playlist: this website" },
            { emoji: "🍕", title: "Dinner then browsing? Smart move" },
            { emoji: "📖", title: "Good evening, story time?" },
            { emoji: "🌕", title: "Evening stroll through my corner of the web" }
        ],
        night: [
            { emoji: "🦉", title: "Night owl mode activated" },
            { emoji: "🌙", title: "Burning the midnight oil?" },
            { emoji: "👋", title: "Late-night visitor — welcome" },
            { emoji: "✨", title: "The stars are out, and so are you" },
            { emoji: "🌙", title: "Up late? Same here" },
            { emoji: "🌙", title: "Midnight guest, respected" },
            { emoji: "☕", title: "Coffee's cold, ideas are hot" },
            { emoji: "🌠", title: "Nocturnal greetings, traveler" },
            { emoji: "🌙", title: "3 AM hits different" },
            { emoji: "🦉", title: "Insomnia squad, welcome" },
            { emoji: "🌃", title: "While the city sleeps…" },
            { emoji: "💡", title: "Big dreams, late hours" },
            { emoji: "🌕", title: "Moonlit visit appreciated" },
            { emoji: "🚀", title: "Off-hours explorer spotted" },
            { emoji: "🌌", title: "Under the same night sky" }
        ]
    };

    const options = greetings[period];
    const data = options[Math.floor(Math.random() * options.length)];

    const LIFE = 4000; // ms visible before auto-dismiss

    const toast = document.createElement("div");
    toast.className = "hs-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.style.setProperty("--hs-toast-life", LIFE + "ms");
    toast.innerHTML =
        '<span class="hs-toast__emoji">' + data.emoji + '</span>' +
        '<p class="hs-toast__title"></p>' +
        '<button class="hs-toast__close" type="button" aria-label="Dismiss">&times;</button>' +
        '<div class="hs-toast__bar"><span></span></div>';

    // Set text safely (avoid injecting markup)
    toast.querySelector(".hs-toast__title").textContent = data.title;

    document.body.appendChild(toast);

    let hideTimer;
    let shown = false;

    function dismiss() {
        clearTimeout(hideTimer);
        toast.classList.add("is-leaving");
        toast.classList.remove("is-visible");
        setTimeout(() => toast.remove(), 600);
    }

    function reveal() {
        if (shown) return;
        shown = true;
        toast.classList.add("is-visible");
        hideTimer = setTimeout(dismiss, LIFE); // visible for exactly LIFE ms
    }

    // Wait until the loading overlay (preloader) has gone, then show.
    const startedAt = Date.now();
    (function waitForPreloader() {
        const pre = document.querySelector(".preloader");
        const gone = !pre ||
            window.getComputedStyle(pre).display === "none" ||
            pre.offsetParent === null;

        if (gone) {
            // Small beat after the overlay clears, then reveal
            setTimeout(reveal, 300);
        } else if (Date.now() - startedAt > 8000) {
            reveal(); // safety fallback if the preloader never hides
        } else {
            setTimeout(waitForPreloader, 150);
        }
    })();

    toast.querySelector(".hs-toast__close").addEventListener("click", dismiss);

    // Pause auto-dismiss while hovered
    toast.addEventListener("mouseenter", () => clearTimeout(hideTimer));
    toast.addEventListener("mouseleave", () => {
        hideTimer = setTimeout(dismiss, 2500);
    });
}

/* ===============================
   THEME
================================ */

/* ===============================
   THEME
================================ */

function initTheme() {
	
	const isHome =
        location.pathname === "/" ||
        location.pathname === "/index.html";

    if (!isHome) {
        $(".header-absolute .home-logo").addClass("not_chng");
    } else {
        $(".header-absolute .home-logo").removeClass("not_chng");
    }

    // Default theme
    let theme = localStorage.getItem("theme") || "dark";

    $("body")
        .removeClass("light-mode dark-mode")
        .addClass(theme + "-mode");

    updateImageSources(theme);

    $(".mode-btn i")
        .removeClass("fa-sun fa-moon")
        .addClass(theme === "dark" ? "fa-moon" : "fa-sun");

    // Prevent duplicate click handlers
    $(document).off("click", ".mode-btn");

    $(document).on("click", ".mode-btn", function () {
        changeTheme();
    });

    // Keyboard support (the toggle is focusable for accessibility)
    $(document).off("keydown", ".mode-btn");
    $(document).on("keydown", ".mode-btn", function (e) {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            changeTheme();
        }
    });

}

function changeTheme() {

    const body = $("body");

    let mode;

    if (body.hasClass("light-mode")) {

        body.removeClass("light-mode").addClass("dark-mode");
        mode = "dark";

    } else {

        body.removeClass("dark-mode").addClass("light-mode");
        mode = "light";

    }

    $(".mode-btn i").toggleClass("fa-moon fa-sun");

    updateImageSources(mode);

    localStorage.setItem("theme", mode);

}

function updateImageSources(mode) {

    $(".home-logo").not(".not_chng").each(function () {

        const img = $(this);

        if (mode === "dark") {

            img.attr("src", img.data("dark-src"));

        } else {

            img.attr("src", img.data("light-src"));

        }

    });

}

/* ===============================
   ACTIVE MENU
================================ */

function initNavigation() {

    const page = $("body").data("page");

    // Home or inner page
    if (page === "home") {
        $("#mainMenu").removeClass("innerpages-ct");
    } else {
        $("#mainMenu").addClass("innerpages-ct");

        // Keep main logo unchanged on inner pages
        $(".header-absolute .home-logo").addClass("not_chng");
    }

    // Remove previous active classes
    $("#mainMenu li, #stickyMenu li")
        .removeClass("current-menu-ancestor");

    $("#mainMenu a, #stickyMenu a")
        .removeClass("current-menu-item");

    // Build current href
    let href = "/";

    if (page !== "home") {
        href = "/" + page;
    }

    // Highlight active menu
    const sel = [href, href === "/" ? null : href + "/"].filter(Boolean)
        .map(h => `#mainMenu a[href="${h}"], #stickyMenu a[href="${h}"]`).join(", ");
    $(sel)
        .addClass("current-menu-item")
        .parent()
        .addClass("current-menu-ancestor");

}

/* ===============================
   FOOTER
================================ */

function initFooter() {

    const year = document.getElementById("curyear");

    if (year) {
        year.textContent = new Date().getFullYear();
    }
	const page = $("body").data("page") || "home";

    if (page === "creations" || page === "contact") {
        $(".hs-footer-area").addClass("style-2");
    } else {
        $(".hs-footer-area").removeClass("style-2");
    }
}

/* ===============================
   CONTACT SCROLL
================================ */

window.scrollToContact = function () {

    const section = document.getElementById("contact-section");

    if (section) {
        section.scrollIntoView({
            behavior: "smooth"
        });
    }

};

function initHireButton() {
    const page = $("body").data("page") || "home";
    $(".hire-btn").each(function () {
        const btn = $(this);
        btn.off("click");
        if (page === "home" || page === "contact") {
            btn.attr("href", "#");
            btn.on("click", function (e) {
                e.preventDefault();
                scrollToContact();
            });
        } else {
            btn.attr("href", "/contact/");
        }
    });
}

// Hero animations (big "HI" outline, spinning photo border, typing cursor) loop forever.
// While the hero is off-screen they are paused (html.hs-hero-off, see index.html), so
// they don't cost a layout/repaint on every frame of scrolling further down the page.
// They resume just before the hero comes back into view.
(function () {
	var hero = document.querySelector(".hero-section");
	if (!hero || !("IntersectionObserver" in window)) return;
	new IntersectionObserver(function (entries) {
		document.documentElement.classList.toggle("hs-hero-off", !entries[entries.length - 1].isIntersecting);
	}, { rootMargin: "150px 0px" }).observe(hero);
})();

// Scroll progress line (see .hs-scroll-progress in enhancements.css).
// Browsers with CSS scroll-driven animations animate it natively; others get
// this fallback, which eases toward the target every frame so it never jumps.
(function () {
	var bar = document.getElementById("hsScrollProgress");
	if (!bar || (window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"))) return;
	var target = 0, current = 0, running = false;
	function read() {
		var max = document.documentElement.scrollHeight - window.innerHeight;
		target = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
	}
	function step() {
		var diff = target - current;
		current = Math.abs(diff) < 0.0005 ? target : current + diff * 0.22;
		bar.style.transform = "scaleX(" + current + ")";
		if (current !== target) requestAnimationFrame(step); else running = false;
	}
	function kick() {
		read();
		if (!running) { running = true; requestAnimationFrame(step); }
	}
	read();
	current = target;
	bar.style.transform = "scaleX(" + current + ")";
	window.addEventListener("scroll", kick, { passive: true });
	window.addEventListener("resize", kick);
})();

// How I Work: track fills with scroll (desktop) and steps light up as they are reached.
(function () {
	var row = document.querySelector(".hs-process-row");
	if (!row) return;
	var cards = Array.prototype.slice.call(row.querySelectorAll(".hs-process-card"));
	var dots = Array.prototype.slice.call(row.querySelectorAll(".hs-process-track i"));
	var ticking = false, lastP = null;
	var icons = cards.map(function (card) { return card.querySelector(".hs-process-icon") || card; });
	function update() {
		ticking = false;
		var vh = window.innerHeight;
		if (window.innerWidth >= 992) {
			var r = row.getBoundingClientRect();
			var p = Math.min(Math.max((vh * 0.75 - r.top) / (r.height + vh * 0.25), 0), 1).toFixed(3);
			if (p === lastP) return; // nothing changed since the last frame
			lastP = p;
			row.style.setProperty("--hs-process", p);
			cards.forEach(function (card, i) {
				var on = +p >= Math.max(i / (cards.length - 1) - 0.05, 0.02);
				card.classList.toggle("is-active", on);
				if (dots[i]) dots[i].classList.toggle("is-on", on);
			});
		} else {
			lastP = null;
			var mark = vh * 0.65;
			// Measure all icons first, then write (no layout between them).
			var mids = icons.map(function (ic) { var b = ic.getBoundingClientRect(); return b.top + b.height / 2; });
			cards.forEach(function (card, i) { card.classList.toggle("is-active", mids[i] <= mark); });
		}
	}
	function kick() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
	kick(); // first measure on the next frame, not mid-load (avoids a forced layout)
	// Only follow the scroll while the row is on (or near) the screen.
	var near = !("IntersectionObserver" in window);
	if (!near) new IntersectionObserver(function (entries) {
		near = entries[entries.length - 1].isIntersecting;
		kick(); // catch up (also settles the row as it leaves)
	}, { rootMargin: "50% 0px" }).observe(row);
	window.addEventListener("scroll", function () { if (near) kick(); }, { passive: true });
	window.addEventListener("resize", function () { lastP = null; kick(); });
})();

// Smooth image loading: lazy photos/screenshots fade in from a soft blur.
// Images already loaded (e.g. from cache) are left untouched. One capturing listener on the
// document reveals every pending image, including copies made later by carousels.
(function () {
	if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	function reveal(img) {
		if (!img.classList.contains("hs-img-pending")) return;
		img.classList.remove("hs-img-pending");
		img.classList.add("hs-img-in");
		setTimeout(function () { img.classList.remove("hs-img-in"); }, 900);
	}
	function onLoad(e) {
		var t = e.target;
		if (t && t.tagName === "IMG") reveal(t);
	}
	document.addEventListener("load", onLoad, true);
	document.addEventListener("error", onLoad, true);
	Array.prototype.forEach.call(document.querySelectorAll('img[loading="lazy"]'), function (img) {
		var src = img.getAttribute("src") || "";
		if (/\.svg(\?|$)/i.test(src) || (img.complete && img.naturalWidth)) return;
		img.classList.add("hs-img-pending");
	});
	// Safety net: never leave a loaded image hidden.
	function sweep() {
		Array.prototype.forEach.call(document.querySelectorAll("img.hs-img-pending"), function (img) {
			if (img.complete) reveal(img);
		});
	}
	window.addEventListener("load", function () { setTimeout(sweep, 1500); });
	window.addEventListener("scroll", function () { setTimeout(sweep, 1200); }, { passive: true, once: true });
})();

// Skills: meters fill when a tile scrolls into view.
(function () {
	var tiles = document.querySelectorAll(".skills-widget .skill-item");
	if (!tiles.length) return;
	if (!("IntersectionObserver" in window)) { Array.prototype.forEach.call(tiles, function (t) { t.classList.add("is-in"); }); return; }
	var io = new IntersectionObserver(function (entries) {
		entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
	}, { threshold: 0.4 });
	Array.prototype.forEach.call(tiles, function (t) { io.observe(t); });
})();

// Resume timeline: each line segment fills as it passes 60% of the screen height,
// and each dot/icon lights up once reached.
(function () {
	var lists = document.querySelectorAll(".works-inner");
	if (!lists.length) return;
	var ticking = false;
	var items = [];
	Array.prototype.forEach.call(lists, function (list) {
		var its = list.querySelectorAll(".works-item");
		Array.prototype.forEach.call(its, function (item, i) { items.push({ el: item, next: its[i + 1] || null, lit: null, fill: null }); });
	});
	function dotY(item) { var r = item.getBoundingClientRect(); return r.top + 31; } // matches the ::before dot (top 25px + half of 13px)
	function update() {
		ticking = false;
		var mark = window.innerHeight * 0.6;
		// Measure every dot first, then write: measuring between writes made the
		// browser redo the layout once per item, on every scroll frame.
		var ys = items.map(function (it) { return dotY(it.el); });
		items.forEach(function (it, i) {
			var y = ys[i];
			var lit = y <= mark;
			if (lit !== it.lit) { it.el.classList.toggle("is-lit", lit); it.lit = lit; }
			if (!it.next) return;
			var len = ys[i + 1] - y; // distance to the next dot (next item is always next in the list)
			var fill = Math.round(Math.min(Math.max(mark - y, 0), len));
			if (fill !== it.fill) { it.el.style.setProperty("--fill", fill + "px"); it.fill = fill; }
		});
	}
	function kick() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
	kick(); // first measure on the next frame, not mid-load (avoids a forced layout)
	// Only follow the scroll while a timeline is on (or near) the screen.
	var watchAll = !("IntersectionObserver" in window), near = new Set();
	if (!watchAll) {
		var io = new IntersectionObserver(function (entries) {
			entries.forEach(function (e) { if (e.isIntersecting) near.add(e.target); else near.delete(e.target); });
			kick(); // catch up with where the page is now (also settles a list that just left)
		}, { rootMargin: "50% 0px" });
		Array.prototype.forEach.call(lists, function (list) { io.observe(list); });
	}
	window.addEventListener("scroll", function () { if (watchAll || near.size) kick(); }, { passive: true });
	window.addEventListener("resize", kick);
})();

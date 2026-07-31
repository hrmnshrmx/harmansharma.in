document.addEventListener("DOMContentLoaded", async () => {
    await loadHeader();
    
	// Meanmenu Js
	$("#headerMenu").meanmenu({
		meanMenuContainer: ".mobile-menu",
		meanScreenWidth: "991",
		meanExpand: [
			"<i class='fa-light fa-plus'></i> <i class='fa-light fa-minus'></i>",
		],
	});
	
	await loadFooter();

    // Initialize everything after components are loaded
    initTheme();
    initNavigation();
	initHireButton();
    initFooter();
    initCustomCursor();
    initGreetingToast();
});

/* ===============================
   CUSTOM CURSOR
   Dot + trailing ring, brand-accented.
   Desktop / fine-pointer only, respects reduced motion.
================================ */

function initCustomCursor() {

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!finePointer || reduceMotion) return;
    if (document.querySelector(".hs-cursor-dot")) return; // guard against double init

    const dot = document.createElement("div");
    dot.className = "hs-cursor-dot";
    const ring = document.createElement("div");
    ring.className = "hs-cursor-ring";
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    document.documentElement.classList.add("hs-cursor-on");

    // Positions
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let active = false;

    window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Dot tracks the pointer 1:1
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

        if (!active) {
            active = true;
            ringX = mouseX;
            ringY = mouseY;
            dot.classList.add("is-active");
            ring.classList.add("is-active");
        }
    }, { passive: true });

    // Ring follows with easing
    function render() {
        ringX += (mouseX - ringX) * 0.18;
        ringY += (mouseY - ringY) * 0.18;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
        requestAnimationFrame(render);
    }
    requestAnimationFrame(render);

    // Hover growth over interactive elements
    const hoverSel = 'a, button, .hire-btn, .mode-btn, input, textarea, select, label, [role="button"], .cursor-pointer, [onclick]';
    document.addEventListener("mouseover", (e) => {
        if (e.target.closest(hoverSel)) {
            ring.classList.add("is-hover");
            dot.classList.add("is-hover");
        }
    });
    document.addEventListener("mouseout", (e) => {
        if (e.target.closest(hoverSel)) {
            ring.classList.remove("is-hover");
            dot.classList.remove("is-hover");
        }
    });

    // Press feedback
    document.addEventListener("mousedown", () => ring.classList.add("is-down"));
    document.addEventListener("mouseup", () => ring.classList.remove("is-down"));

    // Hide when the pointer leaves the window
    document.addEventListener("mouseleave", () => {
        dot.classList.remove("is-active");
        ring.classList.remove("is-active");
    });
    document.addEventListener("mouseenter", () => {
        if (active) {
            dot.classList.add("is-active");
            ring.classList.add("is-active");
        }
    });
}

/* ===============================
   GREETING TOAST
   Time-of-day aware. Shows once per browser session.
================================ */

function initGreetingToast() {

    // Only greet once per session (avoids re-firing on every page navigation)
    try {
        if (sessionStorage.getItem("hsGreetShown")) return;
    } catch (e) { /* sessionStorage unavailable — greet anyway */ }

    const hour = new Date().getHours();
    let period;
    if (hour >= 5 && hour < 12)       period = "morning";
    else if (hour >= 12 && hour < 17) period = "afternoon";
    else if (hour >= 17 && hour < 21) period = "evening";
    else                              period = "night";

    // Random night lines — playful "night owl" energy
    const nightLines = [
        { emoji: "🦉", title: "Night owl mode activated 👍", msg: "Great to have you here after dark." },
        { emoji: "🌙", title: "Burning the midnight oil? Same here.", msg: "Welcome to the late shift." },
        { emoji: "👨‍💻", title: "Late-night code cravings?", msg: "You're in the right place. Enjoy the visit!" },
        { emoji: "✨", title: "The stars are out and so are you.", msg: "Thanks for stopping by tonight." },
        { emoji: "🌌", title: "Shhh… the world's asleep.", msg: "But we're wide awake — welcome!" },
        { emoji: "🌙", title: "Midnight visitor detected. Respect 👍", msg: "Make yourself at home." },
        { emoji: "☕", title: "Coffee's cold, ideas are hot.", msg: "Glad you dropped in tonight." },
        { emoji: "🌠", title: "Nocturnal greetings, traveler.", msg: "Thanks for visiting after hours." },
        { emoji: "🌙", title: "3 AM thoughts hit different.", msg: "Welcome — enjoy the quiet." },
        { emoji: "🦉", title: "Insomnia squad, assemble!", msg: "You're among friends here." },
        { emoji: "🌃", title: "Dreaming big while the city sleeps.", msg: "Happy to have you, night owl." },
        { emoji: "💡", title: "The night is young and so are your ideas.", msg: "Thanks for being here 👍" },
        { emoji: "🌕", title: "Moonlit visit appreciated.", msg: "Thanks for stopping by tonight 👍" },
        { emoji: "🚀", title: "Off-hours explorer spotted.", msg: "Buckle up and enjoy the site." },
        { emoji: "🌌", title: "Under the same night sky.", msg: "Thanks for the late-night visit 👍" }
    ];

    const dayGreetings = {
        morning:   { emoji: "🌅", title: "Good morning! I'm Harman 👋", msg: "Thanks for starting your day here 👍" },
        afternoon: { emoji: "☀️", title: "Good afternoon! I'm Harman 👋", msg: "Great to have you visiting 👍" },
        evening:   { emoji: "🌆", title: "Good evening! I'm Harman 👋", msg: "Thanks for visiting 👍" }
    };

    const data = period === "night"
        ? nightLines[Math.floor(Math.random() * nightLines.length)]
        : dayGreetings[period];

    const LIFE = 6000; // ms visible before auto-dismiss

    const toast = document.createElement("div");
    toast.className = "hs-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.style.setProperty("--hs-toast-life", LIFE + "ms");
    toast.innerHTML =
        '<span class="hs-toast__emoji">' + data.emoji + '</span>' +
        '<div class="hs-toast__body">' +
            '<p class="hs-toast__title"></p>' +
            '<p class="hs-toast__msg"></p>' +
        '</div>' +
        '<button class="hs-toast__close" type="button" aria-label="Dismiss">&times;</button>' +
        '<div class="hs-toast__bar"><span></span></div>';

    // Set text safely (avoid injecting markup)
    toast.querySelector(".hs-toast__title").textContent = data.title;
    toast.querySelector(".hs-toast__msg").textContent = data.msg;

    document.body.appendChild(toast);

    try { sessionStorage.setItem("hsGreetShown", "1"); } catch (e) {}

    let hideTimer;

    function dismiss() {
        clearTimeout(hideTimer);
        toast.classList.add("is-leaving");
        toast.classList.remove("is-visible");
        setTimeout(() => toast.remove(), 600);
    }

    // Reveal shortly after load
    setTimeout(() => toast.classList.add("is-visible"), 700);

    hideTimer = setTimeout(dismiss, 700 + LIFE);

    toast.querySelector(".hs-toast__close").addEventListener("click", dismiss);

    // Pause auto-dismiss while hovered
    toast.addEventListener("mouseenter", () => clearTimeout(hideTimer));
    toast.addEventListener("mouseleave", () => {
        hideTimer = setTimeout(dismiss, 2500);
    });
}

async function loadHeader() {
    try {
        const response = await fetch("/includes/header.html");

        if (!response.ok) throw new Error("Unable to load header.");

        const html = await response.text();
		
		const seoHeader = document.getElementById("seo-nav");
        if (seoHeader) {
            seoHeader.remove();
        }

        const progressWrap = document.getElementById("scrollUp");

        if (progressWrap) {
            progressWrap.insertAdjacentHTML("afterend", html);
        }

    } catch (error) {
        console.error(error);
    }
}

async function loadFooter() {
    try {
        const response = await fetch("/includes/footer.html");

        if (!response.ok) throw new Error("Unable to load footer.");

        const html = await response.text();

        const content = document.getElementById("content");

        if (content) {
            content.insertAdjacentHTML("afterend", html);
        }

    } catch (error) {
        console.error(error);
    }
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
    $(`#mainMenu a[href="${href}"], #stickyMenu a[href="${href}"]`)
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
        $(".tj-footer-area").addClass("style-2");
    } else {
        $(".tj-footer-area").removeClass("style-2");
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
            btn.attr("href", "/contact");
        }
    });
}
document.addEventListener("contextmenu", function (e) {
    e.preventDefault();
});
document.addEventListener("keydown", function(e){
    if(e.key === "F12"){
        e.preventDefault();
    }
    if(e.ctrlKey && e.shiftKey && ["I","J","C"].includes(e.key.toUpperCase())){
        e.preventDefault();
    }
    if(e.ctrlKey && e.key.toUpperCase()==="U"){
        e.preventDefault();
    }
    if(e.ctrlKey && e.shiftKey && e.key.toUpperCase()==="K"){
        e.preventDefault();
    } 
});
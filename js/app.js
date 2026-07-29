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
});

async function loadHeader() {
    try {
        const response = await fetch("../includes/header.html");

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
        const response = await fetch("../includes/footer.html");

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
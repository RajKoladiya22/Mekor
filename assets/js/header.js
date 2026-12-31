(function () {
    "use strict";

    var products = {
        green: {
            name: "Mek Green",
            use: "Hot & cold water plumbing",
            description: "PP-R piping for hot and cold water. Corrosion-resistant, hygienic, and made for homes and commercial buildings.",
            image: "assets/images/service-1.jpg",
            logo: "assets/images/logos/green-logo.png",
            features: ["Corrosion-resistant", "Hygienic and non-toxic", "Safe homogeneous joints"],
            link: "mek-green.html",
            tone: "mek-green"
        },
        blue: {
            name: "Mek Blue",
            use: "Compressed air lines",
            description: "PP-R piping for compressed air. Leak-resistant, efficient, and suited to residential and commercial buildings.",
            image: "assets/images/service-3.jpg",
            logo: "assets/images/logos/blue-logo.png",
            features: ["Leak-resistant design", "Efficient air flow", "Quick installation"],
            link: "mek-blue.html",
            tone: "mek-blue"
        }
    };

    var headerSticky = document.querySelector(".header-sticky");
    var megaItem = document.querySelector(".mega-menu-item");
    var megaToggle = megaItem ? megaItem.querySelector(".mega-toggle") : null;
    var megaMenu = megaItem ? megaItem.querySelector(".mega-menu") : null;
    var details = document.getElementById("product-details-container");
    var productLinks = megaMenu ? megaMenu.querySelectorAll(".product-item") : [];
    var closeTimer = null;
    var pinned = false;
    var desktopQuery = window.matchMedia("(min-width: 992px)");
    var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();

    function isDesktop() {
        return desktopQuery.matches;
    }

    function currentProductKey() {
        if (page === "mek-blue.html") return "blue";
        if (page === "mek-green.html") return "green";
        return "green";
    }

    function renderProduct(key) {
        var data = products[key];
        if (!data || !details) return;

        details.className = "product-details " + data.tone;
        details.innerHTML =
            '<a class="product-preview" href="' + data.link + '">' +
                '<img src="' + data.image + '" alt="' + data.name + ' pipes and fittings" class="product-image">' +
            "</a>" +
            '<div class="product-details-content">' +
                '<img src="' + data.logo + '" alt="' + data.name + '" class="product-logo">' +
                '<p class="product-use">' + data.use + "</p>" +
                '<p class="product-description">' + data.description + "</p>" +
                '<ul class="product-features">' + data.features.map(function (item) {
                    return "<li>" + item + "</li>";
                }).join("") + "</ul>" +
                '<a href="' + data.link + '" class="product-cta ' + data.tone + '">View ' + data.name + "</a>" +
            "</div>";

        productLinks.forEach(function (link) {
            var active = link.getAttribute("data-product") === key;
            var currentPage = link.getAttribute("href") === page;
            link.classList.toggle("active", active);
            if (currentPage) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });
    }

    function placeMega() {
        if (!megaMenu || !isDesktop()) return;
        megaMenu.style.marginLeft = "0px";
        var rect = megaMenu.getBoundingClientRect();
        var pad = 16;
        var shift = 0;
        if (rect.left < pad) shift = pad - rect.left;
        if (rect.right + shift > window.innerWidth - pad) {
            shift -= (rect.right + shift) - (window.innerWidth - pad);
        }
        megaMenu.style.marginLeft = shift ? Math.round(shift) + "px" : "";
    }

    function setMegaOpen(open) {
        if (!megaItem || !megaToggle) return;
        if (!open) pinned = false;
        megaItem.classList.toggle("is-open", open);
        megaToggle.setAttribute("aria-expanded", open ? "true" : "false");
        if (headerSticky) headerSticky.classList.toggle("mega-open", open);
        if (open) {
            window.requestAnimationFrame(placeMega);
        } else if (megaMenu) {
            megaMenu.style.marginLeft = "";
        }
    }

    function openMega(keepOpen) {
        if (!isDesktop()) return;
        window.clearTimeout(closeTimer);
        if (keepOpen) pinned = true;
        setMegaOpen(true);
    }

    function scheduleClose() {
        window.clearTimeout(closeTimer);
        if (pinned) return;
        closeTimer = window.setTimeout(function () {
            if (megaItem && megaItem.contains(document.activeElement)) return;
            setMegaOpen(false);
        }, 180);
    }

    if (productLinks.length) {
        renderProduct(currentProductKey());
        productLinks.forEach(function (link) {
            link.addEventListener("mouseenter", function () {
                renderProduct(link.getAttribute("data-product"));
            });
            link.addEventListener("focus", function () {
                renderProduct(link.getAttribute("data-product"));
            });
        });
    }

    if (megaItem && megaToggle) {
        megaItem.addEventListener("mouseenter", function () {
            openMega(false);
        });
        megaItem.addEventListener("mouseleave", scheduleClose);
        megaItem.addEventListener("focusin", function () {
            openMega(false);
        });
        megaItem.addEventListener("focusout", function (event) {
            if (!megaItem.contains(event.relatedTarget)) scheduleClose();
        });

        megaToggle.addEventListener("click", function (event) {
            if (!isDesktop()) return;
            event.preventDefault();
            if (megaItem.classList.contains("is-open") && pinned) {
                setMegaOpen(false);
                return;
            }
            openMega(true);
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") return;
        if (megaItem && megaItem.classList.contains("is-open")) {
            setMegaOpen(false);
            megaToggle.focus();
            return;
        }
        var openButton = document.querySelector(".slicknav_btn.slicknav_open");
        if (openButton) openButton.click();
    });

    document.addEventListener("click", function (event) {
        if (megaItem && !megaItem.contains(event.target)) setMegaOpen(false);
    });

    function syncViewport() {
        if (!isDesktop()) setMegaOpen(false);
        else if (megaItem && megaItem.classList.contains("is-open")) placeMega();
    }

    window.addEventListener("resize", syncViewport);
    if (desktopQuery.addEventListener) desktopQuery.addEventListener("change", syncViewport);
    else if (desktopQuery.addListener) desktopQuery.addListener(syncViewport);

    if (headerSticky) {
        var ticking = false;

        var updateHeader = function () {
            var currentScrollY = window.scrollY;

            if (currentScrollY > 24) headerSticky.classList.add("is-sticky");
            else headerSticky.classList.remove("is-sticky");

            headerSticky.classList.remove("is-hidden");
            ticking = false;
        };

        window.addEventListener("scroll", function () {
            if (!ticking) {
                window.requestAnimationFrame(updateHeader);
                ticking = true;
            }
        }, { passive: true });
    }

    function syncMobileMenu() {
        var button = document.querySelector(".slicknav_btn");
        var menu = document.querySelector(".slicknav_menu");
        if (!button || !menu) return;
        var open = button.classList.contains("slicknav_open");
        button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        button.setAttribute("aria-expanded", open ? "true" : "false");
        button.setAttribute("aria-controls", "mobile-primary-menu");
        menu.id = "mobile-primary-menu";
        menu.classList.toggle("is-open", open);
        document.body.classList.toggle("mobile-nav-open", open);
        if (headerSticky) headerSticky.classList.remove("is-hidden");
    }

    if (window.jQuery && jQuery.fn.slicknav && jQuery("#menu").length) {
        jQuery("#menu").slicknav({
            label: "",
            prependTo: ".responsive-menu",
            allowParentLinks: false,
            closedSymbol: "",
            openedSymbol: "",
            closeOnClick: true,
            showChildren: true
        });

        document.querySelectorAll(".slicknav_menu .mega-menu-item").forEach(function (item) {
            item.remove();
        });

        document.querySelectorAll(".slicknav_nav a[href]").forEach(function (link) {
            var href = link.getAttribute("href");
            if (!href || href === "#") return;
            var target = href.split("/").pop();
            if (target === page || ((page === "" || page === "index.html") && (href === "./" || target === ""))) {
                link.setAttribute("aria-current", "page");
                link.classList.add("active");
            }
        });

        var mobileMenu = document.querySelector(".slicknav_menu");
        if (mobileMenu) {
            var call = document.createElement("a");
            call.className = "mobile-call";
            call.href = "tel:+917043414103";
            call.innerHTML = "<span>Call Now</span><strong>+91 70434 14103</strong>";
            mobileMenu.appendChild(call);
        }

        syncMobileMenu();
        var menuButton = document.querySelector(".slicknav_btn");
        if (menuButton) {
            menuButton.addEventListener("click", function () {
                window.setTimeout(syncMobileMenu, 0);
            });
            new MutationObserver(syncMobileMenu).observe(menuButton, { attributes: true, attributeFilter: ["class"] });
        }
    }
})();

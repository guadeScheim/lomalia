const contactForm = document.querySelector("[data-contact-form]");

if (contactForm) {
    const contactResult = document.querySelector("[data-contact-result]");
    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();
        contactForm.reset();
        contactResult.hidden = false;
        contactResult.focus();
    });
    contactForm.querySelector("button[type=submit]").disabled = false;
}

const orderForm = document.querySelector("[data-order-form]");

if (orderForm) {
    const cartKey = "lomalia-cart";
    const emptyCart = document.querySelector("[data-cart-empty]");
    const filledCart = document.querySelector("[data-cart-filled]");
    const orderResult = document.querySelector("[data-order-result]");
    const url = new URL(window.location.href);
    const addingProduct = url.searchParams.get("add") === "lomalia";

    let productInCart = addingProduct;
    try {
        if (addingProduct) {
            sessionStorage.setItem(cartKey, "lomalia");
            url.searchParams.delete("add");
            history.replaceState(history.state, "", url);
        } else {
            productInCart = sessionStorage.getItem(cartKey) === "lomalia";
        }
    } catch {
        // If browser storage is unavailable, the current visit still works.
    }

    const clearCart = () => {
        filledCart.hidden = true;
        try {
            sessionStorage.removeItem(cartKey);
        } catch {
            // There is no saved selection to clear when storage is unavailable.
        }
        if (url.searchParams.has("add")) {
            url.searchParams.delete("add");
            history.replaceState(history.state, "", url);
        }
    };

    filledCart.hidden = !productInCart;
    emptyCart.hidden = productInCart;

    document.querySelector("[data-cart-remove]").addEventListener("click", () => {
        clearCart();
        orderForm.reset();
        emptyCart.hidden = false;
        emptyCart.querySelector("h2").focus();
    });

    orderForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (filledCart.hidden) {
            return;
        }
        clearCart();
        orderForm.reset();
        orderResult.hidden = false;
        orderResult.querySelector("h2").focus();
    });
    orderForm.querySelector("button[type=submit]").disabled = false;

    window.addEventListener("pageshow", (event) => {
        if (!event.persisted) {
            return;
        }

        try {
            const savedProduct = sessionStorage.getItem(cartKey) === "lomalia";
            if (savedProduct !== !filledCart.hidden) {
                orderForm.reset();
                filledCart.hidden = !savedProduct;
                emptyCart.hidden = savedProduct;
                orderResult.hidden = true;
            }
        } catch {
            // Keep the current view when browser storage cannot be read.
        }
    });
}

const privacyBanner = document.querySelector(".privacy-banner");

if (privacyBanner) {
    const consentKey = "lomalia-analytics-choice";
    const viewsKey = "lomalia-analytics-views";
    const status = privacyBanner.querySelector("[data-consent-status]");
    const settingsLinks = document.querySelectorAll("[data-consent-settings]");
    let choice = null;
    let views = 0;
    let counted = false;
    let settingsTrigger = null;

    try {
        const saved = sessionStorage.getItem(consentKey);
        if (saved === "yes" || saved === "no") {
            choice = saved;
        }
    } catch {
        // The settings remain usable on this page when storage is blocked.
    }

    function countPageView() {
        if (choice !== "yes" || counted) {
            return;
        }
        counted = true;
        views = 1;
        try {
            views += Number(sessionStorage.getItem(viewsKey)) || 0;
            sessionStorage.setItem(viewsKey, String(views));
        } catch {
            // The count stays in memory if session storage is unavailable.
        }
    }

    countPageView();
    privacyBanner.hidden = choice !== null;

    window.addEventListener("pageshow", (event) => {
        if (!event.persisted) {
            return;
        }

        try {
            const saved = sessionStorage.getItem(consentKey);
            choice = saved === "yes" || saved === "no" ? saved : null;
            views = choice === "yes" ? Number(sessionStorage.getItem(viewsKey)) || 0 : 0;
        } catch {
            // Keep the choice on this page when browser storage cannot be read.
            return;
        }

        if (choice !== "yes") {
            counted = false;
        }
        settingsTrigger = null;
        status.hidden = true;
        privacyBanner.hidden = choice !== null;
    });

    for (const link of settingsLinks) {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            settingsTrigger = link;
            status.hidden = choice === null;
            status.textContent = choice === "yes"
                ? `Analyse erlaubt · Seitenaufrufe in diesem Tab: ${views}`
                : "Optionale Analyse abgelehnt.";
            privacyBanner.hidden = false;
            privacyBanner.querySelector("h2").focus();
        });
    }

    for (const button of privacyBanner.querySelectorAll("[data-consent-choice]")) {
        button.addEventListener("click", () => {
            choice = button.dataset.consentChoice;
            try {
                if (choice === "no") {
                    sessionStorage.removeItem(viewsKey);
                }
                sessionStorage.setItem(consentKey, choice);
            } catch {
                // The choice still applies to the current page.
            }
            if (choice === "no") {
                counted = false;
                views = 0;
            }
            countPageView();
            privacyBanner.hidden = true;
            (settingsTrigger || document.querySelector("#main-content")).focus();
            settingsTrigger = null;
        });
    }
}


function enableExampleInput(button, examples) {
    if (!button) {
        return;
    }
    button.hidden = false;
    button.addEventListener("click", () => {
        for (const [id, value] of Object.entries(examples)) {
            const field = document.getElementById(id);
            if (!field.value.trim()) {
                field.value = value;
            }
        }
        document.getElementById(Object.keys(examples)[0]).focus();
    });
}

enableExampleInput(document.querySelector("[data-fill-order]"), {
    bestellname: "Alex Beispiel",
    bestellmail: "alex@lomalia.example",
    bestellanschrift: "Musterweg 8",
    bestellort: "1040 Wien, Österreich"
});

enableExampleInput(document.querySelector("[data-fill-contact]"), {
    "kontakt-email": "alex@lomalia.example",
    "kontakt-thema": "Produkt und Installation",
    "kontakt-nachricht": "Kann ich Lomalia auf meinem Laptop auch offline verwenden?"
});

if ("IntersectionObserver" in window && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    const scrollItems = document.querySelectorAll("[data-scroll-motion]");

    if (scrollItems.length) {
        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("scroll-entered");
                    observer.unobserve(entry.target);
                }
            }
        }, { rootMargin: "0px 0px -32px 0px" });

        scrollItems.forEach((item) => observer.observe(item));
    }
}

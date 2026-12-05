// Mobile navigation and copy-to-clipboard. The site works without JavaScript;
// these only add convenience.
(function () {
    "use strict";

    var toggle = document.querySelector(".nav-toggle");
    var links = document.getElementById("nav-links");

    function setOpen(open) {
        links.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
    }

    if (toggle && links) {
        toggle.addEventListener("click", function () {
            setOpen(toggle.getAttribute("aria-expanded") !== "true");
        });
        links.addEventListener("click", function (event) {
            if (event.target.closest("a")) setOpen(false);
        });
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
                setOpen(false);
                toggle.focus();
            }
        });
    }

    document.querySelectorAll(".copy-btn").forEach(function (button) {
        var status = button.parentElement.querySelector("[role='status']");
        button.addEventListener("click", function () {
            var text = button.getAttribute("data-copy");
            var done = function (message) {
                button.textContent = message;
                if (status) status.textContent = message;
                setTimeout(function () { button.textContent = "Copy"; }, 2000);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(
                    function () { done("Copied"); },
                    function () { done("Press Ctrl+C to copy"); }
                );
            } else {
                done("Press Ctrl+C to copy");
            }
        });
    });
})();

// Open collapsed sections when a link points at them (for example /#more-projects).
(function () {
    function openTarget() {
        if (!location.hash) return;
        var target = document.getElementById(location.hash.slice(1));
        if (!target) return;
        target.querySelectorAll("details[data-autoopen]").forEach(function (d) { d.open = true; });
    }
    window.addEventListener("hashchange", openTarget);
    openTarget();
})();

// Client engagements: "show more" label, and filtering by area. Without JavaScript every card
// stays visible and the filter buttons stay hidden.
(function () {
    document.querySelectorAll("details[data-more]").forEach(function (details) {
        var summary = details.querySelector("summary");
        details.addEventListener("toggle", function () {
            summary.textContent = details.open ? summary.getAttribute("data-open") : summary.getAttribute("data-closed");
        });
    });

    var root = document.querySelector("[data-filters]");
    if (!root) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll(".engagement"));
    var status = root.querySelector(".filter-status");
    root.hidden = false;

    function apply(filter) {
        var shown = 0;
        root.querySelectorAll(".filter-btn").forEach(function (button) {
            button.setAttribute("aria-pressed", String(button.getAttribute("data-filter") === filter));
        });
        cards.forEach(function (card) {
            var match = filter === "all" || card.getAttribute("data-categories").split(" ").indexOf(filter) !== -1;
            card.hidden = !match;
            if (match) shown += 1;
        });
        // A filter reveals matching cards inside "show more"; "All" restores the reader's choice.
        document.querySelectorAll("details[data-more]").forEach(function (details) {
            var summary = details.querySelector("summary");
            if (filter === "all") {
                summary.hidden = false;
                details.hidden = false;
                if (details.hasAttribute("data-was-open")) {
                    details.open = details.getAttribute("data-was-open") === "true";
                    details.removeAttribute("data-was-open");
                }
            } else {
                if (!details.hasAttribute("data-was-open")) details.setAttribute("data-was-open", String(details.open));
                details.open = true;
                summary.hidden = true;
                details.hidden = details.querySelectorAll(".engagement:not([hidden])").length === 0;
            }
        });
        document.querySelectorAll(".engagement-group").forEach(function (group) {
            group.querySelector(".filter-empty").hidden = group.querySelectorAll(".engagement:not([hidden])").length > 0;
        });
        status.textContent = filter === "all"
            ? "Showing all " + cards.length + " engagements"
            : "Showing " + shown + " of " + cards.length + " engagements";
    }

    root.addEventListener("click", function (event) {
        var button = event.target.closest(".filter-btn");
        if (button) apply(button.getAttribute("data-filter"));
    });
})();

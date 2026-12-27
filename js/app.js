
/* =====================================
   STUDYFLOW - APPLICATION CONTROLLER
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. THEME MANAGEMENT
    // =====================================

    const themeToggle = document.getElementById("themeToggle");
    const themeIcon = document.getElementById("themeIcon");
    const root = document.documentElement;

    function applyTheme(theme) {
        root.setAttribute("data-theme", theme);

        if (themeIcon) {
            themeIcon.textContent = theme === "dark" ? "☀" : "☾";
        }

        if (themeToggle) {
            themeToggle.setAttribute(
                "aria-label",
                theme === "dark"
                    ? "Switch to light mode"
                    : "Switch to dark mode"
            );
        }
    }

    let savedTheme = "dark";

    try {
        savedTheme = localStorage.getItem("studyflow-theme") || "dark";
    } catch (error) {
        console.warn("Theme preference could not be loaded.");
    }

    applyTheme(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {

            const currentTheme = root.getAttribute("data-theme");

            const newTheme =
                currentTheme === "dark" ? "light" : "dark";

            applyTheme(newTheme);

            try {
                localStorage.setItem("studyflow-theme", newTheme);
            } catch (error) {
                console.warn("Theme preference could not be saved.");
            }
        });
    }


    // =====================================
    // 2. CURRENT DATE
    // =====================================

    const dateElement = document.getElementById("currentDate");

    if (dateElement) {
        const today = new Date();

        dateElement.textContent = today.toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }


    // =====================================
    // 3. AUTOMATIC COPYRIGHT YEAR
    // =====================================

    const yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // =====================================
    // 4. PAGE / SECTION NAVIGATION
    // =====================================

    const mainContent = document.querySelector(".main-content");

    const sections = mainContent
        ? Array.from(mainContent.children).filter(element =>
            element.matches("section[id]")
        )
        : [];

    const navLinks = document.querySelectorAll(".nav-link");

    function showSection(sectionId) {

        const targetSection = sections.find(
            section => section.id === sectionId
        );

        if (!targetSection) {
            return;
        }

        // Hide all main sections
        sections.forEach(section => {
            section.hidden = true;
        });

        // Show selected section
        targetSection.hidden = false;

        // Update sidebar active state
        navLinks.forEach(link => {

            const isActive =
                link.getAttribute("href") === `#${sectionId}`;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        // Keep the top bar title in step with the page
        const title = document.querySelector(".topbar h2");
        const activeLink = document.querySelector(".nav-link.active");

        if (title && activeLink) {
            title.textContent = activeLink.lastChild.textContent.trim();
        }

        // Change the view without anchor scrolling
        window.scrollTo(0, 0);
    }


    // Open Dashboard by default
    showSection("dashboard");


    // Sidebar navigation
    navLinks.forEach(link => {

        link.addEventListener("click", event => {

            const sectionId = link.getAttribute("href")?.substring(1);

            if (sections.some(section => section.id === sectionId)) {

                event.preventDefault();

                showSection(sectionId);
            }
        });
    });


    // Dashboard "View all" links
    mainContent?.querySelectorAll('a[href^="#"]').forEach(link => {

        if (link.classList.contains("nav-link")) {
            return;
        }

        link.addEventListener("click", event => {

            const sectionId = link.getAttribute("href").substring(1);

            if (sections.some(section => section.id === sectionId)) {

                event.preventDefault();

                showSection(sectionId);
            }
        });
    });


    // =====================================
    // 5. MOBILE SIDEBAR
    // =====================================

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    if (menuToggle && sidebar) {

        menuToggle.addEventListener("click", () => {

            const isOpen = sidebar.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );
        });

        navLinks.forEach(link => {

            link.addEventListener("click", () => {

                sidebar.classList.remove("open");

                menuToggle.setAttribute(
                    "aria-expanded",
                    "false"
                );
            });
        });
    }


    // =====================================
    // 6. APPLICATION INITIALIZATION
    // =====================================

    console.log("StudyFlow application initialized successfully.");

});

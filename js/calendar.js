
/* =====================================
   STUDYFLOW - CALENDAR MODULE
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    // STORAGE KEYS
    const ASSIGNMENT_KEY = "studyflow_assignments_v1";
    const GOAL_KEY = "studyflow_goals_v1";

    // ELEMENTS
    const calendarGrid = document.getElementById("calendarGrid");
    const monthYear = document.getElementById("calendarMonthYear");
    const previousButton = document.getElementById("previousMonth");
    const nextButton = document.getElementById("nextMonth");
    const selectedDateTitle = document.getElementById("selectedDateTitle");
    const calendarEvents = document.getElementById("calendarEvents");

    // STOP IF CALENDAR HTML IS NOT PRESENT
    if (
        !calendarGrid ||
        !monthYear ||
        !previousButton ||
        !nextButton ||
        !selectedDateTitle ||
        !calendarEvents
    ) {
        return;
    }

    // DATE HELPERS
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    let currentMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    let selectedDate = new Date(today);

    // FORMAT DATE AS YYYY-MM-DD WITHOUT UTC CONVERSION
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // SAFELY READ LOCAL STORAGE
    function readStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error(`Could not read ${key}:`, error);
            return [];
        }
    }

    // ESCAPE TEXT BEFORE INSERTING IT INTO HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => {
            const characters = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return characters[character];
        });
    }

    // GET ASSIGNMENTS AND GOALS
    function getCalendarEvents() {

        const assignments = readStorage(ASSIGNMENT_KEY);
        const goals = readStorage(GOAL_KEY);

        const events = [];

        // ASSIGNMENT EVENTS
        assignments.forEach(assignment => {

            const date =
                assignment.dueDate ||
                assignment.due ||
                assignment.date;

            if (!date) return;

            const isCompleted =
                assignment.completed === true ||
                assignment.status === "completed";

            events.push({
                date: String(date).slice(0, 10),
                title: assignment.title || assignment.name || "Untitled Assignment",
                type: "assignment",
                label: "Assignment",
                completed: isCompleted
            });

        });

        // STUDY GOAL EVENTS
        goals.forEach(goal => {

            const date =
                goal.deadline ||
                goal.targetDate ||
                goal.dueDate;

            if (!date) return;

            events.push({
                date: String(date).slice(0, 10),
                title: goal.title || goal.name || "Untitled Study Goal",
                type: "goal",
                label: "Study Goal",
                completed: Number(goal.progress) >= 100
            });

        });

        return events;
    }

    // GET EVENTS FOR A PARTICULAR DATE
    function getEventsForDate(date) {

        const dateString = formatDate(date);

        return getCalendarEvents().filter(event => {
            return event.date === dateString;
        });

    }

    // DISPLAY EVENTS FOR SELECTED DATE
    function renderSelectedDateEvents() {

        const dateString = formatDate(selectedDate);
        const events = getEventsForDate(selectedDate);

        selectedDateTitle.textContent =
            selectedDate.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });

        if (events.length === 0) {

            calendarEvents.innerHTML = `
                <div class="calendar-empty">
                    <span class="calendar-empty-icon">✦</span>
                    <p>No assignments or study goals for this date.</p>
                </div>
            `;

            return;
        }

        calendarEvents.innerHTML = events.map(event => {

            const statusText = event.completed
                ? "Completed"
                : "Upcoming";

            return `
                <div class="calendar-event-item ${event.type}">

                    <div class="calendar-event-indicator"></div>

                    <div class="calendar-event-details">
                        <strong>${escapeHTML(event.title)}</strong>
                        <span>${event.label}</span>
                    </div>

                    <span class="calendar-event-status ${event.completed ? "completed" : ""}">
                        ${statusText}
                    </span>

                </div>
            `;

        }).join("");

    }

    // DRAW CALENDAR
    function renderCalendar() {

        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        monthYear.textContent = currentMonth.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // INCLUDE PREVIOUS MONTH DATES
        const previousMonthDays = new Date(year, month, 0).getDate();

        const events = getCalendarEvents();

        let calendarHTML = "";

        for (let i = 0; i < 42; i++) {

            let date;
            let isOtherMonth = false;

            if (i < firstDay) {

                const day = previousMonthDays - firstDay + i + 1;

                date = new Date(year, month - 1, day);
                isOtherMonth = true;

            } else if (i >= firstDay + daysInMonth) {

                const day = i - firstDay - daysInMonth + 1;

                date = new Date(year, month + 1, day);
                isOtherMonth = true;

            } else {

                const day = i - firstDay + 1;

                date = new Date(year, month, day);

            }

            const dateString = formatDate(date);

            const isToday = dateString === formatDate(today);
            const isSelected = dateString === formatDate(selectedDate);

            const hasEvent = events.some(event => event.date === dateString);

            const classes = [
                "calendar-day",
                isOtherMonth ? "other-month" : "",
                isToday ? "today" : "",
                isSelected ? "selected" : "",
                hasEvent ? "has-event" : ""
            ].filter(Boolean).join(" ");

            calendarHTML += `
                <button
                    type="button"
                    class="${classes}"
                    data-date="${dateString}"
                    aria-label="${date.toDateString()}"
                    aria-pressed="${isSelected}"
                >
                    <span class="calendar-day-number">${date.getDate()}</span>
                    ${hasEvent ? '<span class="calendar-day-dot"></span>' : ""}
                </button>
            `;

        }

        calendarGrid.innerHTML = calendarHTML;

        renderSelectedDateEvents();

    }

    // SELECT A DATE
    calendarGrid.addEventListener("click", event => {

        const dayButton = event.target.closest(".calendar-day");

        if (!dayButton) return;

        const dateString = dayButton.dataset.date;

        const [year, month, day] = dateString.split("-").map(Number);

        selectedDate = new Date(year, month - 1, day);

        currentMonth = new Date(year, month - 1, 1);

        renderCalendar();

    });

    // PREVIOUS MONTH
    previousButton.addEventListener("click", () => {

        currentMonth.setMonth(currentMonth.getMonth() - 1);

        selectedDate = new Date(
            currentMonth.getFullYear(),
            currentMonth.getMonth(),
            1
        );

        renderCalendar();

    });

    // NEXT MONTH
    nextButton.addEventListener("click", () => {

        currentMonth.setMonth(currentMonth.getMonth() + 1);

        selectedDate = new Date(
            currentMonth.getFullYear(),
            currentMonth.getMonth(),
            1
        );

        renderCalendar();

    });

    // INITIAL RENDER
    renderCalendar();

    // REFRESH CALENDAR WHEN OTHER MODULES CHANGE STORAGE
    window.addEventListener("storage", renderCalendar);

    // REFRESH WHEN USER RETURNS TO THE PAGE
    window.addEventListener("focus", renderCalendar);

});

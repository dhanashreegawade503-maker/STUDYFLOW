
/* =====================================
   STUDYFLOW - DYNAMIC DASHBOARD MODULE
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. STORAGE KEYS
    // =====================================

    const TIMETABLE_KEY = "studyflow_timetable_v2";
    const ASSIGNMENT_KEY = "studyflow_assignments_v1";
    const ATTENDANCE_KEY = "studyflow_attendance_v1";
    const GOAL_KEY = "studyflow_goals_v1";
    const STUDY_HOURS_KEY = "studyflow_study_hours_v1";


    // =====================================
    // 2. HTML ELEMENTS
    // =====================================

    const countElement = document.getElementById("classesTodayCount");
    const scheduleElement = document.getElementById("todayScheduleList");

    const pendingAssignmentsElement =
        document.getElementById("dashboardPendingAssignments");

    const attendanceElement =
        document.getElementById("dashboardAttendancePercentage");

    const activeGoalsElement =
        document.getElementById("dashboardActiveGoals");

    const assignmentListElement =
        document.getElementById("dashboardAssignmentList");

    const goalsListElement =
        document.getElementById("dashboardGoalsList");

    const studyChartElement =
        document.getElementById("weeklyStudyChart");

    const weeklyTotalElement =
        document.getElementById("weeklyStudyTotal");

    const studyHoursForm =
        document.getElementById("studyHoursForm");

    const studyHoursDate =
        document.getElementById("studyHoursDate");

    const studyHoursValue =
        document.getElementById("studyHoursValue");

    const studyHoursMessage =
        document.getElementById("studyHoursMessage");


    // =====================================
    // 3. GENERAL FUNCTIONS
    // =====================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);

    }


    function getTodayDate() {

        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;

    }


    function formatDate(dateString) {

        if (!dateString) return "No date";

        const [year, month, day] = dateString.split("-").map(Number);

        const date = new Date(year, month - 1, day);

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

    }


    function formatTime(time) {

        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time || "")) {
            return "--:--";
        }

        const [hours, minutes] = time.split(":");
        const date = new Date();

        date.setHours(Number(hours), Number(minutes), 0, 0);

        return date.toLocaleTimeString("en-IN", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        });

    }


    // =====================================
    // 4. LOAD LOCAL STORAGE DATA
    // =====================================

    function loadData(key) {

        try {

            const savedData = localStorage.getItem(key);

            if (!savedData) {
                return [];
            }

            const parsedData = JSON.parse(savedData);

            return Array.isArray(parsedData) ? parsedData : [];

        } catch (error) {

            console.error(
                `Dashboard: Unable to load ${key}.`,
                error
            );

            return [];

        }

    }


    // =====================================
    // 5. TIMETABLE DATA
    // =====================================

    function renderSchedule() {

        if (!countElement || !scheduleElement) return;

        const days = [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
        ];

        const today = days[new Date().getDay()];

        const classes = loadData(TIMETABLE_KEY);

        const todayClasses = classes
            .filter(item =>
                item &&
                item.day === today &&
                typeof item.subject === "string" &&
                typeof item.start === "string" &&
                typeof item.end === "string"
            )
            .sort((a, b) =>
                a.start.localeCompare(b.start)
            );

        countElement.textContent = todayClasses.length;

        if (todayClasses.length === 0) {

            scheduleElement.innerHTML = `
                <p class="schedule-empty">
                    No classes scheduled for today.
                </p>
            `;

            return;
        }

        scheduleElement.innerHTML = todayClasses.map(item => {

            return `
                <div class="schedule-item">

                    <div class="schedule-time">
                        ${formatTime(item.start)}
                        <span>${formatTime(item.end)}</span>
                    </div>

                    <div class="schedule-details">
                        <strong>${escapeHTML(item.subject)}</strong>
                        <span>
                            ${escapeHTML(item.type || "Class")}
                            ·
                            ${escapeHTML(item.room || "Location not specified")}
                        </span>
                    </div>

                </div>
            `;

        }).join("");

    }


    // =====================================
    // 6. ASSIGNMENTS DATA
    // =====================================

    function getAssignmentStatus(assignment) {

        if (assignment.completed === true) {
            return "completed";
        }

        if (assignment.dueDate < getTodayDate()) {
            return "overdue";
        }

        return "pending";

    }


    function renderAssignments() {

        const assignments = loadData(ASSIGNMENT_KEY);

        const pendingAssignments = assignments.filter(
            item => getAssignmentStatus(item) === "pending"
        );

        if (pendingAssignmentsElement) {

            pendingAssignmentsElement.textContent =
                pendingAssignments.length;

        }

        if (!assignmentListElement) return;

        const upcomingAssignments = pendingAssignments
            .sort((a, b) =>
                a.dueDate.localeCompare(b.dueDate)
            )
            .slice(0, 3);

        if (upcomingAssignments.length === 0) {

            assignmentListElement.innerHTML = `
                <p class="schedule-empty">
                    No upcoming assignments.
                </p>
            `;

            return;
        }

        assignmentListElement.innerHTML =
            upcomingAssignments.map(assignment => {

                const priority = ["low", "medium", "high"].includes(
                    String(assignment.priority).toLowerCase()
                )
                    ? String(assignment.priority).toLowerCase()
                    : "medium";

                return `
                    <div class="assignment-item">

                        <div>
                            <strong>
                                ${escapeHTML(assignment.title)}
                            </strong>

                            <span>
                                ${escapeHTML(assignment.subject)}
                                · Due ${formatDate(assignment.dueDate)}
                            </span>
                        </div>

                        <span class="priority ${priority}">
                            ${priority.charAt(0).toUpperCase() + priority.slice(1)}
                        </span>

                    </div>
                `;

            }).join("");

    }


    // =====================================
    // 7. ATTENDANCE DATA
    // =====================================

    function renderAttendance() {

        if (!attendanceElement) return;

        const records = loadData(ATTENDANCE_KEY);

        const totalClasses = records.length;

        const attendedClasses = records.filter(
            record => record.status === "present"
        ).length;

        const percentage = totalClasses > 0
            ? (attendedClasses / totalClasses) * 100
            : 0;

        attendanceElement.textContent =
            `${percentage.toFixed(1)}%`;

    }


    // =====================================
    // 8. STUDY GOALS DATA
    // =====================================

    function getGoalStatus(goal) {

        if (Number(goal.progress) >= 100) {
            return "completed";
        }

        if (goal.deadline < getTodayDate()) {
            return "overdue";
        }

        return "active";

    }


    function renderGoals() {

        const goals = loadData(GOAL_KEY);

        const activeGoals = goals.filter(
            goal => getGoalStatus(goal) === "active"
        );

        if (activeGoalsElement) {

            activeGoalsElement.textContent =
                activeGoals.length;

        }

        if (!goalsListElement) return;

        const visibleGoals = [...goals]
            .sort((a, b) =>
                String(a.deadline || "").localeCompare(
                    String(b.deadline || "")
                )
            )
            .slice(0, 3);

        if (visibleGoals.length === 0) {

            goalsListElement.innerHTML = `
                <p class="schedule-empty">
                    No study goals added yet.
                </p>
            `;

            return;
        }

        goalsListElement.innerHTML = visibleGoals.map(goal => {

            const progress = Math.min(
                100,
                Math.max(0, Number(goal.progress) || 0)
            );

            const status = getGoalStatus(goal);

            return `
                <div class="goal-item">

                    <div class="goal-info">

                        <strong>
                            ${escapeHTML(goal.title)}
                        </strong>

                        <span>
                            ${progress}% completed
                            · ${status.charAt(0).toUpperCase() + status.slice(1)}
                        </span>

                    </div>

                    <div class="progress-track">

                        <div
                            class="progress-fill"
                            style="width: ${progress}%">
                        </div>

                    </div>

                </div>
            `;

        }).join("");

    }


    // =====================================
    // 9. WEEKLY STUDY HOURS
    // =====================================

    function getWeekDates() {

        const today = new Date();

        today.setHours(0, 0, 0, 0);

        const day = today.getDay();

        // Monday is the first day of the week.
        const difference = day === 0 ? -6 : 1 - day;

        const monday = new Date(today);

        monday.setDate(today.getDate() + difference);

        const weekDates = [];

        for (let i = 0; i < 7; i++) {

            const date = new Date(monday);

            date.setDate(monday.getDate() + i);

            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const dateDay = String(date.getDate()).padStart(2, "0");

            weekDates.push({
                date: `${year}-${month}-${dateDay}`,
                day: date.toLocaleDateString("en-IN", {
                    weekday: "short"
                })
            });

        }

        return weekDates;

    }


    function getStudyHours() {

        return loadData(STUDY_HOURS_KEY);

    }


    function renderStudyChart() {

        if (!studyChartElement || !weeklyTotalElement) return;

        const records = getStudyHours();
        const weekDates = getWeekDates();

        const weeklyData = weekDates.map(day => {

            const record = records.find(
                item => item.date === day.date
            );

            return {
                date: day.date,
                day: day.day,
                hours: record ? Number(record.hours) || 0 : 0
            };

        });

        const totalHours = weeklyData.reduce(
            (total, day) => total + day.hours,
            0
        );

        const highestHours = Math.max(
            ...weeklyData.map(day => day.hours),
            1
        );

        weeklyTotalElement.textContent =
            `${Number(totalHours.toFixed(2))} hrs`;

        studyChartElement.innerHTML = weeklyData.map(day => {

            const barHeight = day.hours > 0
                ? Math.max(3, (day.hours / highestHours) * 100)
                : 0;

            return `
                <div class="chart-column">

                    <span class="study-chart-hours">
                        ${day.hours}h
                    </span>

                    <div
                        class="bar"
                        style="height: ${barHeight}%"
                        title="${day.hours} study hours">
                    </div>

                    <span>${day.day}</span>

                </div>
            `;

        }).join("");

    }


    // =====================================
    // 10. STUDY HOURS FORM
    // =====================================

    function showStudyHoursMessage(message, success = true) {

        if (!studyHoursMessage) return;

        studyHoursMessage.textContent = message;

        studyHoursMessage.className = success
            ? "study-hours-success"
            : "study-hours-error";

    }


    function loadSelectedStudyHours() {

        if (!studyHoursDate || !studyHoursValue) return;

        const selectedDate = studyHoursDate.value;

        const records = getStudyHours();

        const existingRecord = records.find(
            item => item.date === selectedDate
        );

        if (existingRecord) {

            studyHoursValue.value = existingRecord.hours;

            showStudyHoursMessage(
                "Existing study hours loaded. You can update them."
            );

        } else {

            studyHoursValue.value = "";

            if (studyHoursMessage) {
                studyHoursMessage.textContent = "";
            }

        }

    }


    if (studyHoursDate) {

        studyHoursDate.value = getTodayDate();
        studyHoursDate.max = getTodayDate();

        studyHoursDate.addEventListener(
            "change",
            loadSelectedStudyHours
        );

    }


    if (studyHoursForm) {

        studyHoursForm.addEventListener("submit", event => {

            event.preventDefault();

            const selectedDate = studyHoursDate.value;
            const hours = Number(studyHoursValue.value);

            if (!selectedDate || studyHoursValue.value === "") {

                showStudyHoursMessage(
                    "Please enter the date and study hours.",
                    false
                );

                return;
            }

            if (selectedDate > getTodayDate()) {

                showStudyHoursMessage(
                    "You cannot enter study hours for a future date.",
                    false
                );

                return;
            }

            if (
                !Number.isFinite(hours) ||
                hours < 0 ||
                hours > 24
            ) {

                showStudyHoursMessage(
                    "Study hours must be between 0 and 24.",
                    false
                );

                return;
            }

            let records = getStudyHours();

            const existingIndex = records.findIndex(
                item => item.date === selectedDate
            );

            const studyRecord = {
                date: selectedDate,
                hours: Number(hours.toFixed(2))
            };

            if (existingIndex !== -1) {

                records[existingIndex] = studyRecord;

            } else {

                records.push(studyRecord);

            }

            try {

                localStorage.setItem(
                    STUDY_HOURS_KEY,
                    JSON.stringify(records)
                );

                renderStudyChart();

                showStudyHoursMessage(
                    "Study hours saved successfully!"
                );

                window.dispatchEvent(
                    new CustomEvent("studyflow:dataChanged", {
                        detail: {
                            key: STUDY_HOURS_KEY
                        }
                    })
                );

            } catch (error) {

                console.error(
                    "Dashboard: Unable to save study hours.",
                    error
                );

                showStudyHoursMessage(
                    "Unable to save study hours. Check browser storage.",
                    false
                );

            }

        });

    }


    // =====================================
    // 11. REFRESH ENTIRE DASHBOARD
    // =====================================

    function refreshDashboard() {

        renderSchedule();

        renderAssignments();

        renderAttendance();

        renderGoals();

        renderStudyChart();

    }


    // =====================================
    // 12. AUTOMATIC DATA UPDATES
    // =====================================

    // Updates from other modules in the same browser tab.
    window.addEventListener("studyflow:dataChanged", event => {

        const changedKey = event.detail?.key;

        const relevantKeys = [
            TIMETABLE_KEY,
            ASSIGNMENT_KEY,
            ATTENDANCE_KEY,
            GOAL_KEY,
            STUDY_HOURS_KEY
        ];

        if (!changedKey || relevantKeys.includes(changedKey)) {
            refreshDashboard();
        }

    });


    // Updates when localStorage changes in another tab.
    window.addEventListener("storage", event => {

        const relevantKeys = [
            TIMETABLE_KEY,
            ASSIGNMENT_KEY,
            ATTENDANCE_KEY,
            GOAL_KEY,
            STUDY_HOURS_KEY
        ];

        if (relevantKeys.includes(event.key)) {
            refreshDashboard();
        }

    });


    // Refresh when the user returns to the application.
    window.addEventListener("focus", refreshDashboard);


    document.addEventListener("visibilitychange", () => {

        if (!document.hidden) {
            refreshDashboard();
        }

    });


    // Refresh when Dashboard navigation is clicked.
    document.querySelectorAll('a[href="#dashboard"]').forEach(link => {

        link.addEventListener("click", refreshDashboard);

    });


    // =====================================
    // 13. INITIALISE DASHBOARD
    // =====================================

    refreshDashboard();

    console.log(
        "StudyFlow Dynamic Dashboard loaded successfully."
    );

});

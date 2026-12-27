
/* =====================================
   STUDYFLOW - ATTENDANCE MODULE
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    // STORAGE KEYS
    const TIMETABLE_KEY = "studyflow_timetable_v2";
    const ATTENDANCE_KEY = "studyflow_attendance_v1";

    // ATTENDANCE REQUIREMENTS
    const OVERALL_REQUIREMENT = 75;
    const SUBJECT_REQUIREMENT = 50;

    // HTML ELEMENTS
    const attendanceForm = document.getElementById("attendanceForm");
    const subjectSelect = document.getElementById("attendanceSubject");
    const dateInput = document.getElementById("attendanceDate");
    const statusSelect = document.getElementById("attendanceStatus");

    const percentageElement = document.getElementById("attendancePercentage");
    const eligibilityElement = document.getElementById("overallEligibility");
    const eligibilityMessage = document.getElementById("overallEligibilityMessage");
    const attendedElement = document.getElementById("classesAttended");
    const totalElement = document.getElementById("totalAttendanceClasses");

    const subjectList = document.getElementById("subjectAttendanceList");
    const eligibilityDetails = document.getElementById("attendanceEligibilityDetails");

    // CHECK HTML ELEMENTS
    if (
        !attendanceForm ||
        !subjectSelect ||
        !dateInput ||
        !statusSelect ||
        !percentageElement ||
        !eligibilityElement ||
        !eligibilityMessage ||
        !attendedElement ||
        !totalElement ||
        !subjectList ||
        !eligibilityDetails
    ) {
        console.error("StudyFlow: Attendance HTML elements are missing.");
        return;
    }

    // GET TODAY'S DATE
    function getTodayDate() {
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    dateInput.value = getTodayDate();
    dateInput.max = getTodayDate();

    // ESCAPE HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

    // READ TIMETABLE DATA
    function getTimetableClasses() {
        try {
            const savedData = localStorage.getItem(TIMETABLE_KEY);

            if (!savedData) {
                return [];
            }

            const classes = JSON.parse(savedData);

            if (!Array.isArray(classes)) {
                console.error("StudyFlow: Timetable data is not an array.");
                return [];
            }

            return classes;

        } catch (error) {
            console.error("StudyFlow: Unable to read timetable.", error);
            return [];
        }
    }

    // GET UNIQUE SUBJECTS
    function getTimetableSubjects() {

        const classes = getTimetableClasses();

        const subjects = classes
            .map(item => {
                return String(
                    item.subject ?? item.className ?? ""
                ).trim();
            })
            .filter(subject => subject.length > 0);

        return [...new Map(
            subjects.map(subject => [
                subject.toLowerCase(),
                subject
            ])
        ).values()].sort((a, b) => a.localeCompare(b));
    }

    // LOAD SUBJECTS INTO DROPDOWN
    function loadSubjects() {

        const previousValue = subjectSelect.value;
        const subjects = getTimetableSubjects();

        subjectSelect.innerHTML = "";

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Select Subject";

        subjectSelect.appendChild(defaultOption);

        subjects.forEach(subject => {

            const option = document.createElement("option");

            option.value = subject;
            option.textContent = subject;

            subjectSelect.appendChild(option);

        });

        if (subjects.includes(previousValue)) {
            subjectSelect.value = previousValue;
        }

        if (subjects.length === 0) {

            subjectList.innerHTML = `
                <p>
                    No subjects found. Please add classes to your Timetable first.
                </p>
            `;

            console.warn(
                "StudyFlow: No timetable subjects found in localStorage.",
                getTimetableClasses()
            );
        }

        console.log("StudyFlow subjects loaded:", subjects);
    }

    // READ ATTENDANCE RECORDS
    function getAttendanceRecords() {

        try {
            const savedData = localStorage.getItem(ATTENDANCE_KEY);

            if (!savedData) {
                return [];
            }

            const records = JSON.parse(savedData);

            return Array.isArray(records) ? records : [];

        } catch (error) {
            console.error("StudyFlow: Unable to read attendance records.", error);
            return [];
        }
    }

    // SAVE ATTENDANCE RECORDS
    function saveRecords(records) {

        try {

            localStorage.setItem(
                ATTENDANCE_KEY,
                JSON.stringify(records)
            );

            // NOTIFY DASHBOARD AFTER SUCCESSFUL SAVE
            window.dispatchEvent(
                new CustomEvent("studyflow:dataChanged", {
                    detail: {
                        key: ATTENDANCE_KEY
                    }
                })
            );

            return true;

        } catch (error) {

            console.error("StudyFlow: Unable to save attendance.", error);

            alert("Unable to save attendance. Please check browser storage.");

            return false;
        }
    }

    // CALCULATE ATTENDANCE
    function calculateAttendance(records) {

        const subjects = getTimetableSubjects();

        const totalClasses = records.length;

        const attendedClasses = records.filter(
            record => record.status === "present"
        ).length;

        const overallPercentage = totalClasses > 0
            ? (attendedClasses / totalClasses) * 100
            : 0;

        const subjectStats = subjects.map(subject => {

            const subjectRecords = records.filter(
                record => record.subject === subject
            );

            const attended = subjectRecords.filter(
                record => record.status === "present"
            ).length;

            const total = subjectRecords.length;

            const percentage = total > 0
                ? (attended / total) * 100
                : 0;

            return {
                subject,
                attended,
                total,
                percentage,
                eligible: total > 0 &&
                    percentage >= SUBJECT_REQUIREMENT
            };

        });

        const allSubjectsEligible =
            subjectStats.length > 0 &&
            subjectStats.every(item => item.eligible);

        const overallEligible =
            totalClasses > 0 &&
            overallPercentage >= OVERALL_REQUIREMENT &&
            allSubjectsEligible;

        return {
            totalClasses,
            attendedClasses,
            overallPercentage,
            subjectStats,
            overallEligible
        };
    }

    // RENDER SUMMARY
    function renderSummary(stats) {

        percentageElement.textContent =
            `${stats.overallPercentage.toFixed(1)}%`;

        attendedElement.textContent = stats.attendedClasses;
        totalElement.textContent = stats.totalClasses;

        if (stats.totalClasses === 0) {

            eligibilityElement.textContent = "Pending";

            eligibilityMessage.textContent =
                "Record attendance to calculate.";

        } else if (stats.overallEligible) {

            eligibilityElement.textContent = "Eligible";

            eligibilityMessage.textContent =
                "Both attendance requirements met.";

        } else {

            eligibilityElement.textContent = "Not Eligible";

            eligibilityMessage.textContent =
                "One or more attendance requirements not met.";
        }
    }

    // RENDER SUBJECT-WISE ATTENDANCE
    function renderSubjects(stats) {

        if (stats.subjectStats.length === 0) {

            subjectList.innerHTML = `
                <p>No subjects found. Add subjects to your Timetable first.</p>
            `;

            return;
        }

        subjectList.innerHTML = stats.subjectStats.map(item => {

            let statusText = "Not recorded";
            let statusClass = "pending";

            if (item.total > 0) {

                statusText = item.eligible
                    ? "Eligible"
                    : "Below 50%";

                statusClass = item.eligible
                    ? "eligible"
                    : "not-eligible";
            }

            return `
                <div class="subject-attendance-item">

                    <div class="subject-attendance-info">

                        <strong>${escapeHTML(item.subject)}</strong>

                        <span>
                            ${item.attended} / ${item.total} classes attended
                        </span>

                    </div>

                    <div class="subject-attendance-progress">

                        <div class="progress-track">

                            <div
                                class="progress-fill"
                                style="width: ${item.percentage}%"
                            ></div>

                        </div>

                        <strong>${item.percentage.toFixed(1)}%</strong>

                    </div>

                    <span class="attendance-status ${statusClass}">
                        ${statusText}
                    </span>

                </div>
            `;

        }).join("");
    }

    // RENDER ELIGIBILITY DETAILS
    function renderEligibility(stats) {

        const overallPassed =
            stats.totalClasses > 0 &&
            stats.overallPercentage >= OVERALL_REQUIREMENT;

        const subjectPassed =
            stats.subjectStats.length > 0 &&
            stats.subjectStats.every(item => item.eligible);

        eligibilityDetails.innerHTML = `

            <div class="eligibility-item">

                <strong>Overall Attendance Requirement (75%)</strong>

                <span class="${
                    stats.totalClasses === 0
                        ? "pending"
                        : overallPassed ? "eligible" : "not-eligible"
                }">

                    ${
                        stats.totalClasses === 0
                            ? "Pending"
                            : overallPassed ? "Passed" : "Not Met"
                    }

                </span>

            </div>

            <div class="eligibility-item">

                <strong>Individual Subject Requirement (50%)</strong>

                <span class="${
                    stats.subjectStats.length === 0
                        ? "pending"
                        : subjectPassed ? "eligible" : "not-eligible"
                }">

                    ${
                        stats.subjectStats.length === 0
                            ? "Pending"
                            : subjectPassed ? "Passed" : "Not Met"
                    }

                </span>

            </div>

            <p>
                Full eligibility requires at least 75% overall attendance
                and at least 50% attendance in every subject.
            </p>
        `;
    }

    // REFRESH ATTENDANCE
    function refreshAttendance() {

        const records = getAttendanceRecords();

        const stats = calculateAttendance(records);

        renderSummary(stats);
        renderSubjects(stats);
        renderEligibility(stats);
    }

    // SAVE ATTENDANCE
    attendanceForm.addEventListener("submit", event => {

        event.preventDefault();

        const subject = subjectSelect.value;
        const date = dateInput.value;
        const status = statusSelect.value;

        if (!subject || !date || !status) {

            alert("Please complete all attendance fields.");

            return;
        }

        if (date > getTodayDate()) {

            alert("You cannot record attendance for a future date.");

            return;
        }

        const records = getAttendanceRecords();

        const duplicate = records.some(record =>
            record.subject === subject &&
            record.date === date
        );

        if (duplicate) {

            alert(
                "Attendance for this subject and date has already been recorded."
            );

            return;
        }

        records.push({
            subject,
            date,
            status,
            createdAt: new Date().toISOString()
        });

        if (saveRecords(records)) {

            attendanceForm.reset();

            dateInput.value = getTodayDate();

            refreshAttendance();

            alert("Attendance saved successfully!");
        }
    });

    // INITIALISE MODULE
    loadSubjects();
    refreshAttendance();

    // REFRESH WHEN LOCAL STORAGE CHANGES IN ANOTHER TAB
    window.addEventListener("storage", event => {

        if (event.key === TIMETABLE_KEY) {

            loadSubjects();
            refreshAttendance();

        }

        if (event.key === ATTENDANCE_KEY) {

            refreshAttendance();

        }
    });

    // REFRESH WHEN TIMETABLE CHANGES IN THE SAME TAB
    window.addEventListener("studyflow:dataChanged", event => {

        if (event.detail?.key === TIMETABLE_KEY) {

            loadSubjects();
            refreshAttendance();

        }

    });

    // REFRESH WHEN RETURNING TO ATTENDANCE PAGE
    window.addEventListener("focus", () => {

        loadSubjects();
        refreshAttendance();

    });

    console.log("StudyFlow Attendance module loaded successfully.");

});


/* =====================================
   STUDYFLOW - TIMETABLE MODULE
   FE | SEMESTER 1 | DIVISION C | BATCH C2
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS
    const addButton = document.getElementById("addClassButton");
    const formPanel = document.getElementById("classFormPanel");
    const classForm = document.getElementById("classForm");
    const cancelButton = document.getElementById("cancelClassButton");
    const formTitle = document.getElementById("classFormTitle");
    const saveButton = document.getElementById("saveClassButton");
    const timetableList = document.getElementById("timetableList");
    const dayFilter = document.getElementById("dayFilter");
    const classCount = document.getElementById("classCount");

    // FORM INPUTS
    const classId = document.getElementById("classId");
    const subject = document.getElementById("subject");
    const classDay = document.getElementById("classDay");
    const startTime = document.getElementById("startTime");
    const endTime = document.getElementById("endTime");
    const classType = document.getElementById("classType");
    const classRoom = document.getElementById("classRoom");

    // CHECK REQUIRED ELEMENTS
    if (
        !addButton || !formPanel || !classForm ||
        !cancelButton || !formTitle || !saveButton ||
        !timetableList || !dayFilter || !classCount
    ) {
        console.error("StudyFlow Timetable: Required HTML elements missing.");
        return;
    }

    // WEEKDAY ORDER
    const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
    ];

    // =====================================
    // DEFAULT C2 COLLEGE TIMETABLE
    // =====================================

    const STORAGE_KEY = "studyflow_timetable_v2";

    const defaultClasses = [

        // MONDAY
        {
            id: "mon1", subject: "PCE",
            day: "Monday", start: "10:00", end: "11:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "mon2", subject: "AP",
            day: "Monday", start: "11:00", end: "12:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "mon3", subject: "UHV",
            day: "Monday", start: "12:00", end: "13:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "mon4", subject: "AM-I",
            day: "Monday", start: "13:30", end: "14:30",
            type: "Lecture", room: "F-107"
        },
        {
            id: "mon5", subject: "BEE",
            day: "Monday", start: "14:30", end: "15:30",
            type: "Lecture", room: "F-107"
        },
        {
            id: "mon6", subject: "AM-I Tutorial",
            day: "Monday", start: "15:30", end: "16:30",
            type: "Tutorial", room: "C2"
        },
        {
            id: "mon7", subject: "Library",
            day: "Monday", start: "16:30", end: "17:30",
            type: "Library", room: "C2"
        },

        // TUESDAY
        {
            id: "tue1", subject: "AC",
            day: "Tuesday", start: "10:00", end: "11:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "tue2", subject: "EM",
            day: "Tuesday", start: "11:00", end: "12:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "tue3", subject: "AP",
            day: "Tuesday", start: "12:00", end: "13:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "tue4", subject: "PCE",
            day: "Tuesday", start: "13:30", end: "14:30",
            type: "Lecture", room: "F-107"
        },
        {
            id: "tue5", subject: "BEE",
            day: "Tuesday", start: "14:30", end: "15:30",
            type: "Lecture", room: "F-107"
        },
        {
            id: "tue6", subject: "NPTEL / SWAYAM",
            day: "Tuesday", start: "15:30", end: "17:30",
            type: "Online Learning", room: "Online"
        },

        // WEDNESDAY
        {
            id: "wed1", subject: "CP",
            day: "Wednesday", start: "10:00", end: "11:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "wed2", subject: "AM-I",
            day: "Wednesday", start: "11:00", end: "12:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "wed3", subject: "UHV",
            day: "Wednesday", start: "12:00", end: "13:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "wed4", subject: "BEE Practical",
            day: "Wednesday", start: "13:30", end: "15:30",
            type: "Practical", room: "C2"
        },
        {
            id: "wed5", subject: "Workshop-I Practical",
            day: "Wednesday", start: "15:30", end: "17:30",
            type: "Practical", room: "C2"
        },

        // THURSDAY
        {
            id: "thu1", subject: "BEE",
            day: "Thursday", start: "10:00", end: "11:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "thu2", subject: "CP",
            day: "Thursday", start: "11:00", end: "12:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "thu3", subject: "EM",
            day: "Thursday", start: "12:00", end: "13:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "thu4", subject: "PCE Practical",
            day: "Thursday", start: "13:30", end: "15:30",
            type: "Practical", room: "C2"
        },
        {
            id: "thu5", subject: "CP Practical",
            day: "Thursday", start: "15:30", end: "17:30",
            type: "Practical", room: "C2"
        },

        // FRIDAY
        {
            id: "fri1", subject: "AC",
            day: "Friday", start: "10:00", end: "11:00",
            type: "Lecture", room: "F-107"
        },
        {
            id: "fri2", subject: "AP",
            day: "Friday", start: "11:00", end: "12:00",
            type: "Practical", room: "C2"
        },
        {
            id: "fri3", subject: "AC",
            day: "Friday", start: "12:00", end: "13:00",
            type: "Practical", room: "C2"
        },
        {
            id: "fri4", subject: "MECH Practical",
            day: "Friday", start: "13:30", end: "15:30",
            type: "Practical", room: "C2"
        },
        {
            id: "fri5", subject: "Mentor",
            day: "Friday", start: "15:30", end: "17:30",
            type: "Mentoring", room: "College"
        }
    ];

    // LOAD SAVED CLASSES OR DEFAULT TIMETABLE
    let classes = [];

    try {
        const savedClasses = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "null"
        );

        if (Array.isArray(savedClasses)) {
            classes = savedClasses;
        } else {
            classes = [...defaultClasses];

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(classes)
            );
        }
    } catch (error) {
        console.error("Unable to load timetable:", error);
        classes = [...defaultClasses];
    }

    // =====================================
    // SAVE DATA
    // =====================================

    function saveClasses() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(classes)
            );

            // NOTIFY DASHBOARD AFTER SUCCESSFUL SAVE
            window.dispatchEvent(
                new CustomEvent("studyflow:dataChanged", {
                    detail: {
                        key: STORAGE_KEY
                    }
                })
            );

            return true;

        } catch (error) {

            alert("Unable to save your timetable.");
            console.error(error);

            return false;

        }

    }

    // ESCAPE HTML
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // FORMAT TIME
    function formatTime(time) {
        const [hours, minutes] = time.split(":");
        const date = new Date();

        date.setHours(Number(hours), Number(minutes));

        return date.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    // SHOW FORM
    function showForm() {
        formPanel.hidden = false;

        formPanel.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        if (subject) subject.focus();
    }

    // RESET FORM
    function resetForm() {
        classForm.reset();

        classId.value = "";
        formTitle.textContent = "Add New Class";
        saveButton.textContent = "Save Class";

        formPanel.hidden = true;
    }

    // =====================================
    // RENDER TIMETABLE
    // =====================================

    function renderTimetable() {

        const selectedDay = dayFilter.value;

        let filteredClasses = classes.filter(item =>
            selectedDay === "All" || item.day === selectedDay
        );

        filteredClasses.sort((a, b) => {

            const dayDifference =
                days.indexOf(a.day) - days.indexOf(b.day);

            if (dayDifference !== 0) {
                return dayDifference;
            }

            return a.start.localeCompare(b.start);
        });

        classCount.textContent =
            `${filteredClasses.length} ${
                filteredClasses.length === 1 ? "class" : "classes"
            } scheduled`;

        if (filteredClasses.length === 0) {

            timetableList.innerHTML = `
                <div class="empty-timetable">
                    <h3>No classes scheduled</h3>
                    <p>Your selected day has no scheduled classes.</p>
                </div>
            `;

            return;
        }

        const visibleDays = selectedDay === "All"
            ? days.filter(day =>
                filteredClasses.some(item => item.day === day)
            )
            : [selectedDay];

        timetableList.innerHTML = visibleDays.map(day => {

            const dayClasses = filteredClasses.filter(
                item => item.day === day
            );

            return `
                <div class="timetable-day">

                    <div class="timetable-day-heading">
                        ${day}
                    </div>

                    ${dayClasses.map(item => `

                        <article class="timetable-class">

                            <div class="class-time">
                                ${formatTime(item.start)}
                                <br>
                                ${formatTime(item.end)}
                            </div>

                            <div class="class-details">
                                <strong>
                                    ${escapeHTML(item.subject)}
                                </strong>

                                <span>
                                    ${escapeHTML(item.type)}
                                    · ${escapeHTML(item.room)}
                                </span>
                            </div>

                            <span class="class-type">
                                ${escapeHTML(item.type)}
                            </span>

                            <div class="class-actions">

                                <button
                                    type="button"
                                    data-action="edit"
                                    data-id="${escapeHTML(item.id)}">
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    data-action="delete"
                                    data-id="${escapeHTML(item.id)}">
                                    Delete
                                </button>

                            </div>

                        </article>

                    `).join("")}

                </div>
            `;

        }).join("");
    }

    // =====================================
    // ADD CLASS BUTTON
    // =====================================

    addButton.addEventListener("click", () => {
        resetForm();
        showForm();
    });

    // CANCEL BUTTON
    cancelButton.addEventListener("click", resetForm);

    // FILTER CLASSES
    dayFilter.addEventListener("change", renderTimetable);

    // =====================================
    // ADD OR UPDATE CLASS
    // =====================================

    classForm.addEventListener("submit", event => {

        event.preventDefault();

        const newClass = {

            id: classId.value || (
                window.crypto && crypto.randomUUID
                    ? crypto.randomUUID()
                    : String(Date.now())
            ),

            subject: subject.value.trim(),
            day: classDay.value,
            start: startTime.value,
            end: endTime.value,
            type: classType.value,
            room: classRoom.value.trim()
        };

        // VALIDATE TIME
        if (newClass.end <= newClass.start) {
            alert("End time must be later than start time.");
            return;
        }

        // CHECK OVERLAPPING CLASSES
        const overlappingClass = classes.find(item =>
            item.day === newClass.day &&
            item.id !== newClass.id &&
            newClass.start < item.end &&
            newClass.end > item.start
        );

        if (overlappingClass) {
            alert(
                `This time overlaps with ${overlappingClass.subject}.`
            );
            return;
        }

        const existingIndex = classes.findIndex(
            item => item.id === newClass.id
        );

        if (existingIndex !== -1) {
            classes[existingIndex] = newClass;
        } else {
            classes.push(newClass);
        }

        if (saveClasses()) {
            resetForm();
            renderTimetable();
        }

    });

    // =====================================
    // EDIT AND DELETE CLASSES
    // =====================================

    timetableList.addEventListener("click", event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        const selectedClass = classes.find(
            item => item.id === id
        );

        if (!selectedClass) return;

        // EDIT
        if (action === "edit") {

            classId.value = selectedClass.id;
            subject.value = selectedClass.subject;
            classDay.value = selectedClass.day;
            startTime.value = selectedClass.start;
            endTime.value = selectedClass.end;
            classType.value = selectedClass.type;
            classRoom.value = selectedClass.room;

            formTitle.textContent = "Edit Class";
            saveButton.textContent = "Update Class";

            showForm();
        }

        // DELETE
        if (action === "delete") {

            const confirmed = confirm(
                `Delete ${selectedClass.subject} from your timetable?`
            );

            if (!confirmed) return;

            const previousClasses = [...classes];

            classes = classes.filter(
                item => item.id !== id
            );

            if (saveClasses()) {
                renderTimetable();
            } else {
                classes = previousClasses;
            }

        }

    });

    // INITIALISE TIMETABLE
    renderTimetable();

    console.log(
        "StudyFlow C2 Timetable initialized successfully."
    );

});

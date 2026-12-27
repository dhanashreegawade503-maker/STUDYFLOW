
/* =====================================
   STUDYFLOW - ASSIGNMENTS MODULE
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    // STORAGE KEYS
    const TIMETABLE_KEY = "studyflow_timetable_v2";
    const ASSIGNMENT_KEY = "studyflow_assignments_v1";
    const SUBJECT_KEY = "studyflow_assignment_subjects_v1";

    // HTML ELEMENTS
    const form = document.getElementById("assignmentForm");
    const assignmentId = document.getElementById("assignmentId");
    const titleInput = document.getElementById("assignmentTitle");
    const subjectSelect = document.getElementById("assignmentSubject");
    const dueDateInput = document.getElementById("assignmentDueDate");
    const prioritySelect = document.getElementById("assignmentPriority");
    const saveButton = document.getElementById("saveAssignmentButton");
    const cancelButton = document.getElementById("cancelAssignmentButton");
    const filterSelect = document.getElementById("assignmentFilter");
    const assignmentList = document.getElementById("assignmentList");

    const totalElement = document.getElementById("totalAssignments");
    const pendingElement = document.getElementById("pendingAssignments");
    const completedElement = document.getElementById("completedAssignments");
    const overdueElement = document.getElementById("overdueAssignments");

    // CHECK REQUIRED ELEMENTS
    if (
        !form || !assignmentId || !titleInput ||
        !subjectSelect || !dueDateInput ||
        !prioritySelect || !assignmentList
    ) {
        console.error("StudyFlow Assignments: Required HTML elements missing.");
        return;
    }

    // LOAD DATA
    function loadData(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Unable to load data:", error);
            return [];
        }
    }

    let assignments = loadData(ASSIGNMENT_KEY);
    let customSubjects = loadData(SUBJECT_KEY);

    // SAVE DATA
    function saveData(key, data) {

        try {

            localStorage.setItem(key, JSON.stringify(data));

            // NOTIFY DASHBOARD AFTER SUCCESSFUL SAVE
            window.dispatchEvent(
                new CustomEvent("studyflow:dataChanged", {
                    detail: {
                        key: key
                    }
                })
            );

            return true;

        } catch (error) {

            console.error("Unable to save data:", error);
            alert("Unable to save your data.");
            return false;

        }
    }

    // ESCAPE HTML
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    // TODAY'S DATE
    function getToday() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // GET TIMETABLE SUBJECTS
    function getTimetableSubjects() {
        const timetable = loadData(TIMETABLE_KEY);

        return timetable
            .map(item => item.subject)
            .filter(Boolean);
    }

    // GET ALL SUBJECTS
    function getAllSubjects() {
        return [...new Set([
            ...getTimetableSubjects(),
            ...customSubjects
        ].map(subject => String(subject).trim())
         .filter(Boolean))];
    }

    // POPULATE SUBJECT DROPDOWN
    function renderSubjects() {
        const previousValue = subjectSelect.value;
        const subjects = getAllSubjects();

        subjectSelect.innerHTML = `
            <option value="">Select Subject</option>
            ${subjects.map(subject => `
                <option value="${escapeHTML(subject)}">
                    ${escapeHTML(subject)}
                </option>
            `).join("")}
        `;

        if (subjects.includes(previousValue)) {
            subjectSelect.value = previousValue;
        }
    }

    // ADD SUBJECT BUTTON
    const addSubjectButton = document.createElement("button");

    addSubjectButton.type = "button";
    addSubjectButton.textContent = "+ Add Subject";
    addSubjectButton.className = "add-subject-button";

    subjectSelect.insertAdjacentElement("afterend", addSubjectButton);

    addSubjectButton.addEventListener("click", () => {

        const subjectName = prompt("Enter the new subject name:");

        if (!subjectName || !subjectName.trim()) return;

        const cleanedName = subjectName.trim();

        const exists = getAllSubjects().some(
            subject => subject.toLowerCase() === cleanedName.toLowerCase()
        );

        if (exists) {
            alert("This subject already exists.");
            return;
        }

        customSubjects.push(cleanedName);

        if (saveData(SUBJECT_KEY, customSubjects)) {
            renderSubjects();
            subjectSelect.value = cleanedName;
        } else {
            customSubjects.pop();
        }
    });

    // RESET FORM
    function resetForm() {
        form.reset();
        assignmentId.value = "";
        saveButton.textContent = "Add Assignment";

        if (cancelButton) {
            cancelButton.hidden = true;
        }
    }

    // GET ASSIGNMENT STATUS
    function getStatus(assignment) {
        if (assignment.completed) return "completed";

        if (assignment.dueDate < getToday()) {
            return "overdue";
        }

        return "pending";
    }

    // UPDATE SUMMARY CARDS
    function updateSummary() {
        const completed = assignments.filter(
            item => getStatus(item) === "completed"
        ).length;

        const overdue = assignments.filter(
            item => getStatus(item) === "overdue"
        ).length;

        const pending = assignments.filter(
            item => getStatus(item) === "pending"
        ).length;

        if (totalElement) totalElement.textContent = assignments.length;
        if (pendingElement) pendingElement.textContent = pending;
        if (completedElement) completedElement.textContent = completed;
        if (overdueElement) overdueElement.textContent = overdue;
    }

    // RENDER ASSIGNMENTS
    function renderAssignments() {

        const filter = filterSelect ? filterSelect.value : "all";

        const filtered = assignments.filter(item =>
            filter === "all" || getStatus(item) === filter
        );

        updateSummary();

        if (filtered.length === 0) {
            assignmentList.innerHTML = `
                <div class="empty-assignments">
                    <h3>No assignments found</h3>
                    <p>Add an assignment to get started.</p>
                </div>
            `;
            return;
        }

        assignmentList.innerHTML = filtered.map(item => {

            const status = getStatus(item);

            return `
                <article class="assignment-card ${status}">

                    <div class="assignment-main">

                        <label class="assignment-checkbox">
                            <input
                                type="checkbox"
                                data-action="complete"
                                data-id="${escapeHTML(item.id)}"
                                ${item.completed ? "checked" : ""}
                            >

                            <span class="assignment-title">
                                ${escapeHTML(item.title)}
                            </span>
                        </label>

                        <div class="assignment-details">
                            <span>${escapeHTML(item.subject)}</span>
                            <span>Due: ${escapeHTML(item.dueDate)}</span>
                            <span class="priority-${escapeHTML(item.priority)}">
                                ${escapeHTML(item.priority)} Priority
                            </span>
                            <span class="assignment-status">
                                ${status.charAt(0).toUpperCase() + status.slice(1)}
                            </span>
                        </div>

                    </div>

                    <div class="assignment-actions">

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
            `;
        }).join("");
    }

    // ADD OR UPDATE ASSIGNMENT
    form.addEventListener("submit", event => {

        event.preventDefault();

        const title = titleInput.value.trim();
        const subject = subjectSelect.value;
        const dueDate = dueDateInput.value;
        const priority = prioritySelect.value;

        if (!title || !subject || !dueDate || !priority) {
            alert("Please fill in all assignment details.");
            return;
        }

        const id = assignmentId.value || (
            window.crypto && crypto.randomUUID
                ? crypto.randomUUID()
                : String(Date.now())
        );

        const newAssignment = {
            id,
            title,
            subject,
            dueDate,
            priority,
            completed: assignments.find(item => item.id === id)?.completed || false
        };

        const previousAssignments = [...assignments];

        const existingIndex = assignments.findIndex(
            item => item.id === id
        );

        if (existingIndex !== -1) {
            assignments[existingIndex] = newAssignment;
        } else {
            assignments.push(newAssignment);
        }

        if (saveData(ASSIGNMENT_KEY, assignments)) {
            resetForm();
            renderAssignments();
        } else {
            assignments = previousAssignments;
        }
    });

    // CANCEL EDIT
    if (cancelButton) {
        cancelButton.addEventListener("click", resetForm);
        cancelButton.hidden = true;
    }

    // FILTER
    if (filterSelect) {
        filterSelect.addEventListener("change", renderAssignments);
    }

    // EDIT, DELETE AND COMPLETE
    assignmentList.addEventListener("click", event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        const item = assignments.find(item => item.id === id);

        if (!item) return;

        if (action === "edit") {

            assignmentId.value = item.id;
            titleInput.value = item.title;
            subjectSelect.value = item.subject;
            dueDateInput.value = item.dueDate;
            prioritySelect.value = item.priority;

            saveButton.textContent = "Update Assignment";

            if (cancelButton) cancelButton.hidden = false;

            form.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

        if (action === "delete") {

            if (!confirm(`Delete "${item.title}"?`)) return;

            const previousAssignments = [...assignments];

            assignments = assignments.filter(
                assignment => assignment.id !== id
            );

            if (saveData(ASSIGNMENT_KEY, assignments)) {
                renderAssignments();
            } else {
                assignments = previousAssignments;
            }
        }
    });

    // CHECKBOX COMPLETION
    assignmentList.addEventListener("change", event => {

        const checkbox = event.target.closest(
            'input[data-action="complete"]'
        );

        if (!checkbox) return;

        const item = assignments.find(
            assignment => assignment.id === checkbox.dataset.id
        );

        if (!item) return;

        const previousStatus = item.completed;

        item.completed = checkbox.checked;

        if (saveData(ASSIGNMENT_KEY, assignments)) {
            renderAssignments();
        } else {
            item.completed = previousStatus;
            renderAssignments();
        }
    });

    // REFRESH SUBJECTS WHEN TIMETABLE CHANGES
    window.addEventListener("studyflow:dataChanged", event => {

        if (event.detail?.key === TIMETABLE_KEY) {
            renderSubjects();
        }
    });

    // ALSO SUPPORT CHANGES FROM ANOTHER TAB
    window.addEventListener("storage", event => {

        if (event.key === TIMETABLE_KEY) {
            renderSubjects();
        }
    });

    // INITIALISE
    renderSubjects();
    renderAssignments();

    console.log("StudyFlow Assignments initialized successfully.");

});

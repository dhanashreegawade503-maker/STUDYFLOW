
/* =====================================
   STUDYFLOW - STUDY GOALS MODULE
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS
    const goalForm = document.getElementById("goalForm");
    const goalId = document.getElementById("goalId");
    const goalTitle = document.getElementById("goalTitle");
    const goalCategory = document.getElementById("goalCategory");
    const goalDeadline = document.getElementById("goalDeadline");
    const goalProgress = document.getElementById("goalProgress");
    const goalDescription = document.getElementById("goalDescription");

    const goalList = document.getElementById("goalList");
    const goalFilter = document.getElementById("goalFilter");

    const saveGoalButton = document.getElementById("saveGoalButton");
    const cancelGoalButton = document.getElementById("cancelGoalButton");
    const goalFormTitle = document.getElementById("goalFormTitle");

    const totalGoals = document.getElementById("totalGoals");
    const activeGoals = document.getElementById("activeGoals");
    const completedGoals = document.getElementById("completedGoals");
    const overdueGoals = document.getElementById("overdueGoals");

    // STORAGE
    const STORAGE_KEY = "studyflow_goals_v1";

    let goals = [];

    // LOAD SAVED GOALS
    function loadGoals() {
        try {
            const savedGoals = JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

            goals = Array.isArray(savedGoals) ? savedGoals : [];
        } catch (error) {
            goals = [];
            console.error("Unable to load study goals:", error);
        }
    }

    // SAVE GOALS AND NOTIFY DASHBOARD
    function saveGoals() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(goals)
            );

            // UPDATE DASHBOARD IMMEDIATELY
            window.dispatchEvent(
                new CustomEvent("studyflow:dataChanged", {
                    detail: {
                        key: STORAGE_KEY
                    }
                })
            );

            return true;

        } catch (error) {
            console.error("Unable to save study goals:", error);
            alert("Unable to save your goals. Please try again.");
            return false;
        }
    }

    // ESCAPE HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // TODAY'S DATE
    function getToday() {
        const date = new Date();

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // FORMAT DATE
    function formatDate(dateString) {
        if (!dateString) return "No date";

        const [year, month, day] = dateString.split("-");

        return new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    // CHECK GOAL STATUS
    function getStatus(goal) {
        if (Number(goal.progress) >= 100) {
            return "completed";
        }

        if (goal.deadline < getToday()) {
            return "overdue";
        }

        return "active";
    }

    // UPDATE SUMMARY
    function updateSummary() {
        totalGoals.textContent = goals.length;

        activeGoals.textContent = goals.filter(
            goal => getStatus(goal) === "active"
        ).length;

        completedGoals.textContent = goals.filter(
            goal => getStatus(goal) === "completed"
        ).length;

        overdueGoals.textContent = goals.filter(
            goal => getStatus(goal) === "overdue"
        ).length;
    }

    // RENDER GOALS
    function renderGoals() {
        updateSummary();

        const filter = goalFilter.value;

        let filteredGoals = [...goals];

        if (filter !== "all") {
            filteredGoals = filteredGoals.filter(
                goal => getStatus(goal) === filter
            );
        }

        // SORT BY NEAREST DEADLINE
        filteredGoals.sort(
            (a, b) => a.deadline.localeCompare(b.deadline)
        );

        if (filteredGoals.length === 0) {
            goalList.innerHTML = `
                <div class="goal-empty">
                    <h3>No goals found</h3>
                    <p>
                        ${goals.length === 0
                            ? "Create your first study goal using the form above."
                            : "There are no goals in this category."}
                    </p>
                </div>
            `;
            return;
        }

        goalList.innerHTML = filteredGoals.map(goal => {
            const status = getStatus(goal);

            const progress = Math.min(
                100,
                Math.max(0, Number(goal.progress) || 0)
            );

            const statusLabel = {
                active: "In Progress",
                completed: "Completed",
                overdue: "Overdue"
            };

            return `
                <article class="study-goal-card">

                    <div class="study-goal-header">

                        <div class="study-goal-details">
                            <h3>${escapeHTML(goal.title)}</h3>

                            <span class="study-goal-category">
                                ${escapeHTML(goal.category)}
                            </span>
                        </div>

                        <span class="study-goal-status ${status}">
                            ${statusLabel[status]}
                        </span>

                    </div>

                    ${goal.description ? `
                        <p class="study-goal-description">
                            ${escapeHTML(goal.description)}
                        </p>
                    ` : ""}

                    <div class="study-goal-deadline">
                        Target date: <strong>${formatDate(goal.deadline)}</strong>
                    </div>

                    <div class="study-goal-progress-info">
                        <label>Progress</label>
                        <strong>${progress}%</strong>
                    </div>

                    <input
                        type="range"
                        class="study-goal-progress-slider"
                        min="0"
                        max="100"
                        value="${progress}"
                        data-progress-id="${escapeHTML(goal.id)}"
                        aria-label="Update progress for ${escapeHTML(goal.title)}"
                    >

                    <div class="study-goal-progress-track">
                        <div
                            class="study-goal-progress-fill"
                            style="width: ${progress}%"
                        ></div>
                    </div>

                    <div class="study-goal-actions">

                        <button
                            type="button"
                            class="secondary-button"
                            data-action="edit"
                            data-id="${escapeHTML(goal.id)}"
                        >
                            Edit
                        </button>

                        <button
                            type="button"
                            class="secondary-button"
                            data-action="delete"
                            data-id="${escapeHTML(goal.id)}"
                        >
                            Delete
                        </button>

                    </div>

                </article>
            `;
        }).join("");
    }

    // RESET FORM
    function resetForm() {
        goalForm.reset();

        goalId.value = "";
        goalProgress.value = 0;

        goalFormTitle.textContent = "Create a New Goal";
        saveGoalButton.textContent = "Save Goal";

        cancelGoalButton.hidden = true;
    }

    // ADD / UPDATE GOAL
    goalForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const title = goalTitle.value.trim();
        const deadline = goalDeadline.value;
        const progress = Number(goalProgress.value);

        if (!title || !deadline) {
            alert("Please enter a goal title and target date.");
            return;
        }

        if (
            !Number.isFinite(progress) ||
            progress < 0 ||
            progress > 100
        ) {
            alert("Progress must be between 0 and 100.");
            return;
        }

        const goalData = {
            title,
            category: goalCategory.value,
            deadline,
            progress,
            description: goalDescription.value.trim()
        };

        const previousGoals = [...goals];

        // EDIT EXISTING GOAL
        if (goalId.value) {
            const index = goals.findIndex(
                goal => String(goal.id) === goalId.value
            );

            if (index !== -1) {
                goals[index] = {
                    ...goals[index],
                    ...goalData
                };
            }

        } else {
            // CREATE NEW GOAL
            goals.push({
                id: Date.now().toString(),
                ...goalData,
                createdAt: new Date().toISOString()
            });
        }

        if (saveGoals()) {
            resetForm();
            renderGoals();
        } else {
            goals = previousGoals;
            renderGoals();
        }
    });

    // EDIT / DELETE GOALS
    goalList.addEventListener("click", function(event) {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        const goal = goals.find(
            item => String(item.id) === id
        );

        if (!goal) return;

        // EDIT
        if (action === "edit") {
            goalId.value = goal.id;
            goalTitle.value = goal.title;
            goalCategory.value = goal.category;
            goalDeadline.value = goal.deadline;
            goalProgress.value = goal.progress;
            goalDescription.value = goal.description || "";

            goalFormTitle.textContent = "Edit Study Goal";
            saveGoalButton.textContent = "Update Goal";

            cancelGoalButton.hidden = false;

            goalForm.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

        // DELETE
        if (action === "delete") {
            const confirmed = confirm(
                `Are you sure you want to delete "${goal.title}"?`
            );

            if (!confirmed) return;

            const previousGoals = [...goals];

            goals = goals.filter(
                item => String(item.id) !== id
            );

            if (saveGoals()) {
                renderGoals();

                if (goalId.value === id) {
                    resetForm();
                }
            } else {
                goals = previousGoals;
                renderGoals();
            }
        }
    });

    // UPDATE PROGRESS
    goalList.addEventListener("change", function(event) {
        const slider = event.target.closest(
            "input[data-progress-id]"
        );

        if (!slider) return;

        const id = slider.dataset.progressId;

        const goal = goals.find(
            item => String(item.id) === id
        );

        if (!goal) return;

        const previousProgress = goal.progress;

        goal.progress = Number(slider.value);

        if (saveGoals()) {
            renderGoals();
        } else {
            goal.progress = previousProgress;
            renderGoals();
        }
    });

    // FILTER GOALS
    goalFilter.addEventListener("change", renderGoals);

    // CANCEL EDITING
    cancelGoalButton.addEventListener("click", resetForm);

    // INITIALISE MODULE
    loadGoals();
    renderGoals();

    console.log("StudyFlow Goals initialized successfully.");

});

const list = document.querySelector("#list");
const form = document.querySelector("#teacher-form");
const formTitle = document.querySelector("#form-title");
const submitButton = document.querySelector("#submit-button");
const cancelEdit = document.querySelector("#cancel-edit");
const search = document.querySelector("#search");
const status = document.querySelector("#status");
const empty = document.querySelector("#empty");
const paginationControls = document.querySelector("#pagination");
const previousPage = document.querySelector("#previous");
const nextPage = document.querySelector("#next");
const pageInfo = document.querySelector("#page-info");
const api = "/api/teachers";
let pagination = { page: 1, totalPages: 1, totalTeachers: 0 };
let editingTeacherId = null;

async function load(page = pagination.page) {
    status.textContent = "";
    const parameters = new URLSearchParams({ page, limit: 10 });
    const teacherId = search.value.trim();
    if (teacherId) parameters.set("teacherId", teacherId);

    const response = await fetch(`${api}?${parameters}`, { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Could not load teachers.");

    pagination = data.pagination;
    render(data.teachers);
}

function render(teachers) {
    list.replaceChildren();
    empty.hidden = teachers.length > 0;
    empty.textContent = search.value.trim() ? "No teacher matches that ID." : "No teachers added yet.";
    paginationControls.hidden = pagination.totalTeachers === 0;
    pageInfo.textContent = `Page ${pagination.page} of ${pagination.totalPages}`;
    previousPage.disabled = pagination.page <= 1;
    nextPage.disabled = pagination.page >= pagination.totalPages;

    for (const teacher of teachers) {
        const row = document.createElement("tr");
        for (const value of [teacher.teacherId, teacher.name, teacher.email, teacher.course]) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        }

        const actions = document.createElement("td");
        actions.className = "actions";
        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";
        editButton.onclick = () => beginEdit(teacher);
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => removeTeacher(teacher);
        actions.append(editButton, deleteButton);
        row.append(actions);
        list.append(row);
    }
}

function beginEdit(teacher) {
    editingTeacherId = teacher._id;
    form.teacherId.value = teacher.teacherId;
    form.teacherId.disabled = true;
    form.name.value = teacher.name;
    form.email.value = teacher.email;
    form.course.value = teacher.course;
    formTitle.textContent = "Edit teacher";
    submitButton.textContent = "Save changes";
    cancelEdit.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "center" });
}

function resetForm() {
    editingTeacherId = null;
    form.reset();
    form.teacherId.disabled = false;
    formTitle.textContent = "Add a teacher";
    submitButton.textContent = "Add teacher";
    cancelEdit.hidden = true;
}

async function removeTeacher(teacher) {
    const confirmed = window.confirm(`Delete ${teacher.name} (Teacher ID: ${teacher.teacherId})? This cannot be undone.`);
    if (!confirmed) return;

    try {
        const response = await fetch(`${api}/${teacher._id}`, { method: "DELETE", cache: "no-store" });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || "Could not delete teacher.");
        }
        status.textContent = "Teacher deleted successfully.";
        await load(1);
    } catch (error) {
        showError(error);
    }
}

function showError(error) {
    status.textContent = error.message;
}

search.oninput = () => load(1).catch(showError);
previousPage.onclick = () => load(pagination.page - 1).catch(showError);
nextPage.onclick = () => load(pagination.page + 1).catch(showError);
cancelEdit.onclick = resetForm;
form.onsubmit = async event => {
    event.preventDefault();
    submitButton.disabled = true;
    status.textContent = "";
    const isEditing = Boolean(editingTeacherId);

    try {
        const response = await fetch(isEditing ? `${api}/${editingTeacherId}` : api, {
            method: isEditing ? "PUT" : "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form)))
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not save teacher.");

        resetForm();
        status.textContent = isEditing ? "Teacher updated successfully." : "Teacher added successfully.";
        await load(1);
    } catch (error) {
        showError(error);
    } finally {
        submitButton.disabled = false;
    }
};

load().catch(showError);

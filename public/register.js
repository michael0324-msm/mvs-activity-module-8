const form = document.querySelector("form");
const list = document.querySelector("#list");
const statusLine = document.querySelector("#status");
const cancel = document.querySelector("#cancel");
const save = document.querySelector("#save");
const title = document.querySelector("#title");
const search = document.querySelector("#search");
const empty = document.querySelector("#empty");
const paginationControls = document.querySelector("#pagination");
const previousPage = document.querySelector("#previous");
const nextPage = document.querySelector("#next");
const pageInfo = document.querySelector("#page-info");
const api = "/api/students";
let editing = "";
let students = [];
let pagination = { page: 1, totalPages: 1, totalStudents: 0 };

function resetForm() {
    editing = "";
    form.reset();
    title.textContent = "Add a student";
    save.textContent = "Add student";
    cancel.hidden = true;
}
cancel.onclick = () => { resetForm(); statusLine.textContent = ""; };

async function request(url, options) {
    const response = await fetch(url, { cache: "no-store", ...options });
    if (!response.ok) throw new Error((await response.json()).message);
    if (response.status !== 204) return response.json();
}
async function load(page = pagination.page) {
    const parameters = new URLSearchParams({ page, limit: 10 });
    const studentId = search.value.trim();
    if (studentId) parameters.set("studentId", studentId);

    const data = await request(`${api}?${parameters}`);
    students = data.students;
    pagination = data.pagination;
    renderStudents();
}
function renderStudents() {
    list.replaceChildren();
    empty.hidden = students.length > 0;
    empty.textContent = search.value.trim() ? "No student matches that ID." : "No students enrolled yet.";
    paginationControls.hidden = pagination.totalStudents === 0;
    pageInfo.textContent = `Page ${pagination.page} of ${pagination.totalPages}`;
    previousPage.disabled = pagination.page <= 1;
    nextPage.disabled = pagination.page >= pagination.totalPages;

    for (const student of students) {
        const row = document.createElement("tr");
        for (const value of [student.name, student.email, student.course, "Year " + student.yearLevel]) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        }
        const actionCell = document.createElement("td");
        actionCell.className = "actions";
        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.onclick = () => {
            editing = student._id;
            for (const field of ["studentId", "name", "email", "course", "yearLevel"]) form.elements[field].value = student[field] || "";
            title.textContent = "Edit student";
            save.textContent = "Save changes";
            cancel.hidden = false;
            statusLine.textContent = "";
            form.elements.name.focus();
        };
        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.className = "remove";
        remove.onclick = async () => {
            if (!confirm("Delete " + student.name + " from the register?")) return;
            try {
                await request(api + "/" + student._id, {method:"DELETE"});
                if (editing === student._id) resetForm();
                statusLine.textContent = "Student deleted.";
                await load();
            } catch (error) { statusLine.textContent = error.message; }
        };
        actionCell.append(edit, remove);
        row.append(actionCell);
        list.append(row);
    }
}
search.oninput = () => load(1).catch(error => { statusLine.textContent = error.message; });
previousPage.onclick = () => load(pagination.page - 1).catch(error => { statusLine.textContent = error.message; });
nextPage.onclick = () => load(pagination.page + 1).catch(error => { statusLine.textContent = error.message; });
form.onsubmit = async event => {
    event.preventDefault();
    save.disabled = true;
    try {
        const body = Object.fromEntries(new FormData(form));
        await request(editing ? api + "/" + editing : api, {
            method: editing ? "PUT" : "POST", headers: {"Content-Type":"application/json"}, body:JSON.stringify(body)
        });
        statusLine.textContent = editing ? "Changes saved." : "Student added.";
        resetForm();
        await load(1);
    } catch (error) { statusLine.textContent = error.message; }
    finally { save.disabled = false; }
};
load().catch(error => { statusLine.textContent = error.message; });

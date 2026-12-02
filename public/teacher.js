const list = document.querySelector("#list");
const form = document.querySelector("#student-form");
const submitButton = form.querySelector("button[type=submit]");
const search = document.querySelector("#search");
const status = document.querySelector("#status");
const empty = document.querySelector("#empty");
const paginationControls = document.querySelector("#pagination");
const previousPage = document.querySelector("#previous");
const nextPage = document.querySelector("#next");
const pageInfo = document.querySelector("#page-info");
const api = "/api/students";
let pagination = { page: 1, totalPages: 1, totalStudents: 0 };

async function load(page = pagination.page) {
    status.textContent = "";
    const parameters = new URLSearchParams({ page, limit: 10 });
    const studentId = search.value.trim();
    if (studentId) parameters.set("studentId", studentId);

    const response = await fetch(`${api}?${parameters}`, { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Could not load students.");

    pagination = data.pagination;
    render(data.students);
}

function render(students) {
    list.replaceChildren();
    empty.hidden = students.length > 0;
    empty.textContent = search.value.trim() ? "No student matches that ID." : "No students enrolled yet.";
    paginationControls.hidden = pagination.totalStudents === 0;
    pageInfo.textContent = `Page ${pagination.page} of ${pagination.totalPages}`;
    previousPage.disabled = pagination.page <= 1;
    nextPage.disabled = pagination.page >= pagination.totalPages;

    for (const student of students) {
        const row = document.createElement("tr");
        for (const value of [student.studentId || "Not assigned", student.name, student.email, student.course, `Year ${student.yearLevel}`]) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        }
        list.append(row);
    }
}

function showError(error) {
    status.textContent = error.message;
}

search.oninput = () => load(1).catch(showError);
previousPage.onclick = () => load(pagination.page - 1).catch(showError);
nextPage.onclick = () => load(pagination.page + 1).catch(showError);
form.onsubmit = async event => {
    event.preventDefault();
    submitButton.disabled = true;
    status.textContent = "";

    try {
        const response = await fetch(api, {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form)))
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not add student.");

        form.reset();
        status.textContent = "Student added successfully.";
        await load(1);
    } catch (error) {
        showError(error);
    } finally {
        submitButton.disabled = false;
    }
};
load().catch(showError);

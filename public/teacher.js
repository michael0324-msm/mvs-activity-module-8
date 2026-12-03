const list = document.querySelector("#list");
const form = document.querySelector("#teacher-form");
const submitButton = form.querySelector("button[type=submit]");
const search = document.querySelector("#search");
const status = document.querySelector("#status");
const empty = document.querySelector("#empty");
const paginationControls = document.querySelector("#pagination");
const previousPage = document.querySelector("#previous");
const nextPage = document.querySelector("#next");
const pageInfo = document.querySelector("#page-info");
const api = "/api/teachers";
let pagination = { page: 1, totalPages: 1, totalTeachers: 0 };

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
        if (!response.ok) throw new Error(data.message || "Could not add teacher.");

        form.reset();
        status.textContent = "Teacher added successfully.";
        await load(1);
    } catch (error) {
        showError(error);
    } finally {
        submitButton.disabled = false;
    }
};
load().catch(showError);

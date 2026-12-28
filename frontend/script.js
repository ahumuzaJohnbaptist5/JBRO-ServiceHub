const API_BASE = "http://localhost:5000/api/repairs";
const $ = (selector) => document.querySelector(selector);
const rows = $("#repairRows");
const notice = $("#notice");
let repairs = [];

function showNotice(message, isError = false) {
  notice.textContent = message;
  notice.classList.toggle("error", isError);
  notice.hidden = false;
}
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text != null) element.textContent = text;
  return element;
}
async function apiRequest(path = "", options = {}) {
  let response;
  try {
    response = await fetch(API_BASE + path, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
  } catch {
    throw new Error("Unable to connect to the API. Start the backend with npm run dev on port 5000.");
  }
  let data;
  try { data = await response.json(); } catch { throw new Error("Unexpected API response."); }
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
function setCounts() {
  $("#totalCount").textContent = repairs.length;
  for (const [id, status] of [["pendingCount", "pending"], ["progressCount", "in_progress"], ["completedCount", "completed"]]) {
    $("#" + id).textContent = repairs.filter((r) => r.status === status).length;
  }
}
function renderRepairs() {
  const query = $("#searchInput").value.trim().toLowerCase();
  const filter = $("#statusFilter").value;
  const visible = repairs.filter((r) =>
    (filter === "all" || r.status === filter) &&
    [r.customerName, r.device, r.issue].some((value) => String(value || "").toLowerCase().includes(query))
  );
  rows.replaceChildren();
  if (!visible.length) {
    const tr = makeElement("tr");
    const td = makeElement("td", "empty", "No repair requests found.");
    td.colSpan = 4;
    tr.append(td);
    rows.append(tr);
    return;
  }
  for (const repair of visible) {
    const tr = makeElement("tr");
    const customer = makeElement("td");
    customer.append(makeElement("strong", "", repair.customerName), makeElement("span", "device", repair.device));
    const issue = makeElement("td", "", repair.issue);
    const stateCell = makeElement("td");
    stateCell.append(makeElement("span", "pill " + repair.status, repair.status.replace("_", " ")));
    const actions = makeElement("td");
    const wrap = makeElement("div", "row-actions");
    const select = makeElement("select");
    select.setAttribute("aria-label", "Change status for repair " + repair.id);
    for (const value of ["pending", "in_progress", "completed"]) {
      const option = makeElement("option", "", value.replace("_", " "));
      option.value = value;
      option.selected = value === repair.status;
      select.append(option);
    }
    select.addEventListener("change", async () => {
      select.disabled = true;
      try {
        await apiRequest("/" + repair.id, { method: "PUT", body: JSON.stringify({ status: select.value }) });
        showNotice("Repair status updated.");
        await loadRepairs();
      } catch (error) {
        showNotice(error.message, true);
        select.value = repair.status;
        select.disabled = false;
      }
    });
    const deleteButton = makeElement("button", "delete-btn", "Delete");
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", "Delete repair " + repair.id);
    deleteButton.addEventListener("click", async () => {
      if (!confirm("Delete repair request #" + repair.id + "?")) return;
      deleteButton.disabled = true;
      try {
        await apiRequest("/" + repair.id, { method: "DELETE" });
        showNotice("Repair request deleted.");
        await loadRepairs();
      } catch (error) {
        showNotice(error.message, true);
        deleteButton.disabled = false;
      }
    });
    wrap.append(select, deleteButton);
    actions.append(wrap);
    tr.append(customer, issue, stateCell, actions);
    rows.append(tr);
  }
}
async function loadRepairs() {
  $("#refreshBtn").disabled = true;
  try {
    const result = await apiRequest();
    repairs = result.data;
    setCounts();
    renderRepairs();
  } catch (error) {
    showNotice(error.message, true);
    rows.replaceChildren();
    const tr = makeElement("tr");
    const td = makeElement("td", "empty", "Unable to load repairs.");
    td.colSpan = 4;
    tr.append(td);
    rows.append(tr);
  } finally {
    $("#refreshBtn").disabled = false;
  }
}
$("#repairForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("#submitBtn");
  const form = event.currentTarget;
  const payload = Object.fromEntries(new FormData(form).entries());
  button.disabled = true;
  try {
    await apiRequest("", { method: "POST", body: JSON.stringify(payload) });
    form.reset();
    showNotice("Repair request registered successfully.");
    await loadRepairs();
  } catch (error) {
    showNotice(error.message, true);
  } finally {
    button.disabled = false;
  }
});
$("#refreshBtn").addEventListener("click", loadRepairs);
$("#searchInput").addEventListener("input", renderRepairs);
$("#statusFilter").addEventListener("change", renderRepairs);
loadRepairs();

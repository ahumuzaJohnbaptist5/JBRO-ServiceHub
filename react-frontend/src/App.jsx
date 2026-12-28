import { useCallback, useEffect, useMemo, useState } from "react";
import { requestRepairs } from "./api.js";

const STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" }
];

function Sidebar() {
  return <aside className="sidebar" aria-label="Primary navigation">
    <a className="brand" href="#dashboard"><span className="brand-mark">J</span><span><strong>JBRO</strong><small>ServiceHub</small></span></a>
    <p className="side-label">WORKSPACE</p>
    <nav>
      <a className="nav-link active" href="#dashboard">▦ &nbsp; Dashboard</a>
      <a className="nav-link" href="#repairs">⚒ &nbsp; Repair requests</a>
      <a className="nav-link" href="#new-repair">＋ &nbsp; New request</a>
    </nav>
    <div className="side-bottom"><span className="status-dot" /> Level 2 · React dashboard</div>
  </aside>;
}

function StatCard({ label, value, description }) {
  return <article className="stat"><span>{label}</span><strong>{value}</strong><small>{description}</small></article>;
}

function RepairTable({ repairs, onChangeStatus, onDelete, pendingId }) {
  if (!repairs.length) return <div className="empty">No repair requests found.</div>;
  return <div className="table-scroll">
    <table>
      <thead><tr><th>Customer / device</th><th>Issue</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{repairs.map((repair) => <tr key={repair.id}>
        <td><strong>{repair.customerName}</strong><span className="device">{repair.device}</span></td>
        <td>{repair.issue}</td>
        <td><span className={`pill ${repair.status}`}>{repair.status.replace("_", " ")}</span></td>
        <td><div className="row-actions">
          <select aria-label={`Change status for repair ${repair.id}`} value={repair.status}
            disabled={pendingId === repair.id}
            onChange={(event) => onChangeStatus(repair.id, event.target.value)}>
            {STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
          </select>
          <button type="button" className="delete-btn" disabled={pendingId === repair.id}
            onClick={() => onDelete(repair.id)}>Delete</button>
        </div></td>
      </tr>)}</tbody>
    </table>
  </div>;
}

function NewRepairForm({ onCreate, submitting }) {
  const [form, setForm] = useState({ customerName: "", device: "", issue: "" });
  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }
  async function submit(event) {
    event.preventDefault();
    const ok = await onCreate({
      customerName: form.customerName.trim(),
      device: form.device.trim(),
      issue: form.issue.trim()
    });
    if (ok) setForm({ customerName: "", device: "", issue: "" });
  }
  return <section id="new-repair" className="panel form-panel">
    <div className="panel-heading"><div><h2>New repair request</h2><p>Register a device for servicing</p></div></div>
    <form onSubmit={submit}>
      <label htmlFor="customerName">Customer name</label>
      <input id="customerName" name="customerName" required maxLength={120} value={form.customerName} onChange={update} placeholder="e.g. Alex K." />
      <label htmlFor="device">Device model</label>
      <input id="device" name="device" required maxLength={150} value={form.device} onChange={update} placeholder="e.g. HP EliteBook 840 G2" />
      <label htmlFor="issue">Reported issue</label>
      <textarea id="issue" name="issue" required maxLength={500} rows={4} value={form.issue} onChange={update} placeholder="Describe the fault…" />
      <button className="submit-btn" type="submit" disabled={submitting}>{submitting ? "Saving…" : "Create repair request"}</button>
    </form>
    <p className="form-note">Demo only: server memory resets when the backend restarts. Do not enter real customer data.</p>
  </section>;
}

export default function App() {
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pendingId, setPendingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadRepairs = useCallback(async () => {
    setLoading(true);
    try {
      const result = await requestRepairs();
      setRepairs(result.data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadRepairs(); }, [loadRepairs]);

  const counts = useMemo(() => ({
    total: repairs.length,
    pending: repairs.filter((r) => r.status === "pending").length,
    inProgress: repairs.filter((r) => r.status === "in_progress").length,
    completed: repairs.filter((r) => r.status === "completed").length
  }), [repairs]);

  const filteredRepairs = useMemo(() => repairs.filter((repair) =>
    (statusFilter === "all" || repair.status === statusFilter) &&
    [repair.customerName, repair.device, repair.issue].some((value) =>
      String(value || "").toLowerCase().includes(query.toLowerCase().trim())
    )
  ), [repairs, query, statusFilter]);

  async function createRepair(payload) {
    setSubmitting(true);
    try {
      await requestRepairs("", { method: "POST", body: JSON.stringify(payload) });
      setNotice("Repair request registered successfully.");
      await loadRepairs();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function changeStatus(id, status) {
    setPendingId(id);
    try {
      await requestRepairs("/" + id, { method: "PUT", body: JSON.stringify({ status }) });
      setNotice("Repair status updated.");
      await loadRepairs();
    } catch (err) {
      setError(err.message);
    } finally {
      setPendingId(null);
    }
  }

  async function deleteRepair(id) {
    if (!window.confirm(`Delete repair request #${id}?`)) return;
    setPendingId(id);
    try {
      await requestRepairs("/" + id, { method: "DELETE" });
      setNotice("Repair request deleted.");
      await loadRepairs();
    } catch (err) {
      setError(err.message);
    } finally {
      setPendingId(null);
    }
  }

  return <div className="app">
    <Sidebar />
    <main id="dashboard" className="main">
      <header className="topbar">
        <div><span className="eyebrow">REPAIR MANAGEMENT</span><h1>Service dashboard</h1><p>Manage every repair request from one place.</p></div>
        <a className="primary-link" href="#new-repair">+ New repair</a>
      </header>
      {error && <div className="notice error" role="alert">{error} <button className="dismiss-btn" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}
      {notice && <div className="notice" role="status">{notice} <button className="dismiss-btn" onClick={() => setNotice("")} aria-label="Dismiss notification">×</button></div>}
      <section className="stats" aria-label="Repair overview">
        <StatCard label="Total repairs" value={counts.total} description="All requests" />
        <StatCard label="Pending" value={counts.pending} description="Awaiting service" />
        <StatCard label="In progress" value={counts.inProgress} description="Currently being repaired" />
        <StatCard label="Completed" value={counts.completed} description="Ready for collection" />
      </section>
      <div className="content-grid">
        <section id="repairs" className="panel repairs-panel">
          <div className="panel-heading"><div><h2>Repair requests</h2><p>Track and update service jobs</p></div>
            <button className="secondary-btn" type="button" onClick={loadRepairs} disabled={loading}>↻ {loading ? "Loading…" : "Refresh"}</button>
          </div>
          <div className="filters">
            <label className="search-wrap"><span className="sr-only">Search repairs</span>
              <input type="search" placeholder="Search customer, device or issue…" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <label><span className="sr-only">Filter by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All statuses</option>
              {STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
            </select></label>
          </div>
          {loading ? <p className="empty">Loading repairs…</p> : <RepairTable repairs={filteredRepairs} onChangeStatus={changeStatus} onDelete={deleteRepair} pendingId={pendingId} />}
        </section>
        <NewRepairForm onCreate={createRepair} submitting={submitting} />
      </div>
      <footer>JBRO ServiceHub · Codveda Full-Stack Development Internship</footer>
    </main>
  </div>;
}

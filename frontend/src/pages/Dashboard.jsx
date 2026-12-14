import { useEffect, useState } from "react";
import {
  getIncidents,
  getIncidentSummary
} from "../services/api";

import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Radio,
  RefreshCw,
  Wifi,
  LayoutDashboard,
  Network,
  Wrench
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from "recharts";

import "./Dashboard.css";

const COLORS = ["#22d3ee", "#f97316"];

function Dashboard() {
  const [incidents, setIncidents] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activePage, setActivePage] = useState("Overview");

  const fetchData = async () => {
    try {
      setError("");

      const [incidentData, summaryData] = await Promise.all([
        getIncidents(),
        getIncidentSummary()
      ]);

      setIncidents(incidentData);
      setSummary(summaryData);
      setLastUpdated(new Date());
    } catch (err) {
      console.error(err);
      setError("Unable to connect to backend. Check whether the server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const interval = setInterval(fetchData, 30000);

    return () => clearInterval(interval);
  }, []);

  const chartData = [
    { name: "Planned", value: summary.plannedIncidents || 0 },
    { name: "Unplanned", value: summary.unplannedIncidents || 0 }
  ];

  const durationData = incidents
    .slice()
    .sort((a, b) => b.duration_minutes - a.duration_minutes)
    .slice(0, 8)
    .map(item => ({
      site: item.site_id,
      duration: item.duration_minutes
    }));

  const recentIncidents = incidents
    .slice()
    .sort((a, b) => new Date(b.start_ts) - new Date(a.start_ts))
    .slice(0, 8);

  const stats = [
    {
      title: "Total Incidents",
      value: summary.totalIncidents ?? "--",
      icon: AlertTriangle,
      color: "cyan"
    },
    {
      title: "Planned Incidents",
      value: summary.plannedIncidents ?? "--",
      icon: Wrench,
      color: "blue"
    },
    {
      title: "Unplanned Incidents",
      value: summary.unplannedIncidents ?? "--",
      icon: Activity,
      color: "orange"
    },
    {
      title: "Affected Sites",
      value: summary.affectedSites ?? "--",
      icon: Radio,
      color: "purple"
    }
  ];

  if (loading) {
    return <div className="loading-screen">Loading NetPulse...</div>;
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Activity size={25}/></div>
          <div>
            <h2>NetPulse</h2>
            <span>NETWORK INTELLIGENCE</span>
          </div>
        </div>

        <p className="nav-label">MONITORING</p>

        {[
          { name: "Overview", icon: LayoutDashboard },
          { name: "Network KPIs", icon: Activity },
          { name: "Cell Monitoring", icon: Network },
          { name: "Site Incidents", icon: AlertTriangle },
          { name: "Maintenance", icon: Wrench }
        ].map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? "active" : ""}`}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={19}/>
              {item.name}
            </button>
          );
        })}

        <div className="sidebar-bottom">
          <div className="connection">
            <span className="connection-dot"/>
            Backend Connected
          </div>
          <small>NetPulse v1.0</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{activePage}</h1>
            <p>Network Operations Center / {activePage}</p>
          </div>

          <div className="header-right">
            <div className="live-status">
              <span className="live-dot"/>
              API CONNECTED
            </div>

            <button className="refresh-button" onClick={fetchData}>
              <RefreshCw size={16}/> Refresh
            </button>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        {activePage === "Overview" && (
          <>
            <section className="welcome-section">
              <div>
                <h2>Network Overview</h2>
                <p>Monitor site-level incidents and network operations.</p>
              </div>
              <div className="updated">
                Last updated: {lastUpdated?.toLocaleTimeString() || "--"}
              </div>
            </section>

            <section className="stats-grid">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div className="stat-card" key={stat.title}>
                    <div className={`stat-icon ${stat.color}`}>
                      <Icon size={21}/>
                    </div>
                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                    <span>Site-level incident dataset</span>
                  </div>
                );
              })}
            </section>

            <section className="chart-grid">
              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Incident Classification</h3>
                    <p>Planned vs unplanned incidents</p>
                  </div>
                </div>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={100}
                        paddingAngle={5}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={entry.name} fill={COLORS[index]}/>
                        ))}
                      </Pie>
                      <Tooltip/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-legend">
                  <span><i className="legend-planned"/> Planned: {summary.plannedIncidents}</span>
                  <span><i className="legend-unplanned"/> Unplanned: {summary.unplannedIncidents}</span>
                </div>
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Incident Duration</h3>
                    <p>Longest incidents by site (minutes)</p>
                  </div>
                </div>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={durationData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#263449"/>
                      <XAxis dataKey="site" stroke="#94a3b8"/>
                      <YAxis stroke="#94a3b8"/>
                      <Tooltip/>
                      <Bar dataKey="duration" fill="#22d3ee" radius={[5,5,0,0]}/>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            <section className="panel incidents-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent Site Incidents</h3>
                  <p>Latest records from the processed incident dataset</p>
                </div>
                <button className="text-button" onClick={() => setActivePage("Site Incidents")}>
                  View all incidents →
                </button>
              </div>

              <IncidentTable incidents={recentIncidents}/>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Network Health</h3>
                  <p>KPI integration is pending</p>
                </div>
              </div>

              <div className="placeholder-grid">
                {["Total Cells", "Cells UP", "Cells DOWN", "PRB Utilization", "Network Availability"].map(name => (
                  <div className="placeholder-card" key={name}>
                    <span>{name}</span>
                    <strong>Awaiting KPI data</strong>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activePage === "Site Incidents" && (
          <section className="panel incidents-panel">
            <div className="panel-heading">
              <div>
                <h3>All Site Incidents</h3>
                <p>Complete incident records from final_site_incidents.csv</p>
              </div>
              <span className="record-count">{incidents.length} Records</span>
            </div>
            <IncidentTable incidents={incidents} detailed/>
          </section>
        )}

        {activePage !== "Overview" && activePage !== "Site Incidents" && (
          <section className="panel coming-soon">
            <Wifi size={35}/>
            <h2>{activePage}</h2>
            <p>This section will be connected when its dataset and API are ready.</p>
          </section>
        )}

        <footer>
          NetPulse Network Intelligence Dashboard
          <span>Incident data: final_site_incidents.csv</span>
        </footer>
      </main>
    </div>
  );
}

function IncidentTable({ incidents, detailed = false }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Site ID</th>
            <th>Type</th>
            <th>Start Time</th>
            <th>Duration</th>
            <th>Cells</th>
            {detailed && <th>Maintenance Ticket</th>}
            {detailed && <th>Activity</th>}
          </tr>
        </thead>
        <tbody>
          {incidents.map(item => (
            <tr key={item.incident_id}>
              <td>#{item.incident_id}</td>
              <td className="site-id">{item.site_id}</td>
              <td>
                <span className={`type-badge ${item.incident_type.toLowerCase()}`}>
                  {item.incident_type}
                </span>
              </td>
              <td>{new Date(item.start_ts).toLocaleString()}</td>
              <td>{item.duration_minutes} min</td>
              <td>
                <div className="cell-list">
                  {item.affected_cells.join(", ")}
                </div>
              </td>
              {detailed && (
                <td>{item.matched_tickets.length ? item.matched_tickets.join(", ") : "—"}</td>
              )}
              {detailed && (
                <td>{item.matched_activities.length ? item.matched_activities.join(", ") : "—"}</td>
              )}
            </tr>
          ))}
          {incidents.length === 0 && (
            <tr><td colSpan={detailed ? 8 : 6}>No incidents found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Dashboard;

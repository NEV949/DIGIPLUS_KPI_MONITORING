
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// CSV file location
const incidentsFile = path.join(
  __dirname,
  "data",
  "final_site_incidents.csv"
);

// Read incident CSV
function readIncidents() {
  return new Promise((resolve, reject) => {
    const incidents = [];

    fs.createReadStream(incidentsFile)
      .pipe(csv())
      .on("data", (row) => {
        incidents.push(row);
      })
      .on("end", () => resolve(incidents))
      .on("error", reject);
  });
}

function parsePythonList(value) {
  if (!value || value.trim() === "") {
    return [];
  }

  try {
    // Convert Python-style list strings into JavaScript arrays.
    return JSON.parse(
      value
        .replace(/'/g, '"')
    );
  } catch (error) {
    return [];
  }
}

function formatIncident(row) {
  return {
    incident_id: Number(row.incident_id),
    site_id: row.site_id,

    start_ts: row.start_ts,
    end_ts: row.end_ts,

    affected_cells: parsePythonList(row.affected_cells),

    cell_incident_count: Number(row.cell_incident_count),

    duration_minutes: Number(row.duration_minutes),

    incident_type: row.incident_type,

    matched_tickets: parsePythonList(row.matched_tickets),

    matched_activities: parsePythonList(row.matched_activities)
  };
}


app.get("/api/incidents", async (req, res) => {
  try {
    const rows = await readIncidents();

    const incidents = rows.map(formatIncident);

    res.json(incidents);

  } catch (error) {
    console.error("Error reading incidents:", error.message);

    res.status(500).json({
      message: "Unable to read incident dataset"
    });
  }
});


app.get("/api/incidents/summary", async (req, res) => {
  try {
    const incidents = await readIncidents();

    const planned = incidents.filter(
      (incident) =>
        incident.incident_type.trim().toUpperCase() === "PLANNED"
    );

    const unplanned = incidents.filter(
      (incident) =>
        incident.incident_type.trim().toUpperCase() === "UNPLANNED"
    );

    const affectedSites = new Set(
      incidents.map((incident) => incident.site_id)
    );

    res.json({
      totalIncidents: incidents.length,
      plannedIncidents: planned.length,
      unplannedIncidents: unplanned.length,
      affectedSites: affectedSites.size
    });

  } catch (error) {
    console.error("Error creating incident summary:", error.message);

    res.status(500).json({
      message: "Unable to calculate incident summary"
    });
  }
});

// Temporary dashboard endpoint
app.get("/api/dashboard", (req, res) => {
  res.json({
    message: "Dashboard API is running. KPI data integration is pending."
  });
});

// Temporary cells endpoint
app.get("/api/cells", (req, res) => {
  res.json({
    message: "Cell API is running. Cell data integration is pending."
  });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});

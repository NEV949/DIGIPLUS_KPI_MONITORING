import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api"
});

export const getIncidents = async () =>
  (await API.get("/incidents")).data;

export const getIncidentSummary = async () =>
  (await API.get("/incidents/summary")).data;

export const getDashboardData = async () =>
  (await API.get("/dashboard")).data;

export const getCells = async () =>
  (await API.get("/cells")).data;

export default API;

import axios from "axios";

const configuredApiUrl = process.env.REACT_APP_API_URL?.trim();
const localApiUrl = "http://localhost:5000/api";
const liveApiUrl = "https://buyvora-backend.onrender.com/api";
const isLocalWebsite =
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname);

const api = axios.create({
  baseURL: configuredApiUrl || (isLocalWebsite ? localApiUrl : liveApiUrl),
});

export default api;
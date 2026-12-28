import axios from "axios";

const baseURL = (
    import.meta.env.VITE_API_URL || "http://localhost:8081/api"
).replace(/\/$/, "");
const client = (path) => axios.create({ baseURL: baseURL + path, withCredentials: true, timeout: 100000 });
export const authApi = client("/auth");
export const jobsApi = client("/jobs");

let csrfRequest;
for (const api of [authApi, jobsApi]) {
  api.interceptors.request.use(async (config) => {
    if (!["get", "head", "options"].includes(config.method)) {
      csrfRequest ??= authApi.get("/csrf").finally(() => { csrfRequest = null; });
      const { data } = await csrfRequest;
      config.headers["X-XSRF-TOKEN"] = data.token;
    }
    return config;
  });

  api.interceptors.response.use(response => response, error => {
    if (error.response?.status === 401 && !["/login", "/me"].includes(error.config.url)) {
      window.dispatchEvent(new Event("session-expired"));
    }
    return Promise.reject(error);
  });
}

export function message(error) {
  return error.response?.data?.message || (error.response?.status === 403
    ? "Request expired. Please retry."
    : "Could not complete the request. Check your connection and retry.");
}

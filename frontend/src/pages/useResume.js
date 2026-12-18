import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { authApi, message } from "../api/axios";

export function useResume() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);

  const load = useCallback(async (signal) => {
    try {
      const { data } = await authApi.get("/resume", { signal });
      if (!signal?.aborted) {
        setError("");
        setResume(data);
      }
      return data;
    } catch (err) {
      if (signal?.aborted) return;
      if (err.response?.status === 404) {
        setResume(null);
        setError("");
      } else setError(message(err));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => load(controller.signal), 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [load]);

  useEffect(() => {
    if (!resume || busy) return;
    const timer = setTimeout(() => load(), resume.status === "PROCESSING" ? 3000 : 12 * 60000);
    return () => clearTimeout(timer);
  }, [resume, busy, load]);

  const process = async (file) => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      if (file) {
        const form = new FormData();
        form.append("resume", file);
        form.append("consent", "true");
        if (resume) form.append("version", resume.resumeId);
        await authApi.request({ url: "/resume", method: resume ? "put" : "post", data: form });
      } else {
        await authApi.post("/resume/analyze", null, { params: { version: resume.resumeId, consent: true } });
      }
      const result = await load();
      if (result?.status === "READY") toast.success("Your profile is up to date.");
      if (result?.status === "FAILED") toast.error("Resume saved. Analysis needs a retry.");
    } catch (err) {
      toast.error(message(err));
      await load();
    } finally {
      setBusy(false);
      pending.current = false;
    }
  };

  return { resume, loading, error, load, process, busy: busy || resume?.status === "PROCESSING" };
}

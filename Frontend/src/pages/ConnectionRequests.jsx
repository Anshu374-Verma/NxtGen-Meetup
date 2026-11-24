
import React, { useEffect, useState } from "react";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export default function ConnectionRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [processingId, setProcessingId] = useState(null);

  async function loadRequests(signal) {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${API_BASE}/api/connections/requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load requests."
        );
      }

      if (!signal?.aborted) {
        setRequests(
          Array.isArray(data.requests) ? data.requests : []
        );
      }
    } catch (err) {
      if (err.name !== "AbortError" && !signal?.aborted) {
        setError(err.message);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    loadRequests(controller.signal);

    return () => controller.abort();
  }, []);

  async function handleRequest(connectionId, action) {
    try {
      setProcessingId(connectionId);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${API_BASE}/api/connections/${connectionId}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update request."
        );
      }

      setRequests((previous) =>
        previous.filter((item) => item._id !== connectionId)
      );

      setSuccess(
        action === "accept"
          ? "Connection request accepted successfully!"
          : "Connection request rejected."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f7fc] px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
            CollegeHub12 · Alumni Network
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-[#071d42]">
            Connection Requests
          </h1>

          <p className="mt-2 text-slate-600">
            Review connection requests from students of your college.
          </p>
        </header>

        <section className="mb-6 rounded-2xl bg-gradient-to-r from-[#071b45] to-[#0863d7] p-7 text-white shadow-md">
          <p className="text-sm font-medium text-blue-100">
            Pending Requests
          </p>

          <h2 className="mt-2 text-4xl font-extrabold">
            {loading ? "..." : requests.length}
          </h2>

          <p className="mt-2 text-sm text-blue-100">
            Students waiting to connect with you
          </p>
        </section>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700"
          >
            {success}
          </div>
        )}

        {loading && (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500">
            Loading connection requests...
          </div>
        )}

        {!loading && !error && requests.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mb-4 text-4xl">📩</div>

            <h3 className="text-xl font-bold text-slate-800">
              No pending requests
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              New connection requests will appear here.
            </p>
          </div>
        )}

        {!loading && requests.length > 0 && (
          <div className="space-y-4">
            {requests.map((request) => (
              <article
                key={request._id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-800">
                      {request.sender?.name?.charAt(0)?.toUpperCase() || "S"}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-[#071d42]">
                        {request.sender?.name || "Student"}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {request.sender?.headline ||
                          "CollegeHub12 Member"}
                      </p>

                      {request.message && (
                        <p className="mt-3 max-w-xl rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                          {request.message}
                        </p>
                      )}

                      <p className="mt-3 text-xs text-slate-400">
                        Received:{" "}
                        {request.createdAt
                          ? new Date(
                              request.createdAt
                            ).toLocaleDateString()
                          : "Recently"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      disabled={processingId === request._id}
                      onClick={() =>
                        handleRequest(request._id, "accept")
                      }
                      className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                    >
                      {processingId === request._id
                        ? "Processing..."
                        : "Accept"}
                    </button>

                    <button
                      type="button"
                      disabled={processingId === request._id}
                      onClick={() =>
                        handleRequest(request._id, "reject")
                      }
                      className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

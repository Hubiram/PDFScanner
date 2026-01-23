/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setSummary(null);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to summarize");
      } else {
        setSummary(data.summary);
      }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err: any) {
      setError("Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center p-8 gap-6">
      <h1 className="text-2xl font-semibold">
        PDF Summarizer
      </h1>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 w-full max-w-md"
      >
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <button
          type="submit"
          disabled={!file || loading}
          className="border px-4 py-2 rounded"
        >
          {loading ? "Summarizing..." : "Upload & Summarize"}
        </button>
      </form>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      {summary && (
        <section className="w-full max-w-2xl mt-4">
          <h2 className="text-xl font-semibold mb-2">Summary</h2>
          <pre className="whitespace-pre-wrap border p-4 rounded text-sm">
            {summary}
          </pre>
        </section>
      )}
    </main>
  );
}

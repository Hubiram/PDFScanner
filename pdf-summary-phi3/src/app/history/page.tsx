"use client";

import { useEffect, useState } from "react";

type Summary = {
  id: string;
  filename: string;
  title: string | null;
  summary: string;
  createdAt: string;
};

export default function HistoryPage() {
  const [items, setItems] = useState<Summary[]>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/summaries");
      const data = await res.json();
      setItems(data);
    })();
  }, []);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold mb-4">Saved Summaries</h1>
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.id} className="border rounded p-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">{item.filename}</span>
              <span className="text-gray-500">
                {new Date(item.createdAt).toLocaleString()}
              </span>
            </div>
            {item.title && (
              <p className="text-xs text-gray-600 mb-2">Title: {item.title}</p>
            )}
            <pre className="whitespace-pre-wrap text-sm">{item.summary}</pre>
          </li>
        ))}
      </ul>
    </main>
  );
}

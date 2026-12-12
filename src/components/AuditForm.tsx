"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Link2 } from "lucide-react";
import { parseProfileUrl } from "@/lib/analyze";

export default function AuditForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = parseProfileUrl(value);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    router.push(`/report?url=${encodeURIComponent(result.profile.url)}`);
  }

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="flex flex-col gap-3 rounded-2xl border border-navy-100 bg-white p-2 shadow-lg shadow-navy-900/5 sm:flex-row">
        <label className="flex flex-1 items-center gap-2 px-3">
          <Link2 className="h-5 w-5 shrink-0 text-navy-600" />
          <span className="sr-only">Profile link</span>
          <input
            type="text"
            inputMode="url"
            autoComplete="off"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="instagram.com/yourbrand or facebook.com/yourpage"
            className="w-full bg-transparent py-3 text-base outline-none placeholder:text-navy-600/60"
          />
        </label>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white transition hover:bg-teal-700"
        >
          Run audit <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarCheck,
  CircleAlert,
  Clock,
  ExternalLink,
  Lightbulb,
  Target,
  Zap,
} from "lucide-react";
import { analyzeProfile, parseProfileUrl, type Severity } from "@/lib/analyze";

export const metadata: Metadata = { title: "Audit report — SocialAudit" };

const SEVERITY_STYLES: Record<Severity, string> = {
  critical: "bg-red-50 text-red-700 ring-red-200",
  high: "bg-amber-50 text-amber-700 ring-amber-200",
  medium: "bg-navy-50 text-navy-700 ring-navy-100",
};

function scoreColor(score: number) {
  if (score >= 75) return "bg-teal-500";
  if (score >= 55) return "bg-amber-400";
  return "bg-red-500";
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-navy-100 bg-white p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
        <Icon className="h-5 w-5 text-teal-600" />
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string | string[] }>;
}) {
  const { url } = await searchParams;
  const parsed = parseProfileUrl(typeof url === "string" ? url : "");

  if (!parsed.ok) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <CircleAlert className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-4 text-2xl font-bold">We couldn’t audit that link</h1>
        <p className="mt-2 text-navy-600">{parsed.error}</p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700"
        >
          <ArrowLeft className="h-4 w-4" /> Try another link
        </Link>
      </div>
    );
  }

  const report = analyzeProfile(parsed.profile);
  const { profile } = report;

  return (
    <div className="bg-navy-50/60">
      <div className="mx-auto max-w-4xl space-y-6 px-5 py-10">
        <Link href="/" className="inline-flex items-center gap-1 text-sm font-medium text-navy-600 hover:text-navy-900">
          <ArrowLeft className="h-4 w-4" /> New audit
        </Link>

        {/* Summary */}
        <section className="flex flex-col gap-6 rounded-2xl bg-navy-800 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div className="grid h-28 w-28 shrink-0 place-items-center rounded-full border-4 border-teal-500 bg-navy-900">
            <div className="text-center">
              <div className="text-3xl font-bold">{report.overall}</div>
              <div className="text-xs uppercase tracking-wide text-teal-100">Grade {report.grade}</div>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-teal-100">
              {profile.platform === "instagram" ? "Instagram profile" : "Facebook Page"} audit
            </p>
            <h1 className="mt-1 text-2xl font-bold">@{profile.handle}</h1>
            <p className="mt-2 text-navy-100">{report.headline}</p>
            <a
              href={profile.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-sm text-teal-100 hover:text-white"
            >
              View profile <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>

        <Section icon={Target} title="Category scores">
          <div className="space-y-5">
            {report.categories.map((c) => (
              <div key={c.key}>
                <div className="flex items-baseline justify-between">
                  <span className="font-semibold text-navy-800">{c.label}</span>
                  <span className="text-sm font-semibold text-navy-700">{c.score}/100</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-navy-100">
                  <div className={`h-full rounded-full ${scoreColor(c.score)}`} style={{ width: `${c.score}%` }} />
                </div>
                <p className="mt-1.5 text-sm text-navy-600">{c.summary}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section icon={CircleAlert} title="Critical issues, ranked">
          <ol className="space-y-4">
            {report.issues.map((issue, i) => (
              <li key={issue.title} className="rounded-xl border border-navy-100 p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-navy-800 text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <h3 className="flex-1 font-semibold text-navy-900">{issue.title}</h3>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ${SEVERITY_STYLES[issue.severity]}`}>
                    {issue.severity}
                  </span>
                </div>
                <p className="mt-3 text-sm text-navy-600">{issue.why}</p>
                <p className="mt-3 rounded-lg bg-teal-50 p-3 text-sm text-teal-700">
                  <span className="font-semibold">Fix: </span>
                  {issue.fix}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        <Section icon={Lightbulb} title="Audience diagnosis">
          <p className="text-navy-800">{report.audience.likelyAudience}</p>
          <p className="mt-3 text-navy-600">{report.audience.mismatch}</p>
          <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-navy-700">Content angles to try</h3>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {report.audience.contentAngles.map((a) => (
              <li key={a} className="rounded-xl bg-navy-50 px-4 py-3 text-sm font-medium text-navy-800">
                {a}
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={Zap} title="Quick wins (under 30 minutes)">
          <ul className="divide-y divide-navy-100">
            {report.quickWins.map((w) => (
              <li key={w.title} className="flex items-start gap-4 py-3">
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700">
                  <Clock className="h-3.5 w-3.5" /> {w.minutes} min
                </span>
                <div>
                  <p className="font-semibold text-navy-800">{w.title}</p>
                  <p className="text-sm text-navy-600">{w.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={CalendarCheck} title="30-day priority plan">
          <div className="grid gap-4 sm:grid-cols-2">
            {report.plan.map((w) => (
              <div key={w.week} className="rounded-xl border border-navy-100 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-600">Week {w.week}</p>
                <h3 className="mt-1 font-semibold text-navy-900">{w.focus}</h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-navy-600">
                  {w.tasks.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <p className="text-center text-xs text-navy-600">
          Scores are based on best-practice heuristics for this profile and are meant as a starting point.
        </p>
      </div>
    </div>
  );
}

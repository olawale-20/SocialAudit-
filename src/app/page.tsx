import { BarChart3, CalendarCheck, Target, TriangleAlert, Zap } from "lucide-react";
import AuditForm from "@/components/AuditForm";

const FEATURES = [
  { icon: BarChart3, title: "Category scores", text: "Branding, Content, Engagement, Discoverability and Audience Fit." },
  { icon: TriangleAlert, title: "Ranked critical issues", text: "What's hurting you most, with the exact fix for each." },
  { icon: Target, title: "Audience diagnosis", text: "Who you should be talking to and content angles that land." },
  { icon: Zap, title: "Quick wins", text: "Actions you can finish in under 30 minutes today." },
  { icon: CalendarCheck, title: "30-day plan", text: "A week-by-week priority plan so you know what to do next." },
];

export default function Home() {
  return (
    <>
      <section className="bg-gradient-to-b from-navy-50 to-white">
        <div className="mx-auto max-w-3xl px-5 pt-20 pb-16 text-center">
          <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-sm font-medium text-teal-700">
            Instagram & Facebook audits
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-navy-900 sm:text-5xl">
            Know what’s broken.
            <br />
            <span className="text-teal-600">Fix what matters.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-navy-600">
            Paste any public Instagram profile or Facebook Page link and get a clear, prioritized
            audit report in seconds.
          </p>
          <div className="mt-10">
            <AuditForm />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-16">
        <h2 className="text-center text-2xl font-bold text-navy-900">What’s in your report</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-navy-100 p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-600">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-navy-800">{title}</h3>
              <p className="mt-1 text-sm text-navy-600">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

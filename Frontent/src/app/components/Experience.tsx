import { Briefcase, FlaskConical } from "lucide-react";
import experience from "../../data/experience.json";

interface Role {
  title: string;
  place?: string;
  start: string;
  end?: string;
  note?: string;
  summary?: string;
  points?: string[];
}

interface Employer {
  kind: string;
  organization: string;
  location?: string;
  note?: string;
  roles: Role[];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2024-12" and "2024-12-16" both become "Dec 2024". */
const monthLabel = (date: string) => {
  const [year, month] = date.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
};

function Period({ start, end }: { start: string; end?: string }) {
  return (
    <span className="text-xs sm:text-sm font-mono text-muted-foreground whitespace-nowrap">
      <time dateTime={start}>{monthLabel(start)}</time>
      {" – "}
      {end ? <time dateTime={end}>{monthLabel(end)}</time> : "Present"}
    </span>
  );
}

function RoleText({ role }: { role: Role }) {
  return (
    <div className="mt-2 space-y-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
      {role.summary && <p>{role.summary}</p>}
      {role.points && (
        <ul className="list-disc pl-5 space-y-2 marker:text-primary">
          {role.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Experience() {
  return (
    <section id="experience" className="py-20 lg:py-28 border-b border-border-subtle relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 lg:mb-16 text-left">
          <div className="flex items-center gap-2 mb-4 select-none" aria-hidden="true">
            <span className="text-xs font-mono tracking-widest text-primary font-semibold">03</span>
            <span className="text-xs text-border-active">/</span>
            <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Experience</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold font-display text-foreground tracking-tight leading-[1.15] mb-4">
            Experience
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
            Machine learning research at a university lab, and exam center operations.
          </p>
        </div>

        <div className="border-t border-border-subtle divide-y divide-border/60">
          {(experience as Employer[]).map((employer, index) => {
            const isResearch = index === 0;
            const Icon = isResearch ? FlaskConical : Briefcase;
            const hasSeveralRoles = employer.roles.length > 1;

            return (
              <div key={employer.organization} className="py-6 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-start">
                <div className="md:col-span-4 flex items-start gap-3">
                  <span
                    className="flex items-center justify-center w-8 h-8 rounded-md bg-secondary/70 border border-border text-primary shrink-0 select-none mt-0.5"
                    aria-hidden="true"
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-mono text-muted-foreground mb-1">{employer.kind}</p>
                    <h3 className="text-base sm:text-lg font-bold font-display text-foreground leading-snug">
                      {employer.organization}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">{employer.location ?? employer.note}</p>
                  </div>
                </div>

                {/* Several roles at one employer are joined by a line, newest first. */}
                <ol className={`md:col-span-8 ${hasSeveralRoles ? "border-l border-border-active pl-5 space-y-6" : ""}`}>
                  {employer.roles.map((role) => (
                    <li key={role.title} className="relative">
                      {hasSeveralRoles && (
                        <span
                          className={`absolute -left-5 top-2 size-2 -translate-x-1/2 rounded-full ${role.end ? "bg-border-active" : "bg-primary"}`}
                          aria-hidden="true"
                        />
                      )}
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h4
                          className={`font-display text-foreground leading-snug ${
                            isResearch ? "text-xl sm:text-2xl font-bold" : "text-base font-semibold"
                          }`}
                        >
                          {role.title}
                          {role.place && `, ${role.place}`}
                        </h4>
                        <Period start={role.start} end={role.end} />
                      </div>
                      {role.note && <p className="text-sm text-muted-foreground mt-1">{role.note}</p>}
                      <RoleText role={role} />
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

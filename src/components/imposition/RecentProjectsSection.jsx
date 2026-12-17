import React from "react";
import { FileText, ArrowRight } from "lucide-react";
import { t, fecha } from "@/lib/i18n";
import { btnChico } from "@/components/Ajustes";

const STORAGE_KEY = "imposition_projects";

function loadRecent() {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return all.slice(0, 3);
  } catch {
    return [];
  }
}

export default function RecentProjectsSection({ onResume }) {
  const projects = loadRecent();
  if (projects.length === 0) return null;

  return (
    <section className="mt-5" aria-labelledby="recientes">
      <h2 id="recientes" className="text-lg font-bold mb-2">{t("Proyectos recientes")}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {projects.map((project) => (
          <div key={project.id} className="flex flex-col gap-2 p-3 rounded-xl border border-border bg-background">
            <div className="flex items-start gap-2">
              <FileText className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate">{project.name}</p>
                <p className="text-sm text-muted-foreground">
                  {t("{n} págs.", { n: project.config?.totalPages || 0 })} · {project.config?.pageSize || "A5"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {project.updated_date ? fecha(project.updated_date, { day: "numeric", month: "short", year: "numeric" }) : "—"}
                </p>
              </div>
            </div>
            <button className={btnChico + " w-full"} onClick={() => onResume(project)}>
              {t("Continuar")} <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

import React from "react";
import { Check } from "lucide-react";
import { t } from "@/lib/i18n";

const STEPS = () => [
  { key: "pdf", label: t("PDF subido"), color: "bg-blue-400" },
  { key: "pages", label: t("Páginas"), color: "bg-purple-400" },
  { key: "format", label: t("Formato"), color: "bg-amber-400" },
  { key: "binding", label: t("Encuadernación"), color: "bg-rose-400" },
  { key: "calculated", label: t("¡Listo!"), color: "bg-green-400" },
];

export default function ProgressBar({ currentStep }) {
  const pasos = STEPS();
  const currentIndex = pasos.findIndex((s) => s.key === currentStep);

  return (
    <div className="w-full bg-card border border-border rounded-2xl px-5 py-3.5 mb-5 shadow-sm">
      <ol className="flex items-center gap-1" aria-label={t("Avance")}>
        {pasos.map((step, i) => {
          const done = i < currentIndex;
          const active = i === currentIndex;
          return (
            <li key={step.key} className="flex items-center gap-1 flex-1" aria-current={active ? "step" : undefined}>
              <div className="flex flex-col items-center gap-1.5 w-full">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-sm ${
                  done
                    ? "bg-accent text-accent-foreground"
                    : active
                    ? "bg-primary text-primary-foreground ring-4 ring-primary-claro"
                    : "bg-muted text-muted-foreground border-2 border-border"
                }`}>
                  {done ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-sm text-center leading-tight hidden sm:block font-medium transition-all ${
                  active ? "text-foreground font-bold" : done ? "text-accent" : "text-muted-foreground"
                }`}>
                  {step.label}
                </span>
              </div>
              {i < pasos.length - 1 && (
                <div className={`h-1 flex-1 rounded-full transition-all mb-4 ${
                  i < currentIndex ? "bg-green-300 dark:bg-green-700" : "bg-border/50"
                }`} />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
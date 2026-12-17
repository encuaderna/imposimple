import React from "react";
import { Button } from "@/components/ui/button";
import { FolderOpen, Settings2, Eye } from "lucide-react";
import { t } from "@/lib/i18n";

const TABS = () => [
  { id: "projects", label: t("Proyectos"), icon: FolderOpen },
  { id: "config", label: t("Configuración"), icon: Settings2 },
  { id: "preview", label: t("Vista previa"), icon: Eye },
];

export default function MobileBottomNav({ activeTab, onTabChange }) {
  return (
    <nav aria-label={t("Secciones")} className="fixed bottom-0 left-0 right-0 border-t border-border bg-card/95 backdrop-blur-sm z-40 md:hidden safe-area-inset-bottom">
      <div className="flex items-center justify-around h-16">
        {TABS().map(({ id, label, icon: Icon }) => (
          <Button
            key={id}
            variant={activeTab === id ? "default" : "ghost"}
            size="sm"
            onClick={() => onTabChange(id)}
            aria-current={activeTab === id ? "page" : undefined}
            className="flex-col gap-1 h-full w-full rounded-none"
          >
            <Icon className="w-5 h-5" />
            <span className="text-sm font-medium">{label}</span>
          </Button>
        ))}
      </div>
    </nav>
  );
}
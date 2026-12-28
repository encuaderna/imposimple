import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Bookmark, Trash2, Download, Save } from "lucide-react";
import { toast } from "sonner";
import { t, fecha } from "@/lib/i18n";

export default function ProfileManager({ config, onLoad, profiles, onSave, onRemove }) {
  const [name, setName] = useState("");


  const handleSave = () => {
    const profileName = name.trim() || t("Perfil {f}", { f: fecha(new Date()) });
    onSave(profileName, config);
    setName("");
    toast.success(t("Perfil «{n}» guardado", { n: profileName }));
  };

  const handleLoad = (profile) => {
    onLoad(profile.config);
    toast.success(t("Perfil «{n}» cargado", { n: profile.name }));
  };

  const handleRemove = (profile) => {
    onRemove(profile.name);
    toast.success(t("Perfil «{n}» eliminado", { n: profile.name }));
  };



  return (
    <Card className="border-amber-200/60 bg-amber-50/40 dark:border-amber-800/40 dark:bg-amber-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2 text-amber-700 dark:text-amber-400">
          <Bookmark className="w-4 h-4" />
          {t("Perfiles guardados")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Guardar perfil actual */}
        <div className="flex gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label={t("Nombre del perfil…")}
            placeholder={t("Nombre del perfil…")}
            className="text-base bg-background h-11"
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
          />
          <Button size="sm" variant="outline" onClick={handleSave} aria-label={t("Guardar perfil")} className="h-11 px-3 shrink-0 border-amber-300 text-amber-700 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-400">
            <Save className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* Lista de perfiles */}
        {profiles.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-2">
            {t("Aún no hay perfiles guardados.")}<br />{t("Guarda la configuración actual para reutilizarla.")}
          </p>
        ) : (
          <ul className="space-y-1.5">
            {profiles.map((profile) => (
              <li key={profile.name} className="flex items-center gap-2 bg-background/60 border border-border/40 rounded-lg px-2.5 py-1.5">
                <span className="text-xs flex-1 truncate font-medium">{profile.name}</span>
                <button
                  onClick={() => handleLoad(profile)}
                  className="text-primary hover:text-primary/70 transition-colors"
                  title={t("Cargar perfil")}
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleRemove(profile)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                  title={t("Eliminar perfil")}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}

      </CardContent>
    </Card>
  );
}
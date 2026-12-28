import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FolderOpen, MoreVertical, Trash2, Copy, Download, Upload, Plus, Calendar, Settings, Search, Lock,
} from "lucide-react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { t, fecha } from "@/lib/i18n";

/**
 * Panel de gestión completa de proyectos.
 */
export default function ProjectsPanel({
  projects,
  onLoadProject,
  onDeleteProject,
  onRenameProject,
  onDuplicateProject,
  onSaveCurrentProject,
  currentProjectName,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [renamingProjectId, setRenamingProjectId] = useState(null);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveProject = async (name) => {
    if (!name.trim()) {
      toast.error(t("El nombre del proyecto no puede estar vacío"));
      return;
    }
    setSaving(true);
    try {
      await onSaveCurrentProject(name);
      setShowSaveDialog(false);
      toast.success(t("Proyecto «{n}» guardado en este dispositivo", { n: name }));
    } catch (e) {
      toast.error(t("Error guardando proyecto"));
    } finally {
      setSaving(false);
    }
  };

  const handleRename = async (id, name) => {
    if (!name.trim()) {
      toast.error(t("El nombre no puede estar vacío"));
      return;
    }
    setSaving(true);
    try {
      await onRenameProject(id, name);
      setShowRenameDialog(false);
      setRenamingProjectId(null);
      setNewName("");
      toast.success(t("Proyecto renombrado"));
    } catch (e) {
      toast.error(t("Error renombrando proyecto"));
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (id) => {
    setSaving(true);
    try {
      await onDuplicateProject(id);
      toast.success(t("Proyecto duplicado"));
    } catch (e) {
      toast.error(t("Error duplicando proyecto"));
    } finally {
      setSaving(false);
    }
  };

  const handleExport = (project) => {
    const data = JSON.stringify(project, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.name.replace(/\s+/g, "-").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("Proyecto exportado"));
  };

  const handleLoad = (project) => {
    onLoadProject(project);
    toast.success(t("Proyecto «{n}» cargado", { n: project.name }));
  };

  return (
    <div className="space-y-4">
      {/* Encabezado con acciones */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-bold flex items-center gap-2 text-foreground">
              <FolderOpen className="w-4 h-4" />
              {t("Mis Proyectos")}
            </CardTitle>
            <Button
              size="sm"
              onClick={() => setShowSaveDialog(true)}
              className="text-xs gap-1.5 rounded-xl bg-primary hover:bg-primary/90"
            >
              <Plus className="w-3.5 h-3.5" />
              {t("Guardar actual")}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {/* Búsqueda */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              aria-label={t("Buscar proyectos...")}
              placeholder={t("Buscar proyectos...")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 min-h-[44px] h-auto text-xs bg-background/50"
            />
          </div>

          {/* Indicador de privacidad */}
          {projects.length > 0 && (
            <div className="flex items-center gap-1.5 px-2 py-1.5 bg-primary/10 border border-primary/20 rounded-lg text-xs text-primary">
              <Lock className="w-3 h-3" />
              <span>{t("Tus proyectos quedan solo en este dispositivo")}</span>
            </div>
          )}

          {/* Lista de proyectos o estado vacío */}
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <FolderOpen className="w-8 h-8 text-muted-foreground/30 mb-2" />
              <p className="text-xs font-medium text-muted-foreground">{t("No hay proyectos guardados")}</p>
              <p className="text-xs text-muted-foreground mt-1">{t("Guarda tu configuración actual para reutilizarla después")}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-6 text-xs text-muted-foreground">
              {t("Sin resultados para «{q}»", { q: searchTerm })}
            </div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {filtered.map((project) => {
                const isCurrentProject = currentProjectName === project.name;
                return (
                  <div
                    key={project.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg border transition-all group",
                      isCurrentProject
                        ? "border-primary/50 bg-primary/5 ring-1 ring-primary/20"
                        : "border-border/40 bg-muted/20 hover:bg-muted/40"
                    )}
                  >
                    {/* Info del proyecto */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate text-foreground">
                        {project.name}
                        {isCurrentProject && (
                          <Badge className="ml-2 text-xs h-5 px-1.5 bg-primary/20 text-primary border-primary/30">
                            {t("Actual")}
                          </Badge>
                        )}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {project.updated_date ? fecha(project.updated_date) : "—"}
                        </span>
                        <span>
                          {t("{n} págs.", { n: project.config?.totalPages || 0 })}
                        </span>
                        <span>
                          {t("{n} cuadernillos", { n: project.summary?.totalSignatures || 0 })}
                        </span>
                      </div>
                    </div>

                    {/* Botones de acción */}
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-11 w-11"
                        aria-label={t(t("Cargar proyecto"))}
                        onClick={() => handleLoad(project)}
                        title={t("Cargar proyecto")}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-11 w-11"
                            aria-label={t("Más acciones")}
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem
                            onClick={() => {
                              setRenamingProjectId(project.id);
                              setNewName(project.name);
                              setShowRenameDialog(true);
                            }}
                            className="text-xs gap-2"
                          >
                            <Settings className="w-3.5 h-3.5" />
                            {t("Renombrar")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDuplicate(project.id)}
                            disabled={saving}
                            className="text-xs gap-2"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            {t("Duplicar")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleExport(project)}
                            className="text-xs gap-2"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            {t("Exportar")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={async () => {
                              setDeleting(project.id);
                              try {
                                await onDeleteProject(project.id);
                                toast.success(t("Proyecto eliminado"));
                              } catch (e) {
                                toast.error(t("Error eliminando proyecto"));
                              } finally {
                                setDeleting(null);
                              }
                            }}
                            disabled={deleting === project.id}
                            className="text-xs gap-2 text-destructive focus:text-destructive"
                          >
                            {deleting === project.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                            {t("Eliminar")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Diálogo: Guardar proyecto */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">{t("Guardar proyecto actual")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">{t("Nombre del proyecto")}</label>
              <Input
                defaultValue={currentProjectName || ""}
                onChange={(e) => setNewName(e.target.value)}
                aria-label={t("Nombre del proyecto")}
                placeholder={t("Mi proyecto...")}
                className="mt-1 text-xs min-h-[44px] h-auto"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSaveDialog(false)}
              className="text-xs rounded-xl"
            >
              {t("Cancelar")}
            </Button>
            <Button
              size="sm"
              onClick={() => handleSaveProject(newName || currentProjectName)}
              disabled={saving}
              className="text-xs rounded-xl"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin mr-1.5" />
                  {t("Guardando...")}
                </>
              ) : (
                t("Guardar")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo: Renombrar proyecto */}
      <Dialog open={showRenameDialog} onOpenChange={setShowRenameDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">{t("Renombrar proyecto")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">{t("Nuevo nombre")}</label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                aria-label={t("Nuevo nombre")}
                placeholder={t("Nuevo nombre...")}
                className="mt-1 text-xs min-h-[44px] h-auto"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowRenameDialog(false)}
              className="text-xs rounded-xl"
            >
              {t("Cancelar")}
            </Button>
            <Button
              size="sm"
              onClick={() => handleRename(renamingProjectId, newName)}
              disabled={saving}
              className="text-xs rounded-xl"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin mr-1.5" />
                  {t("Renombrando...")}
                </>
              ) : (
                "Renombrar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
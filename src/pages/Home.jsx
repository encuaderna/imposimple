import React, { useState, useMemo, useEffect } from "react";
import Welcome from "@/pages/Welcome";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MobileBottomNav from "@/components/MobileBottomNav";
import { toast } from "sonner";
import { Calculator, Eye, BarChart3, GitBranch, Layers, FileUp, SlidersHorizontal, BookCopy, Scissors, CheckCircle2 } from "lucide-react";
import {
  calculateImposition,
  getImpositionSummary,
  PAGE_SIZES,
} from "@/lib/imposition-engine";
import { generateSpecSheetPDF } from "@/lib/spec-sheet-pdf";
import { generatePrepressPDF } from "@/lib/prepress-pdf";
import AppHeader from "@/components/imposition/AppHeader";
import ProgressBar from "@/components/imposition/ProgressBar";
import ProfileManager from "@/components/imposition/ProfileManager";
import ConfigPanel from "@/components/imposition/ConfigPanel";
import { useProfiles } from "@/hooks/useProfiles";
import { usePrefs } from "@/lib/prefs";
import { t } from "@/lib/i18n";
import { useImpositionConfig } from "@/hooks/useImpositionConfig";
import { useProjects } from "@/hooks/useProjects";
import MarksConfigTable from "@/components/imposition/MarksConfigTable";
import SummaryPanel from "@/components/imposition/SummaryPanel";
import SignatureCard from "@/components/imposition/SignatureCard";
import CreepChart from "@/components/imposition/CreepChart";
import FlowDiagram from "@/components/imposition/FlowDiagram";
import PreviewPanel from "@/components/imposition/PreviewPanel";
import AdvancedExportModal from "@/components/imposition/AdvancedExportModal";
import ProjectsPanel from "@/components/imposition/ProjectsPanel";

export default function Home() {
  const { prefs, bienvenida, terminarBienvenida, verBienvenida } = usePrefs();
  const focusMode = !!prefs.enfoque;
  const { config, setConfig, marksConfig, setMarksConfig, resetConfig } = useImpositionConfig();
  const [activeTab, setActiveTab] = useState("signatures");
  const [mobileTab, setMobileTab] = useState("config"); // projects | config | preview
  const [pdfFile, setPdfFile] = useState(null);
  const [focusStep, setFocusStep] = useState(0);
  const { profiles, save: saveProfile, remove: removeProfile } = useProfiles();
  const {
    projects,
    saveProject,
    deleteProject,
    renameProject,
    loadProject,
    duplicateProject,
  } = useProjects();
  const [currentProjectName, setCurrentProjectName] = useState(null);

  const imposition = useMemo(() => {
    if (config.totalPages < 4) return null;
    return calculateImposition(config);
  }, [config]);

  const summary = useMemo(() => {
    if (!imposition) return null;
    return getImpositionSummary(imposition);
  }, [imposition]);

  // Calcular paso actual para la barra de progreso
  const progressStep = !pdfFile ? "pdf"
    : config.totalPages < 4 ? "pages"
    : config.pageSize === "Custom" && (!config.customWidth || !config.customHeight) ? "format"
    : !config.bindingMethod ? "binding"
    : "calculated";

  const currentPageSize = config.pageSize === "Custom"
    ? { width: config.customWidth, height: config.customHeight }
    : PAGE_SIZES[config.pageSize];

  const handleReset = () => {
    resetConfig();
    setCurrentProjectName(null);
    toast.success(t("Configuración reiniciada"));
  };

  const handleSaveProject = async (name) => {
    await saveProject(name, config, imposition, summary, marksConfig);
    setCurrentProjectName(name);
  };

  const handleLoadProject = (project) => {
    const loaded = loadProject(project.id);
    if (loaded) {
      setConfig(loaded.config);
      setMarksConfig(loaded.marksConfig);
      setCurrentProjectName(project.name);
    }
  };

  const handleExportSpecSheet = () => {
    if (!imposition || !summary) return;
    generateSpecSheetPDF({ config, imposition, summary, marksConfig });
    toast.success(t("Hoja de especificaciones exportada"));
  };

  const [exportingPrepress, setExportingPrepress] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const handleExportPrepress = () => {
    if (!imposition || !summary) return;
    setShowExportModal(true);
  };

  const handleConfirmExport = async (exportOptions) => {
    setExportingPrepress(true);
    try {
      const filename = await generatePrepressPDF({ config, imposition, summary, marksConfig, exportOptions });
      toast.success(t("PDF de preimpresión exportado: {f}", { f: filename }));
      setShowExportModal(false);
    } finally {
      setExportingPrepress(false);
    }
  };

  const handleExport = () => {
    const data = {
      config,
      marksConfig,
      imposition,
      summary,
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `imposicion-${config.name || t("proyecto")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("Esquema de imposición exportado"));
  };

  if (!bienvenida) {
    return (
      <Welcome
        onStart={terminarBienvenida}
        onResume={(project) => {
          const loaded = loadProject(project.id);
          if (loaded) {
            setConfig(loaded.config);
            if (loaded.marksConfig) setMarksConfig(loaded.marksConfig);
            setCurrentProjectName(project.name);
          }
          terminarBienvenida();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AdvancedExportModal
        open={showExportModal}
        onClose={() => setShowExportModal(false)}
        onExport={handleConfirmExport}
        exporting={exportingPrepress}
        marksConfig={marksConfig}
      />

      <AppHeader
        onReset={handleReset} onExport={handleExport} hasImposition={!!imposition}
        onShowWelcome={verBienvenida}
        onExportSpecSheet={handleExportSpecSheet}
        onExportPrepress={handleExportPrepress}
        exportingPrepress={exportingPrepress}
      />

      <main className="max-w-screen-2xl mx-auto px-4 md:px-6 py-6">
        <ProgressBar currentStep={progressStep} />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 pb-20 md:pb-6">

          {/* Panel izquierdo: Configuración (más amplio en desktop) */}
          <aside className={`lg:col-span-3 space-y-4 overflow-y-auto ${mobileTab === "preview" ? "hidden" : "block"} md:block`}>
            {!focusMode && (<>
            <ProjectsPanel
              projects={projects}
              onLoadProject={handleLoadProject}
              onDeleteProject={deleteProject}
              onRenameProject={renameProject}
              onDuplicateProject={duplicateProject}
              onSaveCurrentProject={handleSaveProject}
              currentProjectName={currentProjectName}
            />
            <ProfileManager
              config={config}
              onLoad={(cfg) => setConfig({ ...cfg })}
              profiles={profiles}
              onSave={saveProfile}
              onRemove={removeProfile}
            />
            </>)}
            <ConfigPanel
              config={config} onConfigChange={setConfig}
              pdfFile={pdfFile} onPdfChange={setPdfFile}
              focusMode={focusMode} focusStep={focusStep} onFocusStepChange={setFocusStep}
              imposition={imposition} marksConfig={marksConfig}
            />
            {!focusMode && <MarksConfigTable marksConfig={marksConfig} onMarksChange={setMarksConfig} />}
          </aside>

          {/* Panel principal: Preview + Resumen (protagonista en móvil) */}
          <section id="contenido" tabIndex={-1} className={`lg:col-span-2 space-y-6 ${mobileTab !== "preview" ? "hidden md:block" : ""} md:block`}>
            {/* Resumen rápido */}
            {summary && (
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
                <QuickStat label={t("Páginas")} value={summary.totalWithBlanks} sub={t("+{n} en blanco", { n: summary.blankPagesAdded })} />
                <QuickStat label={t("Cuadernillos")} value={summary.totalSignatures} sub={t("{n} págs. cada uno", { n: summary.pagesPerSignature })} />
                <QuickStat label={t("Hojas totales")} value={summary.totalSheets} sub={t("{n} por cuadernillo", { n: summary.sheetsPerSignature })} />
                <QuickStat label={t("Creep total")} value={`${summary.totalCreepMm} mm`} sub={t("{n} mm por hoja", { n: summary.avgCreepPerSheet })} />
              </div>
            )}

            {/* Estado vacío — Modo guiado visual */}
            {!imposition && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <h2 className="text-xl font-bold mb-1">{t("¿Cómo funciona?")}</h2>
                <p className="text-muted-foreground max-w-md mb-6">
                  {t("Sigue estos pasos para organizar tu libro en cuadernillos listos para imprimir y encuadernar.")}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 w-full max-w-2xl">
                  {[
                    { icon: FileUp, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/30", border: "border-blue-200 dark:border-blue-800", step: "1", title: t("Sube tu PDF"), desc: t("Arrastra o selecciona el archivo de tu libro") },
                    { icon: SlidersHorizontal, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-950/30", border: "border-purple-200 dark:border-purple-800", step: "2", title: t("Elige el tamaño"), desc: t("A5, A4, carta u otro formato") },
                    { icon: BookCopy, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-950/30", border: "border-amber-200 dark:border-amber-800", step: "3", title: t("Define el pliego"), desc: t("Cuántas páginas por cuadernillo") },
                    { icon: Scissors, color: "text-rose-500", bg: "bg-rose-50 dark:bg-rose-950/30", border: "border-rose-200 dark:border-rose-800", step: "4", title: t("Encuadernación"), desc: t("Cosido, pegado o grapado") },
                    { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50 dark:bg-green-950/30", border: "border-green-200 dark:border-green-800", step: "5", title: t("¡Listo!"), desc: t("Exporta e imprime cada cuadernillo") },
                  ].map(({ icon: Icon, color, bg, border, step, title, desc }, i) => (
                    <React.Fragment key={step}>
                      <div className={`flex flex-col items-center gap-2 p-4 rounded-xl border ${bg} ${border}`}>
                        <div className={`w-10 h-10 rounded-full ${bg} border ${border} flex items-center justify-center`}>
                          <Icon className={`w-5 h-5 ${color}`} />
                        </div>
                        <span className={`text-sm font-bold ${color}`}>{t("Paso {n}", { n: step })}</span>
                        <p className="font-bold leading-tight">{title}</p>
                        <p className="text-sm text-muted-foreground leading-snug">{desc}</p>
                      </div>
                      {i < 4 && <div className="hidden sm:flex items-center justify-center text-muted-foreground/30 text-xl">→</div>}
                    </React.Fragment>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mt-6 border border-border rounded-lg px-3 py-2 bg-secondary">
                  <strong>{t("Atajos de teclado")}:</strong> {t("Alt+D letra para dislexia · Alt+F modo enfoque · Alt+C contraste · Alt+T modo oscuro · Alt++ y Alt+− tamaño del texto")}
                </p>
              </div>
            )}

            {/* Tabs de resultados - compactos en desktop */}
            {imposition && (
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="bg-secondary p-1 h-auto flex flex-wrap gap-1">
                  <TabsTrigger value="signatures" className="gap-1.5 min-h-[44px] text-sm">
                    <Layers className="w-3.5 h-3.5" />
                    <span>{t("Cuadernillos")}</span>
                  </TabsTrigger>
                  <TabsTrigger value="preview" className="gap-1.5 min-h-[44px] text-sm">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t("Vista previa")}</span>
                  </TabsTrigger>
                  <TabsTrigger value="creep" className="gap-1.5 min-h-[44px] text-sm">
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>{t("Creep")}</span>
                  </TabsTrigger>
                  <TabsTrigger value="flow" className="gap-1.5 min-h-[44px] text-sm">
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>{t("Flujo")}</span>
                  </TabsTrigger>
                  <TabsTrigger value="summary" className="gap-1.5 min-h-[44px] text-sm">
                    <Calculator className="w-3.5 h-3.5" />
                    <span>{t("Resumen")}</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="signatures" className="mt-4 space-y-3">
                  {imposition.signatures.map((sig) => (
                    <SignatureCard key={sig.signatureIndex} signature={sig} />
                  ))}
                </TabsContent>

                <TabsContent value="preview" className="mt-4">
                  <PreviewPanel
                    imposition={imposition}
                    marksConfig={marksConfig}
                    pageSize={currentPageSize}
                  />
                </TabsContent>

                <TabsContent value="creep" className="mt-4">
                  <CreepChart signatures={imposition.signatures} />
                </TabsContent>

                <TabsContent value="flow" className="mt-4">
                  <FlowDiagram />
                </TabsContent>

                <TabsContent value="summary" className="mt-4">
                  <SummaryPanel summary={summary} />
                </TabsContent>
              </Tabs>
            )}
          </section>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav activeTab={mobileTab} onTabChange={setMobileTab} />
    </div>
  );
}

function QuickStat({ label, value, sub }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold mt-0.5">{value}</p>
      {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

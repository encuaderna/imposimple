import { useMemo } from "react";
import { PAGE_SIZES, BINDING_METHODS } from "@/lib/imposition-engine";
import { t } from "@/lib/i18n";

/**
 * Hook que valida la configuración de la imposición en tiempo real.
 * Retorna un array de validaciones con avisos y errores.
 */
export function useImpositionValidation(config, imposition, summary) {
  return useMemo(() => {
    const issues = [];

    // Sin configuración: no validar
    if (!config || !config.totalPages) return issues;

    // ── 1. Total de páginas insuficientes ──────────────────────────────
    if (config.totalPages < 4) {
      issues.push({
        type: "error",
        icon: "AlertTriangle",
        title: t("Páginas insuficientes"),
        message: t("Necesitas mínimo 4 páginas para una imposición válida."),
      });
    }

    // ── 2. Páginas no divisibles por cuadernillo ──────────────────────
    if (config.totalPages >= 4 && !imposition) {
      issues.push({
        type: "error",
        icon: "AlertTriangle",
        title: t("Configuración incompleta"),
        message: t("Completa los parámetros de formato y encuadernación."),
      });
    }

    if (imposition && summary) {
      // ── 3. Validación de creep ───────────────────────────────────────
      const totalCreep = summary.totalCreepMm;
      const pageSize = config.pageSize === "Custom"
        ? { width: config.customWidth, height: config.customHeight }
        : PAGE_SIZES[config.pageSize];

      const bleedEstimate = 3; // mm (estimado)
      const safeMargin = 5; // mm mínimo para marcas

      // Margen interior disponible en la hoja doblada (mitad del ancho)
      const interiorMargin = (pageSize.width / 2) - (bleedEstimate + safeMargin);

      if (totalCreep > interiorMargin * 0.8) {
        issues.push({
          type: "warning",
          icon: "AlertCircle",
          title: t("Creep alto"),
          message: t("Creep acumulado ({v0}mm) consume mucho margen. Riesgo de solapamiento en márgenes interiores.", { v0: Math.round(totalCreep * 100) / 100 }),
        });
      }

      // ── 4. Grosor de papel fuera de rango ─────────────────────────────
      const paperThickness = config.paperThickness;
      if (paperThickness < 0.05) {
        issues.push({
          type: "warning",
          icon: "AlertCircle",
          title: t("Papel muy fino"),
          message: t("Papel < 0.05mm es poco común. Verifica que sea correcto."),
        });
      }
      if (paperThickness > 0.3) {
        issues.push({
          type: "warning",
          icon: "AlertCircle",
          title: t("Papel muy grueso"),
          message: t("Papel > 0.3mm (cartón) puede dificultar doblado y cosido."),
        });
      }

      // ── 5. Encuadernación incompatible ────────────────────────────────
      const numSignatures = summary.totalSignatures;
      const bindingMethod = config.bindingMethod;

      if (bindingMethod === "saddle_stitch" && numSignatures > 8) {
        issues.push({
          type: "warning",
          icon: "AlertCircle",
          title: t("Grapado con muchos cuadernillos"),
          message: t("{v0} cuadernillos es muy para grapado central. Recomendamos cosido o perfecta.", { v0: numSignatures }),
        });
      }

      if (bindingMethod === "perfect_bind" && numSignatures > 20) {
        issues.push({
          type: "warning",
          icon: "AlertCircle",
          title: t("Demasiados cuadernillos para pegado"),
          message: t("{v0} cuadernillos: el pegado puede no resistir. Considera cosido.", { v0: numSignatures }),
        });
      }

      // ── 6. Hojas por cuadernillo no estándar ──────────────────────────
      const pagesPerSig = config.pagesPerSignature;
      if (![8, 16, 32].includes(pagesPerSig) && config.signatureMode !== "custom") {
        issues.push({
          type: "info",
          icon: "Info",
          title: t("Configuración no estándar"),
          message: t("{v0} páginas por cuadernillo. Lo estándar es 8, 16 o 32.", { v0: pagesPerSig }),
        });
      }

      // ── 7. Creep vs grosor de papel ──────────────────────────────────
      // El creep esperado es ~grosor * factor
      const expectedCreepPerSheet = config.paperThickness * config.creepFactor * 0.1; // mm aproximado
      const actualCreepPerSheet = summary.avgCreepPerSheet;

      if (actualCreepPerSheet > expectedCreepPerSheet * 2) {
        issues.push({
          type: "info",
          icon: "Info",
          title: t("Creep alto para este grosor"),
          message: t("Creep promedio ({v0}mm/hoja) superior a lo esperado. Aumenta grosor o reduce factor.", { v0: Math.round(actualCreepPerSheet * 1000) / 1000 }),
        });
      }

      // ── 8. Sangrado vs creep ──────────────────────────────────────────
      // Si sangrado < creep total, habrá problemas al recortar
      if (bleedEstimate < totalCreep * 0.5) {
        issues.push({
          type: "warning",
          icon: "AlertCircle",
          title: t("Sangrado insuficiente"),
          message: t("Creep de {v0}mm requiere sangrado mayor. Aumenta sangrado en exportación a ≥{v1}mm.", { v0: totalCreep, v1: Math.ceil(totalCreep + 2) }),
        });
      }

      // ── 9. Cuadernillos imposibles ───────────────────────────────────
      // Si páginas totales no es divisible por páginas por cuadernillo
      const remainingPages = config.totalPages % config.pagesPerSignature;
      if (remainingPages !== 0 && config.blankPagesEnd === 0 && config.blankPagesStart === 0) {
        const blanksNeeded = config.pagesPerSignature - remainingPages;
        issues.push({
          type: "warning",
          icon: "AlertCircle",
          title: t("Páginas en blanco necesarias"),
          message: t("{v0} págs no es múltiplo de {v1}. Necesitas {v2} págs en blanco al final.", { v0: config.totalPages, v1: config.pagesPerSignature, v2: blanksNeeded }),
        });
      }

      // ── 10. Factor creep muy alto ────────────────────────────────────
      if (config.creepFactor > 1) {
        issues.push({
          type: "info",
          icon: "Info",
          title: t("Factor creep elevado"),
          message: t("Factor > 1.0 es conservador. Estándar es 0.8."),
        });
      }
    }

    return issues;
  }, [config, imposition, summary]);
}
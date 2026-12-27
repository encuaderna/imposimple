import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { t } from "@/lib/i18n";

const lbl = (x) => (x == null ? t("B") : x === "BLANCO" ? t("BLANCO") : x);

/**
 * Mini diagrama SVG de la imposición de un cuadernillo.
 * Muestra el orden de las páginas en cada hoja física (frente/dorso).
 */
export default function SignatureImpositionPreview({ imposition }) {
  const [sigIndex, setSigIndex] = useState(0);

  if (!imposition || !imposition.signatures || imposition.signatures.length === 0) return null;

  const sig = imposition.signatures[sigIndex];
  const total = imposition.signatures.length;
  const sheets = sig.sheets || [];

  return (
    <Card className="border-accent/30 bg-accent/5">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-bold flex items-center gap-2 text-foreground">
            <Eye className="w-4 h-4" />
            {t("Vista previa de imposición")}
          </CardTitle>
          {total > 1 && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSigIndex((i) => Math.max(0, i - 1))}
                disabled={sigIndex === 0}
                aria-label={t("Cuadernillo anterior")}
                className="p-3 rounded hover:bg-accent/20 disabled:opacity-30"
              >
                <ChevronLeft className="w-3.5 h-3.5 text-accent" />
              </button>
              <span className="text-xs font-mono text-muted-foreground">
                {t("Cuadernillo {n} de {total}", { n: sigIndex + 1, total })}
              </span>
              <button
                onClick={() => setSigIndex((i) => Math.min(total - 1, i + 1))}
                disabled={sigIndex === total - 1}
                aria-label={t("Cuadernillo siguiente")}
                className="p-3 rounded hover:bg-accent/20 disabled:opacity-30"
              >
                <ChevronRight className="w-3.5 h-3.5 text-accent" />
              </button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground mb-3">
          {t("Cuadernillo {n}", { n: sig.signatureNumber })} · {t("Págs. {a}–{b}", { a: lbl(sig.pageRange.first), b: lbl(sig.pageRange.last) })} · {sheets.length === 1 ? t("1 hoja") : t("{n} hojas", { n: sheets.length })}
        </p>
        <div className="space-y-2">
          {sheets.map((sheet, sheetIdx) => (
            <SheetDiagram key={sheetIdx} sheet={sheet} sheetIdx={sheetIdx} />
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-3 text-center italic">
          {t("Frente (izq.) y dorso (der.) de cada hoja al doblar")}
        </p>
      </CardContent>
    </Card>
  );
}

function PageRect({ page }) {
  const isBlank = !page || page.isBlank;
  const label = isBlank ? t("B") : page.label;
  const bgColor = isBlank ? "hsl(var(--muted))" : "hsl(var(--card))";
  const textColor = isBlank ? "hsl(var(--muted-foreground))" : "hsl(var(--foreground))";
  const borderColor = "hsl(var(--muted-foreground))";

  return (
    <g>
      <rect width="36" height="48" rx="3" fill={bgColor} stroke={borderColor} strokeWidth="1" />
      <text
        x="18" y="28"
        textAnchor="middle"
        fontSize="11"
        fontWeight={isBlank ? "400" : "600"}
        fill={textColor}
        fontFamily="monospace"
      >
        {label}
      </text>
      {isBlank && (
        <text x="18" y="40" textAnchor="middle" fontSize="9" fill="hsl(var(--muted-foreground))" fontFamily="sans-serif">
          {t("blanco")}
        </text>
      )}
    </g>
  );
}

function SheetDiagram({ sheet, sheetIdx }) {
  const SHEET_H = 68;
  const PAGE_W = 36;
  const PAGE_H = 48;
  const GAP = 6;
  const PAD_X = 12;
  const PAD_Y = 16;

  // front: left page | right page
  // back:  left page | right page
  const frontLeft = sheet.front?.left;
  const frontRight = sheet.front?.right;
  const backLeft = sheet.back?.left;
  const backRight = sheet.back?.right;

  const cara = (l, d) => `${l && !l.isBlank ? l.label : t("BLANCO")}, ${d && !d.isBlank ? d.label : t("BLANCO")}`;
  const desc = `${t("Hoja {n}", { n: sheetIdx + 1 })}. ${t("Frente")}: ${cara(frontLeft, frontRight)}${sheet.back ? `. ${t("Dorso")}: ${cara(backLeft, backRight)}` : ""}`;

  const TOTAL_W = PAD_X * 2 + (PAGE_W * 2 + GAP) * 2 + 24; // two sides + arrow gap

  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs font-mono text-muted-foreground pl-1">
        {t("Hoja {n}", { n: sheetIdx + 1 })} {sheet.creep > 0 ? `· creep ${sheet.creep.toFixed(2)}mm` : ""}
      </p>
      <div className="overflow-x-auto">
        <svg width={TOTAL_W} height={SHEET_H} viewBox={`0 0 ${TOTAL_W} ${SHEET_H}`} className="block" role="img" aria-label={desc}>
          {/* FRENTE */}
          <text x={PAD_X + PAGE_W} y="9" textAnchor="middle" fontSize="9" fill="hsl(var(--muted-foreground))" fontFamily="sans-serif">
            {t("Frente")}
          </text>
          {/* front left page */}
          <g transform={`translate(${PAD_X}, ${PAD_Y})`}>
            <PageRect page={frontLeft} />
          </g>
          {/* front right page */}
          <g transform={`translate(${PAD_X + PAGE_W + GAP}, ${PAD_Y})`}>
            <PageRect page={frontRight} />
          </g>

          {sheet.back && (<>
          {/* fold arrow */}
          <line
            x1={PAD_X * 2 + PAGE_W * 2 + GAP + 2}
            y1={SHEET_H / 2}
            x2={PAD_X * 2 + PAGE_W * 2 + GAP + 22}
            y2={SHEET_H / 2}
            stroke="hsl(var(--muted-foreground))"
            strokeWidth="1.5"
          />
          <text
            x={PAD_X * 2 + PAGE_W * 2 + GAP + 12}
            y={SHEET_H / 2 - 3}
            textAnchor="middle"
            fontSize="9"
            fill="hsl(var(--muted-foreground))"
            fontFamily="sans-serif"
          >
            ↔
          </text>

          {/* DORSO */}
          <text
            x={PAD_X * 3 + PAGE_W * 3 + GAP * 2 + 22}
            y="9"
            textAnchor="middle"
            fontSize="9"
            fill="hsl(var(--muted-foreground))"
            fontFamily="sans-serif"
          >
            {t("Dorso")}
          </text>
          {/* back left page */}
          <g transform={`translate(${PAD_X * 2 + PAGE_W * 2 + GAP + 24}, ${PAD_Y})`}>
            <PageRect page={backLeft} />
          </g>
          {/* back right page */}
          <g transform={`translate(${PAD_X * 2 + PAGE_W * 3 + GAP * 2 + 24}, ${PAD_Y})`}>
            <PageRect page={backRight} />
          </g>
          </>)}
        </svg>
      </div>
    </div>
  );
}
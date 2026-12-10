import { jsPDF } from 'jspdf';
import type { ConfiguratorState, PriceBreakdown, ProductDefinition } from '../../domain';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export interface GenerateConfigPdfParams {
  product: ProductDefinition;
  state: ConfiguratorState;
  price: PriceBreakdown | null;
  configurationId: string;
  previewDataUrl?: string | null;
}

/**
 * Generates a 1–2 page production summary PDF using jsPDF.
 * Trade-off vs @react-pdf/renderer: jsPDF is lighter and runs synchronously
 * without a separate React reconciler, at the cost of manual y-cursor layout.
 */
export function generateConfigPdf({
  product,
  state,
  price,
  configurationId,
  previewDataUrl,
}: GenerateConfigPdfParams): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 48;

  // Header
  doc.setFontSize(18);
  doc.setTextColor(27, 67, 50); // #1B4332
  doc.text(`${product.brandName} — Production Summary`, 48, y);
  y += 20;

  doc.setFontSize(10);
  doc.setTextColor(90, 90, 90);
  doc.text(`Configuration ID: ${configurationId}`, 48, y);
  doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - 48, y, { align: 'right' });
  y += 22;

  const sizeVariant = product.sizeVariants.find((v) => v.id === state.sizeId);
  doc.setFontSize(13);
  doc.setTextColor(20, 20, 20);
  doc.text(`${product.name} — ${sizeVariant?.label ?? state.sizeId}`, 48, y);
  y += 22;

  // Optional 3D preview image
  if (previewDataUrl) {
    try {
      doc.addImage(previewDataUrl, 'PNG', 48, y, 240, 150);
      y += 166;
    } catch {
      // Skip image if canvas capture is unavailable
    }
  }

  // Selections table
  doc.setFontSize(12);
  doc.setTextColor(27, 67, 50);
  doc.text('Selected Specifications', 48, y);
  y += 16;

  doc.setFontSize(10);
  doc.setTextColor(40, 40, 40);
  for (const section of product.sections) {
    if (section.kind === 'size') continue;
    const selectedId = state.selections[section.id] as string | undefined;
    const choice =
      section.kind === 'color'
        ? product.colorPalette.find((c) => c.id === selectedId)
        : (product.materialOptions[section.optionsRef] ?? []).find((o) => o.id === selectedId);

    const valueText = choice
      ? section.kind === 'color'
        ? `${choice.label} (${choice.value})`
        : choice.label
      : selectedId ?? '—';

    doc.text(`${section.label}:`, 48, y);
    doc.text(valueText, 190, y);
    y += 15;
  }

  // Decoration layers
  y += 8;
  doc.setFontSize(12);
  doc.setTextColor(27, 67, 50);
  doc.text(`Decoration Layers (${state.decorations.length})`, 48, y);
  y += 16;

  doc.setFontSize(9.5);
  doc.setTextColor(50, 50, 50);
  if (state.decorations.length === 0) {
    doc.text('None', 48, y);
    y += 15;
  } else {
    for (const layer of state.decorations) {
      const t = layer.transform;
      const placement = `x:${t.x.toFixed(2)} y:${t.y.toFixed(2)} scale:${t.scaleX.toFixed(2)}×${t.scaleY.toFixed(2)} rot:${t.rotationDeg}°`;
      const desc =
        layer.kind === 'logo'
          ? `Logo (${layer.fileName ?? 'image'}) — ${placement}`
          : `Text ("${layer.text}", ${layer.fontFamily ?? 'Inter'}, ${layer.fontSizePx ?? 24}px, ${layer.color ?? '#FFF'}) — ${placement}`;
      doc.text(desc, 48, y);
      y += 14;
    }
  }

  // Price breakdown
  if (price) {
    y += 12;
    doc.setFontSize(12);
    doc.setTextColor(27, 67, 50);
    doc.text('Price Breakdown', 48, y);
    y += 16;

    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    for (const item of price.lineItems) {
      doc.text(item.label, 48, y);
      doc.text(formatINR(item.amount), pageWidth - 48, y, { align: 'right' });
      y += 15;
    }
    doc.text(`Quantity: ${state.quantity}`, 48, y);
    y += 16;

    doc.setFontSize(12);
    doc.setTextColor(27, 67, 50);
    doc.text('Total', 48, y);
    doc.text(formatINR(price.total), pageWidth - 48, y, { align: 'right' });
  }

  // Footer
  doc.setFontSize(8.5);
  doc.setTextColor(120, 120, 120);
  doc.text(
    `Reference this document via _configurationId (${configurationId}) once attached to a Shopify order.`,
    48,
    doc.internal.pageSize.getHeight() - 32
  );

  doc.save(`${product.id}-${configurationId.slice(0, 8)}-summary.pdf`);
}

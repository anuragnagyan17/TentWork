import { jsPDF } from 'jspdf';
import type { ConfiguratorState, PriceBreakdown, ProductDefinition } from '../../types';
import { formatINR } from './serialization';

export function downloadPdfSummary(
  product: ProductDefinition,
  state: ConfiguratorState,
  price: PriceBreakdown | null
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = 56;

  doc.setFontSize(18);
  doc.setTextColor(27, 67, 50); // #1B4332
  doc.text(`${product.brandName} — Configuration Summary`, 48, y);
  y += 24;

  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.text(`Product: ${product.name}`, 48, y);
  y += 18;
  doc.text(`Generated: ${new Date().toLocaleString()}`, 48, y);
  y += 28;

  doc.setFontSize(13);
  doc.setTextColor(20, 20, 20);
  doc.text('Selected Options', 48, y);
  y += 18;

  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  const variant = product.variants.find((v) => v.id === state.variantId);
  doc.text(`• Size / Variant: ${variant?.label ?? state.variantId}`, 56, y);
  y += 16;

  for (const section of product.sections) {
    if (section.controlType === 'variant-select') continue;
    const choiceId = state.selections[section.id];
    const choice = section.choices?.find((c) => c.id === choiceId);
    doc.text(`• ${section.title}: ${choice?.label ?? choiceId ?? 'Default'}`, 56, y);
    y += 16;
  }

  doc.text(`• Custom Print Elements: ${state.decals.length}`, 56, y);
  y += 16;
  doc.text(`• Quantity: ${state.quantity}`, 56, y);
  y += 28;

  if (price) {
    doc.setFontSize(13);
    doc.setTextColor(20, 20, 20);
    doc.text('Price Breakdown', 48, y);
    y += 18;

    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    doc.text(`Base Price: ${formatINR(price.basePrice)}`, 56, y);
    y += 16;

    for (const upg of price.upgrades) {
      doc.text(`${upg.label}: +${formatINR(upg.amount)}`, 56, y);
      y += 16;
    }

    y += 8;
    doc.setFontSize(13);
    doc.setTextColor(27, 67, 50);
    doc.text(`Total (${price.quantity}x): ${formatINR(price.grandTotal)}`, 48, y);
  }

  doc.save(`${product.id}-summary.pdf`);
}

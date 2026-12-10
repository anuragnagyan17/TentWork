import { useRef, useState } from 'react';
import { Type, Upload, X } from 'lucide-react';
import type { ConfigurableSection, DecorationLayer, OptionChoice } from '../../domain';
import { formatINR } from '../../services/pdf/generateConfigPdf';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/png', 'image/svg+xml'];
const FONTS = ['Inter', 'Georgia', 'Courier New', 'Impact'];

interface LeftRailProps {
  sections: ConfigurableSection[];
  activeSectionId: string;
  onSelectSection: (id: string) => void;
  options: OptionChoice[];
  selectedOptionId: string;
  onSelectOption: (id: string) => void;
  decorations: DecorationLayer[];
  onAddDecoration: (layer: DecorationLayer) => void;
  onRemoveDecoration: (id: string) => void;
}

export function LeftRail({
  sections,
  activeSectionId,
  onSelectSection,
  options,
  selectedOptionId,
  onSelectOption,
  decorations,
  onAddDecoration,
  onRemoveDecoration,
}: LeftRailProps) {
  const activeSection = sections.find((s) => s.id === activeSectionId);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [fontFamily, setFontFamily] = useState(FONTS[0]);
  const [fontSizePx, setFontSizePx] = useState(28);
  const [textColor, setTextColor] = useState('#FFFFFF');

  const handleFiles = (files: FileList | null) => {
    setUploadError(null);
    const file = files?.[0];
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setUploadError('Only PNG or SVG files are supported.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError('File size must be 10MB or less.');
      return;
    }

    // NOTE: Using an object URL for v1 local preview. A production build
    // should upload to Shopify Files / S3 and store the persisted public URL.
    const imageUrl = URL.createObjectURL(file);
    onAddDecoration({
      id: `logo-${Date.now()}`,
      kind: 'logo',
      zIndex: decorations.length + 1,
      fileName: file.name,
      imageUrl,
      transform: { x: 0.5, y: 0.5, scaleX: 0.28, scaleY: 0.28, rotationDeg: 0 },
    });
  };

  const handleAddText = () => {
    const content = textInput.trim();
    if (!content) return;
    onAddDecoration({
      id: `text-${Date.now()}`,
      kind: 'text',
      zIndex: decorations.length + 1,
      text: content,
      fontFamily,
      fontSizePx,
      color: textColor,
      transform: { x: 0.5, y: 0.65, scaleX: 0.36, scaleY: 0.14, rotationDeg: 0 },
    });
    setTextInput('');
  };

  return (
    <aside className="tw-left-rail">
      <nav className="tw-section-nav" aria-label="Configuration sections">
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            className={`tw-section-nav-item ${section.id === activeSectionId ? 'is-active' : ''}`}
            onClick={() => onSelectSection(section.id)}
          >
            {section.label}
          </button>
        ))}
      </nav>

      <div className="tw-controls">
        {activeSection?.kind === 'color' && (
          <div className="tw-swatch-grid">
            {options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`tw-swatch-btn ${opt.id === selectedOptionId ? 'is-selected' : ''}`}
                onClick={() => onSelectOption(opt.id)}
              >
                <span className="tw-swatch-circle" style={{ backgroundColor: opt.value }} />
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        )}

        {(activeSection?.kind === 'material' || activeSection?.kind === 'size') && (
          <div className="tw-variant-list">
            {options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`tw-variant-btn ${opt.id === selectedOptionId ? 'is-selected' : ''}`}
                onClick={() => onSelectOption(opt.id)}
              >
                {opt.label}
                {opt.priceDelta ? ` (+${formatINR(opt.priceDelta)})` : ''}
              </button>
            ))}
          </div>
        )}

        {(activeSection?.id === 'canopy-outer' || activeSection?.kind === 'decoration') && (
          <div className="tw-decal-controls">
            <div className="tw-divider" />
            <h4 className="tw-subhead">LOGO &amp; TEXT</h4>

            <div
              className="tw-dropzone"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFiles(e.dataTransfer.files);
              }}
            >
              <Upload size={18} />
              <span>Upload PNG or SVG (max 10MB)</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.svg,image/png,image/svg+xml"
                hidden
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>

            {uploadError && <p className="tw-error-text">{uploadError}</p>}

            {decorations.length > 0 && (
              <div className="tw-decal-chips">
                {decorations.map((layer) => (
                  <div key={layer.id} className="tw-file-chip">
                    <span className="tw-chip-name">
                      {layer.kind === 'logo' ? layer.fileName ?? 'Logo' : `"${layer.text}"`}
                    </span>
                    <button
                      type="button"
                      className="tw-chip-remove"
                      aria-label="Remove layer"
                      onClick={() => onRemoveDecoration(layer.id)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="tw-text-builder">
              <div className="tw-text-row">
                <input
                  className="tw-input"
                  placeholder="Add text..."
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                />
                <button
                  type="button"
                  className="tw-btn-secondary"
                  onClick={handleAddText}
                  disabled={!textInput.trim()}
                >
                  <Type size={14} /> Add
                </button>
              </div>
              <div className="tw-text-options">
                <select
                  className="tw-select"
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  aria-label="Font family"
                >
                  {FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  className="tw-input tw-input-sm"
                  min={12}
                  max={72}
                  value={fontSizePx}
                  onChange={(e) => setFontSizePx(Number(e.target.value) || 24)}
                  aria-label="Font size"
                />
                <input
                  type="color"
                  className="tw-color-picker"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  aria-label="Text color"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

import { useRef, useState } from 'react';
import { Type, Upload, X } from 'lucide-react';
import type { ConfigurableSection, DecalElement, PricingService } from '../../types';
import { useConfiguratorStore } from '../store/useConfiguratorStore';
import { formatINR } from '../utils/serialization';

interface ControlRendererProps {
  section: ConfigurableSection;
  pricingService: PricingService;
}

export function ControlRenderer({ section, pricingService }: ControlRendererProps) {
  const state = useConfiguratorStore((s) => s.state);
  const setSelection = useConfiguratorStore((s) => s.setSelection);
  const setVariant = useConfiguratorStore((s) => s.setVariant);
  const addDecal = useConfiguratorStore((s) => s.addDecal);
  const removeDecal = useConfiguratorStore((s) => s.removeDecal);
  const setViewMode = useConfiguratorStore((s) => s.setViewMode);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [textFont, setTextFont] = useState(section.decalConfig?.availableFonts[0] ?? 'Inter');
  const [textSize, setTextSize] = useState(28);
  const [textColor, setTextColor] = useState('#FFFFFF');

  const selectedChoiceId =
    section.controlType === 'variant-select'
      ? state.variantId
      : state.selections[section.id];

  const handleFileChange = (files: FileList | null) => {
    setUploadError(null);
    const file = files?.[0];
    if (!file || !section.decalConfig) return;

    if (!section.decalConfig.acceptedMimeTypes.includes(file.type)) {
      setUploadError('Please upload a PNG or SVG file.');
      return;
    }
    if (file.size > section.decalConfig.maxFileSizeBytes) {
      setUploadError('File exceeds 10MB limit.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const decal: DecalElement = {
      id: `decal-${Date.now()}`,
      kind: 'image',
      image: {
        id: `asset-${Date.now()}`,
        fileName: file.name,
        mimeType: file.type as 'image/png' | 'image/svg+xml',
        fileSizeBytes: file.size,
        previewUrl,
      },
      transform: { x: 0.5, y: 0.5, width: 0.28, height: 0.28, rotation: 0 },
    };
    addDecal(decal, pricingService);
    setViewMode('2d');
  };

  const handleAddText = () => {
    const trimmed = textInput.trim();
    if (!trimmed) return;
    const decal: DecalElement = {
      id: `decal-${Date.now()}`,
      kind: 'text',
      text: {
        content: trimmed,
        fontFamily: textFont,
        fontSize: textSize,
        color: textColor,
      },
      transform: { x: 0.5, y: 0.65, width: 0.36, height: 0.14, rotation: 0 },
    };
    addDecal(decal, pricingService);
    setTextInput('');
    setViewMode('2d');
  };

  return (
    <div className="tw-controls">
      {section.controlType === 'color-swatch' && section.choices && (
        <div className="tw-swatch-grid">
          {section.choices.map((choice) => {
            const isSelected = choice.id === selectedChoiceId;
            return (
              <button
                key={choice.id}
                type="button"
                className={`tw-swatch-btn ${isSelected ? 'is-selected' : ''}`}
                onClick={() => setSelection(section.id, choice.id, pricingService)}
                title={choice.label}
              >
                <span
                  className="tw-swatch-circle"
                  style={{ backgroundColor: choice.value }}
                />
                <span className="tw-swatch-label">
                  {choice.label}
                  {choice.priceDelta ? ` (+${formatINR(choice.priceDelta)})` : ''}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {section.controlType === 'variant-select' && section.choices && (
        <div className="tw-variant-list">
          {section.choices.map((choice) => {
            const isSelected = choice.id === selectedChoiceId;
            return (
              <button
                key={choice.id}
                type="button"
                className={`tw-variant-btn ${isSelected ? 'is-selected' : ''}`}
                onClick={() => setVariant(choice.id, pricingService)}
              >
                <span>{choice.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {section.decalConfig && (
        <div className="tw-decal-controls">
          <div className="tw-divider" />
          <h4 className="tw-subhead">Logo & Custom Text</h4>

          <div
            className="tw-dropzone"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileChange(e.dataTransfer.files);
            }}
          >
            <Upload size={18} />
            <span>Upload PNG or SVG (max 10MB)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.svg,image/png,image/svg+xml"
              hidden
              onChange={(e) => handleFileChange(e.target.files)}
            />
          </div>

          {uploadError && <p className="tw-error-text">{uploadError}</p>}

          {state.decals.length > 0 && (
            <div className="tw-decal-chips">
              {state.decals.map((decal) => (
                <div key={decal.id} className="tw-file-chip">
                  <span className="tw-chip-name">
                    {decal.kind === 'image' ? decal.image?.fileName : `"${decal.text?.content}"`}
                  </span>
                  <button
                    type="button"
                    className="tw-chip-remove"
                    aria-label="Remove element"
                    onClick={() => removeDecal(decal.id, pricingService)}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {section.decalConfig.allowText && (
            <div className="tw-text-builder">
              <div className="tw-text-row">
                <input
                  type="text"
                  className="tw-input"
                  placeholder="Add custom text..."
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
                  value={textFont}
                  onChange={(e) => setTextFont(e.target.value)}
                  aria-label="Font family"
                >
                  {section.decalConfig.availableFonts.map((f) => (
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
                  value={textSize}
                  onChange={(e) => setTextSize(Number(e.target.value) || 24)}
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
          )}
        </div>
      )}
    </div>
  );
}

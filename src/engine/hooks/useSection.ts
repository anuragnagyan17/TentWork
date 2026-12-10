import { useMemo } from 'react';
import type { ConfigurableSection, OptionChoice, ProductDefinition } from '../../domain';
import { useConfiguratorStore } from '../../store/configuratorStore';

export function useSection(product: ProductDefinition, sectionId: string) {
  const state = useConfiguratorStore((s) => s.state);
  const setSelection = useConfiguratorStore((s) => s.setSelection);
  const setSizeVariant = useConfiguratorStore((s) => s.setSizeVariant);

  const section: ConfigurableSection | undefined = useMemo(
    () => product.sections.find((s) => s.id === sectionId) ?? product.sections[0],
    [product, sectionId]
  );

  const options: OptionChoice[] = useMemo(() => {
    if (!section) return [];
    if (section.kind === 'color') return product.colorPalette;
    if (section.kind === 'size') {
      return product.sizeVariants.map((v) => ({
        id: v.id,
        label: v.label,
        value: v.id,
      }));
    }
    return product.materialOptions[section.optionsRef] ?? [];
  }, [product, section]);

  const selectedOptionId =
    section?.kind === 'size' ? state.sizeId : (state.selections[section?.id ?? ''] as string);

  const selectOption = (optionId: string) => {
    if (!section) return;
    if (section.kind === 'size') {
      setSizeVariant(optionId);
    } else {
      setSelection(section.id, optionId);
    }
  };

  return { section, options, selectedOptionId, selectOption };
}

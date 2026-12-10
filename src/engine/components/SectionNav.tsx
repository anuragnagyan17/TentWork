import type { ConfigurableSection } from '../../types';
import { useConfiguratorStore } from '../store/useConfiguratorStore';

interface SectionNavProps {
  sections: ConfigurableSection[];
}

export function SectionNav({ sections }: SectionNavProps) {
  const activeSectionId = useConfiguratorStore((s) => s.activeSectionId);
  const setActiveSectionId = useConfiguratorStore((s) => s.setActiveSectionId);

  return (
    <nav className="tw-section-nav" aria-label="Configuration sections">
      {sections.map((section) => {
        const isActive = section.id === activeSectionId;
        return (
          <button
            key={section.id}
            type="button"
            className={`tw-section-nav-item ${isActive ? 'is-active' : ''}`}
            onClick={() => setActiveSectionId(section.id)}
          >
            <span>{section.title}</span>
          </button>
        );
      })}
    </nav>
  );
}

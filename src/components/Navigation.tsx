import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';

import { personalLinks, researchLinks } from '@/data/navigation';

interface NavigationProps {
  activeTab: 'research' | 'personal';
  setActiveTab: (tab: 'research' | 'personal') => void;
  hasSelectedTab: boolean;
  activeSection?: string;
  onSectionClick: (section: string) => void;
}

const Navigation = ({ activeTab, setActiveTab, hasSelectedTab, activeSection, onSectionClick }: NavigationProps) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const currentLinks = activeTab === 'research' ? researchLinks : personalLinks;

  return (
    <nav className={`nav-sticky ${isScrolled ? 'py-3' : 'py-4'}`}>
      <div className="max-w-6xl mx-auto px-3 sm:px-6 flex flex-col lg:flex-row items-center justify-between gap-2">
        {/* Left: Tab Switcher (always visible, fixed position) */}
        <div className="flex items-center gap-2 p-1 bg-secondary/50 rounded-full backdrop-blur-sm">
          <button
            aria-pressed={hasSelectedTab && activeTab === 'research'}
            onClick={() => setActiveTab('research')}
            className={`tab-btn ${hasSelectedTab && activeTab === 'research' ? 'active' : ''}`}
          >
            Research
          </button>
          <button
            aria-pressed={hasSelectedTab && activeTab === 'personal'}
            onClick={() => setActiveTab('personal')}
            className={`tab-btn ${hasSelectedTab && activeTab === 'personal' ? 'active' : ''}`}
          >
            Personal
          </button>
        </div>

        {/* Right: Section Links (only visible after tab selection) */}
        {hasSelectedTab && (
          <div className="flex items-center gap-1 max-w-full overflow-x-auto shrink-0">
            {currentLinks.map((link) => (
              <button
                key={link.id}
                aria-current={activeSection === link.id ? 'location' : undefined}
                onClick={() => onSectionClick(link.id)}
                className={`nav-link ${activeSection === link.id ? 'active' : ''}`}
              >
                {link.label}
              </button>
            ))}

            {/* CV Download - visible after tab selection */}
            <a
              aria-label="View CV"
              href="/assets/Hashan_Peiris_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-4 flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-full text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              <Download size={14} />
              <span className="hidden sm:inline">CV</span>
            </a>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;

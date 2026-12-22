import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AnimatedBackground from '@/components/AnimatedBackground';
import Navigation from '@/components/Navigation';
import { personalLinks, researchLinks } from '@/data/navigation';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/sections/AboutSection';
import ExperienceSection from '@/components/sections/ExperienceSection';
import PublicationsSection from '@/components/sections/PublicationsSection';
import ProjectsSection from '@/components/sections/ProjectsSection';
import ContactSection from '@/components/sections/ContactSection';
import PhotosSection from '@/components/sections/PhotosSection';
import BlogsSection from '@/components/sections/BlogsSection';

const Index = () => {
  const { hash, key } = useLocation();
  const navigate = useNavigate();
  const activeSection = hash.slice(1);
  const personal = personalLinks.some(({ id }) => id === activeSection);
  const activeTab = personal ? 'personal' : 'research';
  const hasSelectedTab = personal || researchLinks.some(({ id }) => id === activeSection);

  useEffect(() => {
    if (hasSelectedTab) {
      document.getElementById(activeSection)?.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [activeSection, hasSelectedTab, key]);

  const handleSectionClick = (id: string) => navigate('/#' + id);
  const handleTabSelect = (tab: 'research' | 'personal') =>
    handleSectionClick(tab === 'research' ? 'about' : 'photos');

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-clip">
      {/* Animated Materials Science Background */}
      <AnimatedBackground />

      {/* Navigation */}
      <Navigation 
        activeTab={activeTab} 
        setActiveTab={handleTabSelect}
        hasSelectedTab={hasSelectedTab}
        activeSection={activeSection}
        onSectionClick={handleSectionClick}
      />

      {/* Hero Section */}
      <HeroSection hasSelectedTab={hasSelectedTab} />

      {/* Content Sections */}
      <main hidden={!hasSelectedTab} className="relative z-10">
        {activeTab === 'research' ? (
          <>
            <AboutSection />
            <ExperienceSection />
            <PublicationsSection />
            <ProjectsSection />
            <ContactSection />
          </>
        ) : (
          <>
            <PhotosSection />
            <BlogsSection />
          </>
        )}
      </main>

      {/* Footer */}
      <footer hidden={!hasSelectedTab} className="relative z-10 py-8 border-t border-border/30">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Hashan C. Peiris. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;

import { useState } from 'react';
import { ArrowRight, FolderOpen } from 'lucide-react';

const projects = [
  {
    title: 'NMC-811 Cathode Interface Modeling',
    description: 'Modeled chemical activity on Ni/Co-rich interfaces of NMC-811 cathodes using DFT and AIMD simulations. Research published in Cell Reports Physical Science.',
    category: 'Battery Research',
    tags: ['DFT', 'AIMD', 'Battery', 'Cathode'],
  },
  {
    title: 'Li/Ca Salt Solvation Dynamics',
    description: 'Studied solvation shell dynamics of Li/Ca salts in electrolytes and cathode interfaces using DFT/AIMD models, with ongoing ML-accelerated studies.',
    category: 'Battery Research',
    tags: ['DFT', 'AIMD', 'ML', 'Electrolyte'],
  },
  {
    title: 'Sn-based Solder Alloy Stability',
    description: 'Investigated thermo-mechanical stability of Sn-based soldering alloys using DFT/ML approaches, contributing to IEEC and SRC conferences.',
    category: 'Materials Modeling',
    tags: ['DFT', 'ML', 'Solder', 'Thermomechanical'],
  },
  {
    title: 'PFAS Degradation Mechanisms',
    description: 'Collaborative research on PFAS degradation mechanisms using computational approaches.',
    category: 'Environmental',
    tags: ['DFT', 'Environmental', 'Degradation'],
  },
  {
    title: 'HPC Cluster Optimization',
    description: 'Provisioned and optimized high-performance compute nodes, integrating them into the Spiedie compute cluster at Binghamton University.',
    category: 'Infrastructure',
    tags: ['HPC', 'Linux', 'Optimization'],
  },
  {
    title: 'Pipeline Steel Degradation Model',
    description: 'Developed a predictive model for API 5L Grade B steel degradation in wet sour environments using SEM/EDS analysis.',
    category: 'Failure Analysis',
    tags: ['Corrosion', 'Steel', 'SEM', 'Prediction'],
  },
  {
    title: 'One More Calculation',
    description: 'Use one simulated DFT calculation to pick the lowest-energy structure. See why two models with the same average error rank the synthetic data differently.',
    category: 'Interactive Demos',
    tags: ['Scientific ML', 'DFT', 'Model Validation'],
    href: '/demos/one-more-calculation/',
  },
  {
    title: 'Crystal Keys',
    description: 'Change one mass in a chain of eight linked by springs. Watch each vibration mode and compare the notes by ear to find the pitch that shifts the most.',
    category: 'Interactive Demos',
    tags: ['Lattice Dynamics', 'Normal Modes', 'Audio'],
    href: '/demos/crystal-keys/',
  },
];

const categories = ['All', ...Array.from(new Set(projects.map(p => p.category)))];

const ProjectsSection = () => {
  const [activeFilter, setActiveFilter] = useState('All');

  const filteredProjects = activeFilter === 'All' 
    ? projects 
    : projects.filter(p => p.category === activeFilter);

  return (
    <section id="projects" className="section-container">
      <div className="animate-fade-up">
        <h2 className="section-title flex items-center gap-3">
          <FolderOpen className="text-primary" size={32} />
          Projects
        </h2>
        <p className="section-subtitle">
          Research and development projects across academia and industry
        </p>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2 mb-8 animate-fade-up stagger-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveFilter(cat)}
            className={`px-4 py-1.5 text-sm rounded-full transition-all ${
              activeFilter === cat 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project, index) => (
          <div 
            key={index}
            className="glass-card animate-fade-up group"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <span className="text-xs text-primary font-medium mb-3 block">
              {project.category}
            </span>
            
            <h3 className="text-lg font-semibold text-foreground mb-3 group-hover:text-primary transition-colors">
              {project.title}
            </h3>
            
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              {project.description}
            </p>
            
            <div className="flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <span key={tag} className="pub-tag">{tag}</span>
              ))}
            </div>

            {project.href && (
              <a
                href={project.href}
                aria-label={`Open demo: ${project.title}`}
                className="mt-4 inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Open demo <ArrowRight size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default ProjectsSection;

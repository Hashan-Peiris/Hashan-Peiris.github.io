import { Briefcase, MapPin } from 'lucide-react';
import { experiences } from '@/data/experience';

const ExperienceSection = () => {
  return (
    <section id="experience" className="section-container">
      <div className="animate-fade-up">
        <h2 className="section-title flex items-center gap-3">
          <Briefcase className="text-primary" size={32} />
          Experience
        </h2>
        <p className="section-subtitle">
          Professional and research experience across academia and industry
        </p>
      </div>

      <div className="space-y-0 mt-8">
        {experiences.map((exp, index) => (
          <div 
            key={exp.id}
            className="timeline-item animate-fade-up"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="glass-card ml-0 sm:ml-4 p-4 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-foreground">{exp.title}</h3>
                  <p className="text-primary font-medium">{exp.organization}</p>
                  {exp.group && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      <a className="underline underline-offset-4 hover:text-primary" href={exp.group.url}>
                        {exp.group.name}
                      </a>
                      {' · '}{exp.group.institute}
                    </p>
                  )}
                </div>
                <div className="sm:text-right">
                  <p className="text-sm text-muted-foreground">{exp.period}</p>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 sm:justify-end">
                    <MapPin size={12} />
                    {exp.location}
                  </p>
                </div>
              </div>
              
              <ul className="space-y-2">
                {exp.highlights.slice(0, 3).map((resp, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                    <span className="text-primary mt-1.5">•</span>
                    {resp}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ExperienceSection;

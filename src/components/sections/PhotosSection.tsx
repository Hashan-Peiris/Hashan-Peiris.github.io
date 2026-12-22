import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Camera } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

// Placeholder photos - these would be replaced with actual uploaded photos
const photos = [
  {
    id: 1,
    src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=600&fit=crop',
    caption: 'Conference presentation',
  },
  {
    id: 2,
    src: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&h=600&fit=crop',
    caption: 'Lab work',
  },
  {
    id: 3,
    src: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&h=600&fit=crop',
    caption: 'Research equipment',
  },
  {
    id: 4,
    src: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=600&fit=crop',
    caption: 'Computational visualization',
  },
  {
    id: 5,
    src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=600&fit=crop',
    caption: 'Technology',
  },
  {
    id: 6,
    src: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&h=600&fit=crop',
    caption: 'Science visualization',
  },
];

const PhotosSection = () => {
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const selectedPhoto = currentIndex === null ? null : photos[currentIndex];
  const opener = useRef<HTMLButtonElement | null>(null);
  const move = (step: number) => {
    setCurrentIndex(index => index === null ? null : (index + step + photos.length) % photos.length);
  };

  return (
    <section id="photos" className="section-container">
      <div className="animate-fade-up">
        <h2 className="section-title flex items-center gap-3">
          <Camera className="text-primary" size={32} />
          Photos
        </h2>
        <p className="section-subtitle">
          Sample gallery of science and technology images
        </p>
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 animate-fade-up stagger-1">
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            className="photo-grid-item group"
            aria-label={`View ${photo.caption}`}
            onClick={event => {
              opener.current = event.currentTarget;
              setCurrentIndex(index);
            }}
          >
            <img src={photo.src} alt="" loading="lazy" />
            <span className="absolute bottom-0 left-0 right-0 p-4 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity z-10 text-white text-sm font-medium">
              {photo.caption}
            </span>
          </button>
        ))}
      </div>

      <Dialog open={!!selectedPhoto} onOpenChange={open => { if (!open) setCurrentIndex(null); }}>
        <DialogContent
          className="max-w-[95vw] max-h-[95dvh] overflow-y-auto p-0 border-none shadow-none"
          aria-describedby={undefined}
          onCloseAutoFocus={event => {
            event.preventDefault();
            opener.current?.focus();
          }}
          onKeyDown={event => {
            if (event.key === 'ArrowLeft') move(-1);
            if (event.key === 'ArrowRight') move(1);
          }}
        >
          <div className="lightbox-overlay">
            <button
              aria-label="Previous photo"
              onClick={() => move(-1)}
              className="absolute z-10 left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-background/80"
            >
              <ChevronLeft size={28} />
            </button>
            <button
              aria-label="Next photo"
              onClick={() => move(1)}
              className="absolute z-10 right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-background/80"
            >
              <ChevronRight size={28} />
            </button>
            {selectedPhoto && (
              <div className="relative flex flex-col items-center py-6">
                <img
                  src={selectedPhoto.src.replace('w=600&h=600', 'w=1200&h=1200')}
                  alt={selectedPhoto.caption}
                  className="lightbox-image"
                />
                <DialogTitle aria-live="polite" className="p-4 text-center">
                  {selectedPhoto.caption}
                </DialogTitle>
                {/* Dot indicators - below caption */}
                <div className="flex gap-2 mt-4">
                  {photos.map((_, index) => (
                    <button
                      key={index}
                      aria-label={`Photo ${index + 1}`}
                      aria-current={index === currentIndex}
                      onClick={() => setCurrentIndex(index)}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        index === currentIndex ? 'bg-primary' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default PhotosSection;

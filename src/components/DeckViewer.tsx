'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Download, Maximize2 } from 'lucide-react';

interface DeckViewerProps {
  slides: string[]; // Array of signed URLs
  companyName: string;
  pdfUrl?: string; // Optional PDF download URL
}

export function DeckViewer({ slides, companyName, pdfUrl }: DeckViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => Math.min(slides.length - 1, prev + 1));
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [slides.length, isFullscreen]);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(slides.length - 1, prev + 1));
  }, [slides.length]);

  if (slides.length === 0) {
    return (
      <div className="deck-empty">
        <p>No deck slides available</p>
      </div>
    );
  }

  const viewer = (
    <div className={`deck-viewer ${isFullscreen ? 'deck-fullscreen' : ''}`}>
      {/* Header */}
      <div className="deck-header">
        <div className="deck-title">
          <span className="deck-label">Pitch Deck</span>
          <span className="deck-count">{slides.length} slides</span>
        </div>
        <div className="deck-actions">
          {pdfUrl && (
            <a
              href={pdfUrl}
              download
              className="deck-btn"
              title="Download PDF"
            >
              <Download size={16} />
            </a>
          )}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="deck-btn"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            <Maximize2 size={16} />
          </button>
        </div>
      </div>

      {/* Main slide area */}
      <div className="deck-main">
        <button
          onClick={goToPrevious}
          disabled={currentIndex === 0}
          className="deck-nav deck-nav-left"
          aria-label="Previous slide"
        >
          <ChevronLeft size={24} />
        </button>

        <div className="deck-slide">
          <img
            src={slides[currentIndex]}
            alt={`${companyName} - Slide ${currentIndex + 1}`}
            loading="lazy"
          />
        </div>

        <button
          onClick={goToNext}
          disabled={currentIndex === slides.length - 1}
          className="deck-nav deck-nav-right"
          aria-label="Next slide"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* Footer with thumbnails */}
      <div className="deck-footer">
        <div className="deck-progress">
          <span>{currentIndex + 1}</span>
          <span className="deck-sep">/</span>
          <span>{slides.length}</span>
        </div>
        <div className="deck-thumbnails">
          {slides.map((url, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`deck-thumb ${index === currentIndex ? 'active' : ''}`}
              aria-label={`Go to slide ${index + 1}`}
            >
              <img
                src={url}
                alt={`Thumbnail ${index + 1}`}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen overlay click to close */}
      {isFullscreen && (
        <button
          className="deck-fullscreen-close"
          onClick={() => setIsFullscreen(false)}
          aria-label="Exit fullscreen"
        />
      )}

      <style jsx>{`
        .deck-viewer {
          background: #111;
          border-radius: 12px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .deck-fullscreen {
          position: fixed;
          inset: 0;
          z-index: 1000;
          border-radius: 0;
        }

        .deck-fullscreen-close {
          position: absolute;
          inset: 0;
          background: transparent;
          border: none;
          cursor: pointer;
          z-index: -1;
        }

        .deck-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          border-bottom: 1px solid var(--border);
        }

        .deck-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .deck-label {
          font-size: 14px;
          font-weight: 600;
          color: var(--foreground);
        }

        .deck-count {
          font-size: 12px;
          color: var(--muted);
        }

        .deck-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .deck-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 6px;
          background: transparent;
          color: var(--muted);
          cursor: pointer;
          text-decoration: none;
          transition: all 0.15s;
        }

        .deck-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--foreground);
        }

        .deck-main {
          position: relative;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 400px;
          background: #0a0a0a;
        }

        .deck-fullscreen .deck-main {
          min-height: 0;
        }

        .deck-slide {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          padding: 20px 60px;
        }

        .deck-slide img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          border-radius: 4px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
        }

        .deck-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border: none;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          color: white;
          cursor: pointer;
          transition: all 0.15s;
          z-index: 10;
        }

        .deck-nav:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.2);
        }

        .deck-nav:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .deck-nav-left {
          left: 12px;
        }

        .deck-nav-right {
          right: 12px;
        }

        .deck-footer {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 12px 16px;
          border-top: 1px solid var(--border);
          background: #111;
        }

        .deck-progress {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          font-weight: 600;
          color: var(--muted);
          min-width: 50px;
        }

        .deck-sep {
          opacity: 0.5;
        }

        .deck-thumbnails {
          flex: 1;
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding: 4px 0;
        }

        .deck-thumbnails::-webkit-scrollbar {
          height: 4px;
        }

        .deck-thumbnails::-webkit-scrollbar-track {
          background: transparent;
        }

        .deck-thumbnails::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 2px;
        }

        .deck-thumb {
          flex-shrink: 0;
          width: 56px;
          height: 42px;
          border: 2px solid transparent;
          border-radius: 4px;
          overflow: hidden;
          cursor: pointer;
          opacity: 0.5;
          transition: all 0.15s;
          padding: 0;
          background: none;
        }

        .deck-thumb:hover {
          opacity: 0.8;
        }

        .deck-thumb.active {
          border-color: var(--accent);
          opacity: 1;
        }

        .deck-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .deck-empty {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 300px;
          background: #111;
          border-radius: 12px;
          color: var(--muted);
        }
      `}</style>
    </div>
  );

  return viewer;
}

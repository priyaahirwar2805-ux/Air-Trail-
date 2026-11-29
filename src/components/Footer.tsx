import React from 'react';
import { ViewId } from '../types/breathewise';

interface FooterProps {
  onNavigate: (view: ViewId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full bg-surface-container-low mt-space-xl py-space-xl">
      <div className="w-full max-w-[1280px] mx-auto px-gutter flex flex-col md:flex-row items-center justify-between gap-space-md">
        <div className="flex flex-col gap-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-space-xs">
            <button
              type="button"
              onClick={() => onNavigate('airview')}
              className="font-label-md text-label-md text-primary font-bold hover:text-secondary transition-colors cursor-pointer"
            >
              BreatheWise MP
            </button>
            <span className="w-1.5 h-1.5 rounded-full bg-secondary inline-block" />
            <span className="font-label-sm text-label-sm text-on-surface-variant">Bhopal Clean Air Pilot v1.0</span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Empowering families, societies, and ward committees with real-time breathable data intelligence.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-space-md font-label-md text-label-md text-on-surface-variant">
          <button
            type="button"
            onClick={() => onNavigate('impactproof')}
            className="flex items-center gap-1 hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[16px] text-secondary">verified_user</span>
            <span>CPCB / MPPCB Open Data Standard</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="flex items-center gap-1 hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[16px] text-secondary">lock</span>
            <span>Privacy &amp; Consent First</span>
          </button>
          <span className="text-outline-variant">•</span>
          <span>© 2024 BreatheWise Foundation</span>
        </div>
      </div>
    </footer>
  );
};

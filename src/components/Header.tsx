import React, { useState } from 'react';
import { IMAGES } from '../data/mockBhopalData';
import { Language, NotificationItem, ViewId } from '../types/breathewise';
import { SafeImage } from './SafeImage';

interface HeaderProps {
  currentView: ViewId;
  onNavigate: (view: ViewId) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
}

const PRIMARY_NAV: { id: ViewId; label: string; hiLabel: string }[] = [
  { id: 'airview', label: 'AirView Dashboard', hiLabel: 'एयरव्यू डैशबोर्ड' },
  { id: 'breatheplan', label: 'BreathePlan AI', hiLabel: 'ब्रीदप्लान AI' },
  { id: 'report', label: 'Report Issue', hiLabel: 'समस्या दर्ज करें' },
  { id: 'community', label: 'Community Action', hiLabel: 'सामुदायिक कार्रवाई' },
  { id: 'impactproof', label: 'ImpactProof', hiLabel: 'इम्पैक्टप्रूफ' },
  { id: 'recognition', label: 'Recognition', hiLabel: 'सम्मान' },
];

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  language,
  onLanguageChange,
  notifications,
  onMarkAllRead,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showAdvisory, setShowAdvisory] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleNavClick = (view: ViewId) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    setShowProfileMenu(false);
    setShowNotifications(false);
    setShowAdvisory(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(27,67,50,0.05)]">
      <div className="h-20 w-full max-w-[1360px] mx-auto px-gutter flex items-center justify-between gap-space-sm">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNavClick('airview')}
          aria-label="BreatheWise Home — Return to AirView Dashboard"
          title="Return to AirView Dashboard"
          className="flex items-center gap-space-sm sm:gap-space-md text-left shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-lg"
        >
          <SafeImage
            src={IMAGES.brandLogo}
            alt="BreatheWise Brand Logo"
            className="h-8 w-auto object-contain"
            fallbackIcon="eco"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-space-xs">
              <span className="font-headline-sm text-headline-sm text-primary tracking-tight">BreatheWise</span>
              <span className="font-label-sm text-label-sm text-on-secondary-container bg-secondary-container/50 px-space-xs py-0.5 rounded-full uppercase">
                Bhopal Pilot
              </span>
            </div>
            <span className="inline-block font-label-sm text-label-sm text-on-surface-variant leading-tight">
              {language === 'hi' ? 'बेहतर सांस लें। समझदारी से जिएं।' : 'Breathe Better. Live Smarter.'}
            </span>
          </div>
        </button>

        {/* Station Pill */}
        <button
          type="button"
          onClick={() => handleNavClick('airview')}
          className="hidden 2xl:flex items-center gap-space-sm bg-surface-container-lowest px-space-md py-space-xs rounded-full shadow-[0_2px_6px_rgba(27,67,50,0.04)] hover:bg-surface-container-low transition-colors shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-secondary text-[18px]">location_on</span>
          <div className="flex flex-col text-left">
            <span className="font-label-md text-label-md text-primary font-semibold">
              Arera Colony / TT Nagar, Bhopal
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary inline-block animate-pulse" />
              MPPCB Station • 1.4 km away • 18 min ago
            </span>
          </div>
        </button>

        {/* Primary Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1 bg-surface-container-low p-1.5 rounded-full overflow-x-auto"
        >
          {PRIMARY_NAV.map((item) => {
            const isActive =
              currentView === item.id ||
              (item.id === 'community' && currentView === 'action-details');
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.id === 'airview' ? 'Home — AirView Dashboard' : item.label}
                onClick={() => handleNavClick(item.id)}
                className={`px-3 py-2 rounded-full font-label-md text-label-md whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-primary-container text-on-primary font-semibold shadow-[0_2px_8px_rgba(27,67,50,0.12)]'
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                {language === 'hi' ? item.hiLabel : item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-space-sm shrink-0 relative">
          {/* Advisory Trigger */}
          <div className="relative">
            <button
              type="button"
              aria-label="AQI Caution Trigger"
              onClick={() => {
                setShowAdvisory((v) => !v);
                setShowNotifications(false);
                setShowProfileMenu(false);
              }}
              className="hidden sm:flex items-center gap-1 bg-surface-container-low px-2.5 py-1.5 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-tertiary-container">
                notifications_active
              </span>
              <span className="hidden xl:inline font-label-sm text-label-sm text-on-tertiary-container font-semibold">
                {language === 'hi' ? 'सलाह सक्रिय' : 'Advisory Active'}
              </span>
            </button>

            {showAdvisory && (
              <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/30 p-space-md z-50 animate-fadeIn">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-tertiary-container font-bold">
                    Bhopal Basin Caution • AQI 168
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAdvisory(false)}
                    className="text-on-surface-variant hover:text-primary"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface">
                  Winter surface inversion active in Arera E-5 &amp; TT Nagar. Children with asthma and seniors should
                  avoid outdoor exertion until 1:30 PM solar mixing window.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleNavClick('breatheplan')}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-primary-container text-on-primary font-label-sm text-label-sm font-semibold hover:bg-primary transition-colors"
                  >
                    Open BreathePlan AI
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Language Switcher */}
          <div className="flex items-center bg-surface-container-low rounded-full p-0.5 text-on-surface-variant font-label-sm text-label-sm">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-2 py-1 rounded-full transition-all ${
                language === 'en'
                  ? 'bg-surface-container-lowest text-primary font-bold shadow-[0_1px_3px_rgba(0,0,0,0.06)]'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              className={`px-2 py-1 rounded-full transition-all ${
                language === 'hi'
                  ? 'bg-surface-container-lowest text-primary font-bold shadow-[0_1px_3px_rgba(0,0,0,0.06)]'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              हिन्दी
            </button>
          </div>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => {
                setShowNotifications((v) => !v);
                setShowProfileMenu(false);
                setShowAdvisory(false);
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors relative"
            >
              <span className="material-symbols-outlined text-[20px]">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-secondary ring-2 ring-surface" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/30 p-space-md z-50 animate-fadeIn">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-headline-sm text-headline-sm text-primary">Ward 48 Alerts</span>
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="font-label-sm text-label-sm text-secondary font-semibold hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded-lg text-left ${
                        n.unread ? 'bg-secondary-container/25' : 'bg-surface-container-low'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label-md text-label-md text-primary font-semibold">{n.title}</span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant shrink-0">{n.time}</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{n.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile Trigger & Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowProfileMenu((v) => !v);
                setShowNotifications(false);
                setShowAdvisory(false);
              }}
              className="flex items-center gap-space-sm pl-space-xs pr-2 py-1 rounded-full hover:bg-surface-container-low transition-colors text-left"
            >
              <SafeImage
                src={IMAGES.priyaHeaderAvatar}
                alt="Priya Sharma Profile"
                className="w-8 h-8 rounded-full object-cover ring-2 ring-secondary-container"
                fallbackIcon="person"
              />
              <div className="hidden md:flex flex-col">
                <span className="font-label-md text-label-md text-primary font-semibold leading-tight">
                  Priya Sharma
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant leading-tight">
                  Society Lead
                </span>
              </div>
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant hidden md:inline">
                expand_more
              </span>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/30 p-2 z-50 animate-fadeIn">
                <div className="px-3 py-2 border-b border-surface-container mb-1">
                  <div className="font-label-md text-label-md text-primary font-bold">Sharma Household</div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant">
                    Sector E-7, Arera Colony • Ward 48
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavClick('family-profile')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-label-md text-label-md transition-colors ${
                    currentView === 'family-profile'
                      ? 'bg-secondary-container/40 text-primary font-bold'
                      : 'text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px] text-secondary">family_restroom</span>
                  <span>Family Health Preferences</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('settings')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-label-md text-label-md transition-colors ${
                    currentView === 'settings'
                      ? 'bg-secondary-container/40 text-primary font-bold'
                      : 'text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px] text-secondary">manage_accounts</span>
                  <span>Profile &amp; Privacy Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('action-details')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-label-md text-label-md transition-colors ${
                    currentView === 'action-details'
                      ? 'bg-secondary-container/40 text-primary font-bold'
                      : 'text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px] text-secondary">fact_check</span>
                  <span>Action Details &amp; Evidence</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center bg-surface-container-low text-primary hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-[22px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-surface-container-lowest border-t border-surface-container shadow-lg px-gutter py-space-md animate-fadeIn">
          <div className="flex flex-col gap-1">
            {[
              ...PRIMARY_NAV,
              { id: 'action-details' as ViewId, label: 'Action Details & Evidence', hiLabel: 'कार्रवाई विवरण एवं प्रमाण' },
              { id: 'family-profile' as ViewId, label: 'Family Preferences', hiLabel: 'पारिवारिक प्राथमिकताएं' },
              { id: 'settings' as ViewId, label: 'Profile & Privacy Settings', hiLabel: 'प्रोफ़ाइल एवं गोपनीयता' },
            ].map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl font-label-md text-label-md transition-colors ${
                    isActive
                      ? 'bg-primary-container text-on-primary font-semibold'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {language === 'hi' ? item.hiLabel : item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};

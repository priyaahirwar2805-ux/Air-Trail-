import React, { useState } from 'react';
import { IMAGES } from '../../data/mockBhopalData';
import { Language, ViewId } from '../../types/breathewise';
import { downloadTextFile } from '../../utils/exportUtils';
import { SafeImage } from '../SafeImage';

interface ProfileSettingsProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  familyCount: number;
  onNavigate: (view: ViewId) => void;
  onShowToast: (msg: string) => void;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({
  language,
  onLanguageChange,
  familyCount,
  onNavigate,
  onShowToast,
}) => {
  const [fullName, setFullName] = useState('Priya Sharma');
  const [email, setEmail] = useState('priya.sharma@gulmohar-rwa.in');
  const [mobile, setMobile] = useState('+91 98260 •••••');
  const [flatRef, setFlatRef] = useState('Flat 302, Block B, Gulmohar Heights (Never displayed publicly)');
  const [langPref, setLangPref] = useState<'en' | 'hi' | 'bi'>(language === 'hi' ? 'hi' : 'bi');

  // Privacy toggles
  const [landmarkMasking, setLandmarkMasking] = useState(true);
  const [civicAttribEnabled, setCivicAttribEnabled] = useState(true);
  const [attribFormat, setAttribFormat] = useState<'name' | 'lead' | 'anon'>('lead');
  const [researchTelemetry, setResearchTelemetry] = useState(true);
  const [emergencyBroadcasts, setEmergencyBroadcasts] = useState(true);

  // Permissions
  const [micGranted, setMicGranted] = useState(true);
  const [exifGuardActive, setExifGuardActive] = useState(true);
  const [sensorMeshSyncing, setSensorMeshSyncing] = useState(true);

  // Notifications
  const [waBriefing, setWaBriefing] = useState(true);
  const [smsHazard, setSmsHazard] = useState(true);
  const [inAppChime, setInAppChime] = useState(false);
  const [inversionAlert, setInversionAlert] = useState(true);

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleLangRadio = (val: 'en' | 'hi' | 'bi') => {
    setLangPref(val);
    if (val === 'hi') {
      onLanguageChange('hi');
    } else if (val === 'en') {
      onLanguageChange('en');
    }
  };

  const handleSave = () => {
    onShowToast('Profile & privacy preferences saved locally (AES-256 encrypted).');
  };

  const handleDiscard = () => {
    setFullName('Priya Sharma');
    setEmail('priya.sharma@gulmohar-rwa.in');
    setMobile('+91 98260 •••••');
    setFlatRef('Flat 302, Block B, Gulmohar Heights (Never displayed publicly)');
    setLandmarkMasking(true);
    setCivicAttribEnabled(true);
    setAttribFormat('lead');
    onShowToast('Settings reverted to last saved checkpoint.');
  };

  const handleDownloadArchive = () => {
    const archive = {
      user: fullName,
      role: 'Gulmohar Sector Society Lead (Ward 48)',
      cluster: 'Sector E-7, Arera Colony, Bhopal',
      trustScore: '98%',
      verifiedReports: 14,
      privacySettings: { landmarkMasking, attribFormat, researchTelemetry, emergencyBroadcasts },
      exportedAt: new Date().toISOString(),
    };
    downloadTextFile('breathewise-civic-archive.json', JSON.stringify(archive, null, 2), 'application/json');
    onShowToast('Full civic archive exported.');
  };

  const handleDownloadAuditCert = () => {
    const cert = [
      'BREATHEWISE ENVIRONMENTAL SENTRY — AUDIT LEDGER CERTIFICATE',
      `Holder: ${fullName}`,
      'Designation: Ward 48 Environmental Sentry (Level 3)',
      'Cluster: Gulmohar Clean Air Taskforce, Sector E-7, Bhopal',
      'Public Trust Score: 98% Accuracy (14 Verified Geotagged Reports, 0 False Reports)',
      'Standard: CPCB Open Data Protocol v1.4 Conforming',
    ].join('\n');
    downloadTextFile('breathewise-sentry-certificate.txt', cert);
    onShowToast('Audit Ledger Certificate downloaded.');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Command & Action Bar */}
      <section className="w-full bg-surface-container-lowest shadow-sm py-space-lg">
        <div className="max-w-[1360px] mx-auto px-gutter flex flex-col md:flex-row md:items-end justify-between gap-space-md">
          <div className="flex flex-col gap-space-xs">
            <div className="inline-flex items-center gap-2 self-start bg-secondary-container/40 text-on-secondary-container px-3 py-1 rounded-full font-label-sm text-label-sm uppercase tracking-wider font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
              USER ACCOUNT &amp; CIVIC PRIVACY • उपयोगकर्ता प्रोफ़ाइल एवं सेटिंग्स
            </div>
            <h1 className="font-headline-xl text-headline-xl text-primary tracking-tight">
              Profile &amp; Privacy Settings
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
              Manage your personal profile, household links, bilingual display preferences, and strict consent-based
              civic anonymization controls.
            </p>
          </div>
          <div className="flex items-center gap-space-sm self-start md:self-end">
            <button
              type="button"
              onClick={handleDiscard}
              className="px-space-md py-2.5 rounded-full font-label-md text-label-md text-on-surface-variant bg-surface-container hover:bg-surface-container-high transition-all"
            >
              Discard Changes
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-space-lg py-2.5 rounded-full font-label-md text-label-md text-on-primary bg-primary hover:bg-primary-container shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">verified</span>
              Save Preferences
            </button>
          </div>
        </div>
      </section>

      {/* Notification Banner: Zero-Knowledge Privacy Standard */}
      <section className="max-w-[1360px] mx-auto px-gutter w-full mt-space-md">
        <div className="bg-primary-container text-on-primary rounded-xl p-space-md flex flex-col sm:flex-row sm:items-center justify-between gap-space-md shadow-sm">
          <div className="flex items-center gap-space-md">
            <div className="w-10 h-10 rounded-full bg-secondary-container/20 flex items-center justify-center shrink-0 text-secondary-fixed">
              <span className="material-symbols-outlined text-[24px]">shield_person</span>
            </div>
            <div>
              <div className="font-headline-sm text-headline-sm tracking-tight text-white flex flex-wrap items-center gap-2">
                MPPCB Anonymization Standard Enforced
                <span className="font-label-sm text-label-sm bg-secondary px-2 py-0.5 rounded-full text-white font-medium">
                  Bhopal Ward 48 Protocol
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-primary-container">
                All incident geolocations, sensor micro-telemetry, and residential identifiers are hashed locally.
                Municipal field units never receive non-anonymized residential coordinates.
              </p>
            </div>
          </div>
          <span className="font-label-md text-label-md text-secondary-fixed font-semibold whitespace-nowrap self-start sm:self-center">
            AES-256 GCM Protected
          </span>
        </div>
      </section>

      {/* Main Asymmetric Grid */}
      <div className="max-w-[1360px] mx-auto px-gutter w-full mt-space-lg mb-space-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* LEFT COLUMN (8 Cols) */}
          <div className="lg:col-span-8 flex flex-col gap-space-lg">
            {/* 1. User Profile & Basic Details Card */}
            <article className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-space-md gap-space-md">
                <div className="flex items-center gap-space-md">
                  <div className="relative group">
                    <SafeImage
                      src={IMAGES.priyaLargePortrait}
                      alt="Priya Sharma"
                      className="w-20 h-20 rounded-full object-cover shadow-sm ring-4 ring-surface-container-low"
                    />
                    <button
                      type="button"
                      onClick={() => onShowToast('Profile avatar verified from RWA directory.')}
                      title="Change Profile Photo"
                      className="absolute bottom-0 right-0 bg-primary text-on-primary w-7 h-7 rounded-full flex items-center justify-center shadow-md hover:bg-secondary transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">photo_camera</span>
                    </button>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <h2 className="font-headline-lg text-headline-lg text-primary">{fullName}</h2>
                      <span
                        className="material-symbols-outlined text-secondary text-[20px]"
                        title="Identity Verified by Society General Body"
                      >
                        verified
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className="font-label-sm text-label-sm bg-secondary-container/60 text-on-secondary-container px-2.5 py-0.5 rounded-full font-semibold">
                        Gulmohar Sector Society Lead
                      </span>
                      <span className="font-label-sm text-label-sm bg-surface-container px-2 py-0.5 rounded-full text-on-surface-variant font-medium">
                        Bhopal Ward 48
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-surface-container-low px-3 py-1.5 rounded-full self-start">
                  <span className="w-2 h-2 rounded-full bg-secondary" />
                  <span className="font-label-sm text-label-sm text-primary font-semibold">
                    Profile Active &amp; Verified
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-md text-label-md text-on-surface-variant font-semibold flex items-center justify-between">
                    <span>Full Name / पूरा नाम</span>
                    <span className="font-label-sm text-label-sm text-secondary font-medium">Official RWA Record</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-12 bg-surface-container-low rounded-lg px-space-md font-body-md text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-secondary transition-all"
                    />
                    <span className="material-symbols-outlined absolute right-3 top-3 text-[20px] text-on-surface-variant/60">
                      badge
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-label-md text-label-md text-on-surface-variant font-semibold flex items-center justify-between">
                    <span>Email Address / ईमेल</span>
                    <span className="font-label-sm text-label-sm text-secondary font-semibold flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[14px]">check_circle</span> Verified
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-12 bg-surface-container-low rounded-lg px-space-md font-body-md text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-secondary transition-all"
                    />
                    <span className="material-symbols-outlined absolute right-3 top-3 text-[20px] text-on-surface-variant/60">
                      mail
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-label-md text-label-md text-on-surface-variant font-semibold flex items-center justify-between">
                    <span>Mobile Number / मोबाइल</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      WhatsApp &amp; SMS Dispatch
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full h-12 bg-surface-container-low rounded-lg px-space-md font-body-md text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-secondary transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => onShowToast('WhatsApp OTP verification queued for +91 98260 •••••.')}
                      className="absolute right-3 top-3 text-secondary font-label-sm text-label-sm font-semibold hover:underline"
                    >
                      Update
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-label-md text-label-md text-on-surface-variant font-semibold flex items-center justify-between">
                    <span>Residential Cluster / आवासीय क्लस्टर</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">MPPCB Ward Sensor Grid</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      readOnly
                      value="Sector E-7, Arera Colony, Bhopal (Ward 48)"
                      className="w-full h-12 bg-surface-container rounded-lg px-space-md font-body-md text-body-md text-primary font-medium focus:outline-none cursor-default"
                    />
                    <span className="material-symbols-outlined absolute right-3 top-3 text-[20px] text-primary">
                      location_city
                    </span>
                  </div>
                </div>

                <div className="md:col-span-2 flex flex-col gap-1.5 bg-surface-container-low p-space-md rounded-lg">
                  <div className="flex items-center justify-between">
                    <label className="font-label-md text-label-md text-primary font-semibold flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-secondary">lock</span>
                      Flat / House Reference (Strictly Internal &amp; Encrypted)
                    </label>
                    <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full">
                      Encrypted with Local Key
                    </span>
                  </div>
                  <input
                    type="text"
                    value={flatRef}
                    onChange={(e) => setFlatRef(e.target.value)}
                    className="w-full h-11 bg-surface-container-lowest rounded-md px-3 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    Note: This house identifier is solely used for society fire/smoke safety alerts. It is automatically
                    stripped from all air pollution incident logs and civic water sprinkling requests.
                  </p>
                </div>
              </div>

              <div className="pt-space-md flex flex-col gap-space-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline-sm text-headline-sm text-primary">
                    Language &amp; Regional Localization / भाषा चयन
                  </h3>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Applied to AI Daily Advisories
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-space-sm">
                  {[
                    {
                      id: 'en' as const,
                      title: 'English (Default)',
                      desc: 'Standard global scientific metrics & alerts.',
                    },
                    {
                      id: 'hi' as const,
                      title: 'हिंदी (Hindi)',
                      desc: 'सम्पूर्ण वायु गुणवत्ता चेतावनियाँ और स्वास्थ्य परामर्श।',
                    },
                    {
                      id: 'bi' as const,
                      title: 'Bilingual / द्विभाषी',
                      desc: 'English dashboard with concise Hindi micro-advisories for family elders.',
                      badge: 'Recommended',
                    },
                  ].map((opt) => {
                    const active = langPref === opt.id;
                    return (
                      <label
                        key={opt.id}
                        onClick={() => handleLangRadio(opt.id)}
                        className={`flex items-start gap-3 p-space-md rounded-lg cursor-pointer transition-all ${
                          active
                            ? 'bg-secondary-container/40 ring-2 ring-secondary'
                            : 'bg-surface-container-low hover:bg-surface-container'
                        }`}
                      >
                        <input
                          type="radio"
                          name="lang_pref"
                          checked={active}
                          onChange={() => handleLangRadio(opt.id)}
                          className="mt-1 accent-secondary"
                        />
                        <div className="flex flex-col">
                          <span className="font-label-lg text-label-lg text-primary font-bold flex items-center gap-1.5">
                            {opt.title}
                            {opt.badge && (
                              <span className="font-label-sm text-label-sm bg-primary text-on-primary px-1.5 py-0.5 rounded">
                                {opt.badge}
                              </span>
                            )}
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{opt.desc}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </article>

            {/* 2. Family Preferences & Health Profile Link Card */}
            <article className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col md:flex-row items-stretch justify-between gap-space-lg relative overflow-hidden">
              <div className="flex flex-col justify-between gap-space-md z-10">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary text-[24px]">diversity_1</span>
                    <span className="font-label-md text-label-md text-secondary font-bold uppercase tracking-wider">
                      BreathePlan AI Ecosystem
                    </span>
                  </div>
                  <h2 className="font-headline-md text-headline-md text-primary">Linked Household: Sharma Family</h2>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">
                    {familyCount} Active Household Members • 1 Child with Pediatric Asthma (Aarav) • 1 Senior Citizen
                    with Chronic Bronchitis (Nirmala).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-space-sm">
                  <div className="flex items-center gap-1.5 bg-surface-container-low px-3 py-1.5 rounded-full">
                    <span className="material-symbols-outlined text-secondary text-[16px]">air</span>
                    <span className="font-label-md text-label-md text-primary font-semibold">
                      Active Guard: High Dust &amp; Thermal Inversion Shield
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-secondary-container/50 px-3 py-1.5 rounded-full">
                    <span className="material-symbols-outlined text-on-secondary-container text-[16px]">sync</span>
                    <span className="font-label-md text-label-md text-on-secondary-container font-semibold">
                      Auto-Sync Enabled
                    </span>
                  </div>
                </div>
                <div className="pt-space-xs">
                  <button
                    type="button"
                    onClick={() => onNavigate('family-profile')}
                    className="inline-flex items-center gap-2 font-label-lg text-label-lg text-primary hover:text-secondary font-bold group transition-all"
                  >
                    Manage Family Vulnerabilities &amp; Daily Time-Blocks
                    <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>

              <div className="w-full md:w-56 shrink-0 bg-surface-container-low rounded-lg p-space-md flex flex-col justify-between self-stretch z-10">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase">
                    Dynamic Shield
                  </span>
                  <span className="font-label-sm text-label-sm text-secondary font-bold">ONLINE</span>
                </div>
                <div className="flex flex-col items-center py-2 text-center">
                  <span className="font-display-lg text-[42px] leading-tight text-primary font-bold tabular-nums">
                    94%
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Household Protection Score</span>
                </div>
                <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                  <div className="bg-secondary h-full rounded-full" style={{ width: '94%' }} />
                </div>
              </div>
            </article>

            {/* 3. Civic Privacy & Consent Framework */}
            <article className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-lg">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[24px]">vpn_lock</span>
                  <h2 className="font-headline-lg text-headline-lg text-primary">
                    Civic Privacy &amp; Consent Framework
                  </h2>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Configure strict perimeter controls on how your neighborhood contributions are displayed across Bhopal
                  public boards.
                </p>
              </div>

              <div className="bg-primary/5 rounded-xl p-space-md flex items-start gap-space-md">
                <span className="material-symbols-outlined text-primary text-[24px] mt-0.5">verified_user</span>
                <div className="flex flex-col gap-1">
                  <span className="font-label-lg text-label-lg text-primary font-bold">
                    The BreatheWise Minimum-Necessary Anonymization Guarantee
                  </span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    We never expose exact flat numbers, building names, or personal coordinates to municipal sanitation
                    sweepers, water tanker drivers, or public action boards. All citizen telemetry is spatially
                    quantized to 250m² urban grid cells.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-space-md">
                <div className="flex items-start justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low/70 hover:bg-surface-container-low transition-colors">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-label-lg text-label-lg text-primary font-bold">Public Landmark Masking</span>
                      <span className="font-label-sm text-label-sm bg-secondary/15 text-secondary px-2 py-0.5 rounded-full font-semibold">
                        {landmarkMasking ? 'Active • Recommended' : 'Disabled'}
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      When you report road dust or burning, your location is automatically generalized to the nearest
                      public intersection or sector boundary (e.g.,{' '}
                      <em className="text-primary font-medium">
                        &ldquo;10 Number Market Outer Service Road, Sector E-5&rdquo;
                      </em>
                      ) rather than your residence.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                    <input
                      type="checkbox"
                      checked={landmarkMasking}
                      onChange={() => setLandmarkMasking((v) => !v)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-surface-container rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-surface-dim after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
                  </label>
                </div>

                <div className="flex flex-col gap-space-sm p-space-md rounded-xl bg-surface-container-low/70">
                  <div className="flex items-start justify-between gap-space-md">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-label-lg text-label-lg text-primary font-bold">
                          Civic Action Board Attribution
                        </span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          Public Ward 48 Feed
                        </span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Choose how your identity appears on verified community issue dispatches and water tanker
                        requests.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                      <input
                        type="checkbox"
                        checked={civicAttribEnabled}
                        onChange={() => setCivicAttribEnabled((v) => !v)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-surface-container rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-surface-dim after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2 pt-2">
                    {[
                      { id: 'name' as const, label: 'Priya S.' },
                      { id: 'lead' as const, label: 'Resident Lead (Sector E-7)' },
                      { id: 'anon' as const, label: '100% Anonymous Citizen' },
                    ].map((opt) => (
                      <label
                        key={opt.id}
                        onClick={() => setAttribFormat(opt.id)}
                        className={`flex items-center gap-2 p-2.5 rounded-lg cursor-pointer transition-all ${
                          attribFormat === opt.id
                            ? 'bg-secondary-container/40 ring-1 ring-secondary'
                            : 'bg-surface-container-lowest hover:bg-surface-container'
                        }`}
                      >
                        <input
                          type="radio"
                          name="attrib_name"
                          checked={attribFormat === opt.id}
                          onChange={() => setAttribFormat(opt.id)}
                          className="accent-secondary"
                        />
                        <span className="font-label-sm text-label-sm text-primary font-semibold">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex items-start justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low/70 hover:bg-surface-container-low transition-colors">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-label-lg text-label-lg text-primary font-bold">
                        Scientific Research Telemetry Contribution
                      </span>
                      <span className="font-label-sm text-label-sm bg-surface-container px-2 py-0.5 rounded text-primary font-medium">
                        MANIT Bhopal • MPPCB
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Contribute anonymized indoor and balcony PM2.5 readings to MANIT Bhopal &amp; MPPCB Clean Air
                      Academic Studies. Zero identifiable household metadata or personal IP addresses are transferred.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                    <input
                      type="checkbox"
                      checked={researchTelemetry}
                      onChange={() => setResearchTelemetry((v) => !v)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-surface-container rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-surface-dim after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
                  </label>
                </div>

                <div className="flex items-start justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low/70 hover:bg-surface-container-low transition-colors">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-label-lg text-label-lg text-primary font-bold">
                        Emergency RWA Sprinkling Broadcasts
                      </span>
                      <span className="font-label-sm text-label-sm bg-tertiary-fixed text-tertiary px-2 py-0.5 rounded-full font-semibold">
                        Priority Corridor
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Allow society misting coordinators to see aggregate vulnerability density in Sector E-7 (e.g.,
                      &ldquo;5 asthmatic residents within 300m&rdquo;) to schedule anti-smog water cannons and road
                      misting trucks.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                    <input
                      type="checkbox"
                      checked={emergencyBroadcasts}
                      onChange={() => setEmergencyBroadcasts((v) => !v)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-surface-container rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-surface-dim after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
                  </label>
                </div>
              </div>
            </article>

            {/* 4. Sensor, Media & Voice-Report Permissions */}
            <article className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-lg">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline-lg text-headline-lg text-primary">
                  Sensor, Media &amp; Voice-Report Permissions
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Manage runtime hardware access required for rapid citizen ground-reporting in Bhopal.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
                <div className="bg-surface-container-low rounded-xl p-space-md flex flex-col justify-between gap-space-md">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-full bg-secondary-container/40 flex items-center justify-center text-secondary">
                        <span className="material-symbols-outlined text-[20px]">mic</span>
                      </div>
                      <span
                        className={`font-label-sm text-label-sm px-2 py-0.5 rounded-full font-semibold ${
                          micGranted ? 'bg-secondary text-white' : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        {micGranted ? 'Granted' : 'Revoked'}
                      </span>
                    </div>
                    <span className="font-label-lg text-label-lg text-primary font-bold">Microphone Voice Notes</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Allows hands-free voice notes in Hindi/English while observing dust clouds or biomass burning.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMicGranted((v) => !v);
                      onShowToast(
                        micGranted ? 'Microphone voice-note permission revoked.' : 'Microphone permission granted.'
                      );
                    }}
                    className={`w-full py-1.5 rounded-md font-label-sm text-label-sm transition-colors font-medium ${
                      micGranted
                        ? 'text-error bg-error-container/40 hover:bg-error-container'
                        : 'text-primary bg-secondary-container/60 hover:bg-secondary-container'
                    }`}
                  >
                    {micGranted ? 'Revoke Microphone Access' : 'Grant Microphone Access'}
                  </button>
                </div>

                <div className="bg-surface-container-low rounded-xl p-space-md flex flex-col justify-between gap-space-md">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-full bg-secondary-container/40 flex items-center justify-center text-secondary">
                        <span className="material-symbols-outlined text-[20px]">photo_camera</span>
                      </div>
                      <span className="font-label-sm text-label-sm bg-secondary text-white px-2 py-0.5 rounded-full font-semibold">
                        {exifGuardActive ? 'Active Guard' : 'Manual'}
                      </span>
                    </div>
                    <span className="font-label-lg text-label-lg text-primary font-bold">Camera &amp; EXIF Stripping</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Used for verified plume photo capture. Private house numbers and window interiors are scrubbed via
                      AI.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setExifGuardActive((v) => !v);
                      onShowToast(`EXIF privacy guard ${exifGuardActive ? 'set to manual' : 'enabled'}.`);
                    }}
                    className="w-full py-1.5 rounded-md font-label-sm text-label-sm text-primary bg-surface-container hover:bg-surface-container-high transition-colors font-semibold"
                  >
                    {exifGuardActive ? 'EXIF Auto-Strip: ON' : 'Enable EXIF Auto-Strip'}
                  </button>
                </div>

                <div className="bg-surface-container-low rounded-xl p-space-md flex flex-col justify-between gap-space-md">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-full bg-secondary-container/40 flex items-center justify-center text-secondary">
                        <span className="material-symbols-outlined text-[20px]">sensors</span>
                      </div>
                      <span className="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full font-semibold">
                        {sensorMeshSyncing ? 'Syncing' : 'Paused'}
                      </span>
                    </div>
                    <span className="font-label-lg text-label-lg text-primary font-bold">Society Sensor Mesh</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Continuous Bluetooth LE pairing with Gulmohar laser monitor node (
                      <span className="font-mono text-primary font-semibold">#BPL-048-A</span>).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSensorMeshSyncing((v) => !v);
                      onShowToast('Node #BPL-048-A diagnostic check passed (99.4% signal stability).');
                    }}
                    className="w-full py-1.5 rounded-md font-label-sm text-label-sm text-secondary bg-surface-container-lowest hover:bg-surface-container font-semibold transition-colors"
                  >
                    Device Diagnostics
                  </button>
                </div>
              </div>
            </article>

            {/* 5. Dispatch & Notification Thresholds */}
            <article className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-lg">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline-lg text-headline-lg text-primary">
                  Dispatch &amp; Notification Thresholds
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Calibrate how and when our predictive atmospheric model alerts your household.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                {[
                  {
                    icon: 'chat',
                    iconBg: 'bg-secondary-container/60 text-secondary',
                    title: 'WhatsApp Daily Briefing',
                    sub: '07:00 AM & 01:15 PM Safe Air Windows',
                    note: 'Dual-language audio note enabled',
                    checked: waBriefing,
                    toggle: () => setWaBriefing((v) => !v),
                  },
                  {
                    icon: 'sms_failed',
                    iconBg: 'bg-error-container/60 text-error',
                    title: 'Urgent SMS Hazard Warnings',
                    sub: 'Triggers when PM10 > 220 µg/m³ nearby',
                    note: 'Direct to +91 98260 •••••',
                    checked: smsHazard,
                    toggle: () => setSmsHazard((v) => !v),
                  },
                  {
                    icon: 'notifications_off',
                    iconBg: 'bg-surface-container text-on-surface-variant',
                    title: 'In-App Chime & Audio Alerts',
                    sub: 'Quiet hours active between 10:00 PM – 06:30 AM',
                    note: 'Vibrate only on phone',
                    checked: inAppChime,
                    toggle: () => setInAppChime((v) => !v),
                  },
                  {
                    icon: 'severe_cold',
                    iconBg: 'bg-secondary-container/60 text-secondary',
                    title: 'Thermal Boundary Inversion',
                    sub: 'Nightly 8:30 PM reminder to latch windows',
                    note: 'Auto-switches air purifiers to Sleep',
                    checked: inversionAlert,
                    toggle: () => setInversionAlert((v) => !v),
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-space-md bg-surface-container-low rounded-xl flex items-start justify-between gap-space-md"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${item.iconBg}`}>
                        <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-lg text-label-lg text-primary font-bold">{item.title}</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{item.sub}</span>
                        <span className="font-label-sm text-label-sm text-secondary font-semibold mt-1">
                          {item.note}
                        </span>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                      <input type="checkbox" checked={item.checked} onChange={item.toggle} className="sr-only peer" />
                      <div className="w-11 h-6 bg-surface-container rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-surface-dim after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
                    </label>
                  </div>
                ))}
              </div>
            </article>
          </div>

          {/* RIGHT COLUMN (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col gap-space-lg">
            {/* 1. Civic Role Card */}
            <article className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm font-bold text-secondary uppercase tracking-widest">
                  CIVIC VANGUARD
                </span>
                <div className="flex items-center gap-1 text-secondary">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                  <span className="font-label-sm text-label-sm font-bold">LEVEL 3 SENTRY</span>
                </div>
              </div>
              <div className="flex items-center gap-space-sm">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-on-primary">
                  <span className="material-symbols-outlined text-[26px]">military_tech</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-headline-sm text-headline-sm text-primary leading-tight">
                    Ward 48 Environmental Sentry
                  </span>
                  <span className="font-label-md text-label-md text-on-surface-variant">
                    Gulmohar Clean Air Taskforce
                  </span>
                </div>
              </div>
              <div className="bg-surface-container-low rounded-lg p-space-md flex flex-col gap-space-sm mt-2">
                <div className="flex items-center justify-between">
                  <span className="font-label-md text-label-md text-on-surface-variant">Public Trust Score</span>
                  <span className="font-headline-sm text-headline-sm text-primary font-bold">98% Accuracy</span>
                </div>
                <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                  <div className="bg-secondary h-full rounded-full" style={{ width: '98%' }} />
                </div>
                <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant pt-1">
                  <span>14 Verified Geotagged Reports</span>
                  <span>0 False Reports</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm bg-surface-container-lowest p-2 rounded">
                <span className="material-symbols-outlined text-secondary text-[16px]">database</span>
                <span>CPCB Open Data Protocol v1.4 Conforming</span>
              </div>
            </article>

            {/* 2. Cryptographic Security */}
            <article className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">encrypted</span>
                <h3 className="font-headline-sm text-headline-sm text-primary">Cryptographic Security</h3>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Your sensitive household medical vulnerability tags and respiratory inhaler time-stamps remain strictly
                encrypted on-device.
              </p>
              <div className="flex flex-col gap-2 pt-space-xs">
                <button
                  type="button"
                  onClick={handleDownloadArchive}
                  className="w-full py-2.5 px-space-md rounded-lg font-label-md text-label-md text-primary bg-surface-container-low hover:bg-surface-container transition-all flex items-center justify-center gap-2 font-semibold text-center"
                >
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  Download My Full Civic Archive (JSON)
                </button>
                <button
                  type="button"
                  onClick={handleDownloadAuditCert}
                  className="w-full py-2.5 px-space-md rounded-lg font-label-md text-label-md text-on-surface-variant bg-surface-container hover:bg-surface-container-high transition-all flex items-center justify-center gap-2 font-medium text-center"
                >
                  <span className="material-symbols-outlined text-[18px]">workspace_premium</span>
                  Export Audit Ledger Certificate
                </button>
              </div>
            </article>

            {/* 3. Active Session & Danger Zone */}
            <article className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <h3 className="font-headline-sm text-headline-sm text-primary">Active Session</h3>
                <span className="w-2 h-2 rounded-full bg-secondary" />
              </div>
              <div className="flex flex-col gap-1 bg-surface-container-low p-3 rounded-lg font-label-sm text-label-sm text-on-surface-variant">
                <span className="text-primary font-semibold">Bhopal Ward 48 Verified Browser Session</span>
                <span>Last authenticated: 4 minutes ago</span>
                <span>Auth Protocol: WebAuthn Passkey + OTP</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem('breathewise_report_draft');
                  onShowToast('Local telemetry cache and offline drafts cleared.');
                }}
                className="w-full py-2 rounded-lg font-label-md text-label-md text-on-surface-variant bg-surface-container hover:bg-surface-container-high transition-colors font-semibold"
              >
                Clear Cached Telemetry Data
              </button>
              <button
                type="button"
                onClick={() => onShowToast('Session locked safely for Priya Sharma.')}
                className="w-full py-2.5 rounded-lg font-label-md text-label-md text-primary bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-center gap-2 font-bold"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
                Sign Out of BreatheWise
              </button>

              <div className="mt-space-sm pt-space-md bg-error-container/20 rounded-xl p-space-md flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-error">
                  <span className="material-symbols-outlined text-[18px]">warning</span>
                  <span className="font-label-md text-label-md font-bold uppercase tracking-wider">Danger Zone</span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Permanently delete profile and disassociate all household members. Active municipal road dust reports
                  will remain strictly anonymized in the public civic audit log.
                </p>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="mt-2 w-full py-2 rounded-lg font-label-md text-label-md text-error bg-error-container hover:bg-error hover:text-white transition-all font-bold"
                >
                  Delete Account &amp; Purge Reports
                </button>
              </div>
            </article>
          </div>
        </div>
      </div>

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-space-lg shadow-xl flex flex-col gap-space-md">
            <div className="flex items-center gap-2 text-error">
              <span className="material-symbols-outlined text-[24px]">warning</span>
              <h3 className="font-headline-md text-headline-md font-bold">Confirm Account Purge Request</h3>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              In Bhopal Pilot demonstration mode, household deletion clears local session drafts while preserving
              anonymized Ward 48 public audit logs.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem('breathewise_report_draft');
                  setShowDeleteModal(false);
                  onShowToast('Local personal profile cache purged (anonymized civic ledger preserved).');
                }}
                className="px-4 py-2 rounded-full bg-error text-on-error font-label-md text-label-md font-semibold"
              >
                Purge Local Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

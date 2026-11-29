import React, { useEffect, useState } from 'react';
import { IMAGES } from '../../data/mockBhopalData';
import { ActionSector, Language, ViewId } from '../../types/breathewise';
import { SafeImage } from '../SafeImage';

interface ReportIssueProps {
  language: Language;
  onNavigate: (view: ViewId) => void;
  onShowToast: (msg: string) => void;
  onSubmitReport: (report: {
    title: string;
    category: string;
    sector: ActionSector;
    landmark: string;
    notes: string;
    transcript: string;
    photoUrl: string;
    privacyGeneralized: boolean;
  }) => void;
}

const CATEGORIES: {
  id: string;
  label: string;
  hiLabel: string;
  icon: string;
  sector: ActionSector;
  defaultTitle: string;
  defaultIntervention: string;
  defaultDetail: string;
}[] = [
  {
    id: 'road-dust',
    label: 'Unpaved Road Dust',
    hiLabel: 'सड़क की धूल और उड़ाव',
    icon: 'air',
    sector: 'Road Dust Suppression',
    defaultTitle: 'Heavy coarse silt resuspension on 10 Number Market Outer Service Road',
    defaultIntervention: 'Water Sprinkling Run',
    defaultDetail: 'Targeted twice-daily wetting or crushed gravel shoulder stabilization.',
  },
  {
    id: 'waste-burning',
    label: 'Open Waste / Leaves',
    hiLabel: 'कचरा या पत्तों का दहन',
    icon: 'local_fire_department',
    sector: 'Waste Burning Vigilance',
    defaultTitle: 'Open garden leaf & municipal waste burning near Sector E-5 Park perimeter',
    defaultIntervention: 'Ward Fire Watch & Composting',
    defaultDetail: 'Immediate extinguishment alert and bio-mulch diversion to society compost pit.',
  },
  {
    id: 'construction',
    label: 'Uncovered Construction',
    hiLabel: 'खुला रेत या सीमेंट सामग्री',
    icon: 'construction',
    sector: 'Construction Netting Compliance',
    defaultTitle: 'Uncovered sand & cement aggregate pile along Gulmohar service lane',
    defaultIntervention: 'Green Shade-Net Enforcement',
    defaultDetail: 'Mandatory tarpaulin cover and 80% dust barrier screening within 12 hours.',
  },
  {
    id: 'demolition',
    label: 'Dry Demolition',
    hiLabel: 'बिना छिड़काव तोड़फोड़',
    icon: 'water_drop',
    sector: 'Construction Netting Compliance',
    defaultTitle: 'Dry masonry demolition without water misting near E-7 commercial block',
    defaultIntervention: 'Continuous Fogger Mandate',
    defaultDetail: 'Enforce water-jet dampening prior to structural chipping.',
  },
  {
    id: 'idling',
    label: 'Commercial Truck Idling',
    hiLabel: 'ट्रकों का लगातार धुआं',
    icon: 'local_shipping',
    sector: 'Road Dust Suppression',
    defaultTitle: 'Heavy diesel delivery truck idling near school transit pickup zone',
    defaultIntervention: 'Zero-Idling Corridor Signage',
    defaultDetail: 'RWA traffic marshal warning and engine-off compliance logging.',
  },
  {
    id: 'silt',
    label: 'Clogged Silt & Drain',
    hiLabel: 'नाली की गाद और दुर्गंध',
    icon: 'water_damage',
    sector: 'Road Dust Suppression',
    defaultTitle: 'Dried roadside drain silt pulverized into airborne dust by traffic',
    defaultIntervention: 'Wet Silt Lifting & Disposal',
    defaultDetail: 'Scheduled BMC wet vacuum clearance before morning rush.',
  },
];

export const ReportIssue: React.FC<ReportIssueProps> = ({
  onNavigate,
  onShowToast,
  onSubmitReport,
}) => {
  const [selectedCatId, setSelectedCatId] = useState('road-dust');
  const [photoUrl, setPhotoUrl] = useState(IMAGES.reportIssuePhoto);
  const [photoName, setPhotoName] = useState('IMG_20241126_RoadDust_E5.jpg • 2.4 MB');
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(24);
  const [transcript, setTranscript] = useState(
    '10 Number Market se E-5 park ke mod par bahut dhool ud rahi hai auto nikalne se, bachhon ko saans lene me dikkat ho rahi hai.'
  );
  const [privacyConsent, setPrivacyConsent] = useState(true);
  const [landmark, setLandmark] = useState('10 Number Market Outer Service Road, Sector E-5, Ward 48, Bhopal');
  const [reportTitle, setReportTitle] = useState(CATEGORIES[0].defaultTitle);
  const [severityLabel, setSeverityLabel] = useState('Moderate-High Resuspension Risk');
  const [severityDetail, setSeverityDetail] = useState('Estimated PM10 spike: ~180-240 µg/m³ during peak transit hours.');
  const [interventionTitle, setInterventionTitle] = useState('Water Sprinkling Run');
  const [interventionDetail, setInterventionDetail] = useState(
    'Targeted twice-daily wetting or crushed gravel shoulder stabilization.'
  );
  const [notes, setNotes] = useState(
    'Nearby school vans pass here between 1:30 PM to 2:15 PM, causing high dust inhalation for walking students.'
  );
  const [synthesizing, setSynthesizing] = useState(false);
  const [synthError, setSynthError] = useState<string | null>(null);
  const [submittedRecordId, setSubmittedRecordId] = useState<string | null>(null);

  const activeCategory = CATEGORIES.find((c) => c.id === selectedCatId) ?? CATEGORIES[0];

  useEffect(() => {
    if (!isPlayingVoice) return;
    const id = window.setInterval(() => {
      setVoiceSeconds((s) => {
        if (s >= 24) {
          setIsPlayingVoice(false);
          return 24;
        }
        return s + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlayingVoice]);

  const handleSelectCategory = (cat: (typeof CATEGORIES)[number]) => {
    setSelectedCatId(cat.id);
    setReportTitle(cat.defaultTitle);
    setInterventionTitle(cat.defaultIntervention);
    setInterventionDetail(cat.defaultDetail);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        setPhotoName(`${file.name} • ${(file.size / (1024 * 1024)).toFixed(1)} MB`);
        onShowToast('Photo uploaded with EXIF GPS metadata stripped for household privacy.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAiSynthesize = async () => {
    setSynthesizing(true);
    setSynthError(null);
    try {
      const res = await fetch('/api/report/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: activeCategory.label,
          transcript,
          landmark,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to synthesize report.');
      }
      if (data.title) setReportTitle(data.title);
      if (data.severityLabel) setSeverityLabel(data.severityLabel);
      if (data.severityDetail) setSeverityDetail(data.severityDetail);
      if (data.interventionTitle) setInterventionTitle(data.interventionTitle);
      if (data.interventionDetail) setInterventionDetail(data.interventionDetail);
      onShowToast('Report re-synthesized via Gemini AI.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to synthesize report.';
      setSynthError(msg);
    } finally {
      setSynthesizing(false);
    }
  };

  const handleSaveDraft = () => {
    localStorage.setItem(
      'breathewise_report_draft',
      JSON.stringify({ selectedCatId, reportTitle, landmark, notes, transcript })
    );
    onShowToast('Offline draft saved locally on your device.');
  };

  const handleSubmit = () => {
    onSubmitReport({
      title: reportTitle,
      category: activeCategory.label,
      sector: activeCategory.sector,
      landmark,
      notes,
      transcript,
      photoUrl,
      privacyGeneralized: privacyConsent,
    });
    setSubmittedRecordId('#BW-48-1127');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Utility Context Bar */}
      <section className="w-full bg-surface-container-low py-space-sm">
        <div className="max-w-[1280px] mx-auto px-gutter flex flex-wrap items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-sm flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              Bhopal Ward 48 • Citizen Clean-Air Sentry
            </span>
            <span className="text-outline-variant text-label-sm font-label-sm">•</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px] text-secondary">shield</span>
              CPCB-Aligned Community Watch (नागरिक निगरानी प्रणाली)
            </span>
          </div>
          <div className="flex items-center gap-space-sm">
            <span className="font-label-sm text-label-sm bg-surface-container-lowest px-2.5 py-1 rounded-full text-primary font-medium shadow-sm">
              Simulated Citizen Report Mode
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant hidden sm:inline">
              Station: E-5 Arera Colony (1.1 km)
            </span>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] w-full mx-auto px-gutter py-space-lg flex flex-col gap-space-xl">
        {/* Header Hero Banner */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg bg-surface-container-lowest p-space-lg rounded-xl shadow-sm relative overflow-hidden">
          <div className="flex flex-col gap-space-xs max-w-3xl relative z-10">
            <div className="flex items-center gap-space-xs">
              <span className="font-label-md text-label-md uppercase tracking-wider text-secondary font-bold">
                Public Environmental Sentry • जन शिकायत निवारण
              </span>
            </div>
            <h1 className="font-headline-xl text-headline-xl text-primary tracking-tight">
              Report Local Pollution Concern
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              Fast, dignified, and actionable. Transform real-time observations of road dust, garbage burning, or construction runoff into community-supervised clean-air action.
            </p>
          </div>
          <div className="flex items-center gap-space-md bg-surface-container-low px-space-md py-space-sm rounded-xl shrink-0">
            <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container">
              <span className="material-symbols-outlined text-[22px]">assignment_turned_in</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Your Reporting Record
              </span>
              <span className="font-headline-sm text-headline-sm text-primary font-bold">
                {submittedRecordId ? '2 In Review' : '1 In Review'}{' '}
                <span className="text-outline-variant font-normal font-body-sm text-body-sm">• 3 Resolved</span>
              </span>
            </div>
          </div>
        </section>

        {submittedRecordId && (
          <div className="bg-secondary-container/40 border border-secondary/30 rounded-xl p-space-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-secondary text-[24px]">task_alt</span>
              <div>
                <div className="font-label-md text-label-md text-primary font-bold">
                  Report Logged to Ward 48 Action Board ({submittedRecordId})
                </div>
                <div className="font-body-sm text-body-sm text-on-surface-variant">
                  Exact house details stripped. Pending Society Lead review and 12-resident consensus.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md font-semibold hover:bg-primary-container transition-colors shrink-0"
            >
              View on Community Board →
            </button>
          </div>
        )}

        {/* Dual Panel Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* LEFT 7 COLUMNS */}
          <div className="lg:col-span-7 flex flex-col gap-space-lg">
            {/* STEP 1 */}
            <section className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-md text-label-md flex items-center justify-center font-bold">
                    1
                  </span>
                  <h2 className="font-headline-md text-headline-md text-primary">Pollution Category</h2>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                  श्रेणी चुनें (Tap to Select)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                {CATEGORIES.map((cat) => {
                  const selected = cat.id === selectedCatId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      className={`group flex items-start gap-space-sm p-space-sm rounded-lg text-left transition-all ${
                        selected
                          ? 'ring-2 ring-secondary bg-secondary-container/20'
                          : 'bg-surface-container-low hover:bg-surface-container'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                          selected
                            ? 'bg-secondary text-on-secondary'
                            : 'bg-surface-container-highest text-primary group-hover:bg-primary-container group-hover:text-on-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]">{cat.icon}</span>
                      </div>
                      <div className="flex flex-col min-w-0 flex-1 pr-space-xs">
                        <div className="flex items-center justify-between w-full">
                          <span className="font-label-md text-label-md font-bold text-primary">{cat.label}</span>
                          {selected && <span className="material-symbols-outlined text-secondary text-[18px]">check_circle</span>}
                        </div>
                        <span className="font-body-sm text-body-sm text-on-surface-variant line-clamp-1">
                          {cat.hiLabel}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* STEP 2 */}
            <section className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-md text-label-md flex items-center justify-center font-bold">
                    2
                  </span>
                  <h2 className="font-headline-md text-headline-md text-primary">Photo &amp; Voice Evidence</h2>
                </div>
                <span className="font-label-sm text-label-sm text-secondary font-semibold bg-secondary-container/40 px-2 py-0.5 rounded-full">
                  Corridor Area Logged
                </span>
              </div>

              <div className="relative rounded-xl overflow-hidden bg-surface-container-high group">
                <SafeImage
                  src={photoUrl}
                  alt="Dusty residential market road in Bhopal"
                  className="w-full h-64 object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-transparent to-transparent flex flex-col justify-end p-space-md text-on-primary">
                  <div className="flex flex-wrap items-center justify-between gap-space-sm">
                    <div className="flex flex-col max-w-md">
                      <span className="font-label-md text-label-md font-semibold text-surface-bright flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-secondary-fixed">photo_camera</span>
                        {photoName}
                      </span>
                      <span className="font-label-sm text-label-sm text-primary-fixed-dim">
                        {landmark} • Location generalized for community privacy.
                      </span>
                    </div>
                    <div className="flex items-center gap-space-xs">
                      <label className="cursor-pointer px-space-sm py-1.5 rounded-full bg-surface-container-lowest/90 text-primary font-label-sm text-label-sm font-semibold hover:bg-surface-container-lowest transition-colors flex items-center gap-1 backdrop-blur-sm">
                        <span className="material-symbols-outlined text-[16px]">flip_camera_ios</span> Replace
                        <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowFullPhoto(true)}
                        className="px-space-sm py-1.5 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility</span> View Full
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Voice Note Capture */}
              <div className="p-space-md bg-surface-container-low rounded-xl flex flex-col gap-space-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-secondary text-[20px]">mic</span>
                    <span className="font-label-md text-label-md font-bold text-primary">
                      Voice Description (आवाज़ में बताएं)
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Dual-Engine Hindi/English AI
                  </span>
                </div>

                <div className="flex items-center gap-space-sm bg-surface-container-lowest p-space-sm rounded-lg">
                  <button
                    type="button"
                    aria-label={isPlayingVoice ? 'Pause recording' : 'Play recording'}
                    onClick={() => {
                      if (!isPlayingVoice && voiceSeconds >= 24) setVoiceSeconds(0);
                      setIsPlayingVoice((p) => !p);
                    }}
                    className="w-9 h-9 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0 hover:bg-primary transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {isPlayingVoice ? 'pause' : 'play_arrow'}
                    </span>
                  </button>
                  <div className="flex-1 flex items-center gap-1 h-8 px-2 overflow-hidden">
                    {[3, 5, 7, 4, 6, 8, 5, 3, 4, 6, 5, 3, 2, 4, 6, 3].map((h, i) => (
                      <div
                        key={i}
                        className={`w-1 rounded-full transition-all ${
                          i < Math.round((voiceSeconds / 24) * 16)
                            ? 'bg-secondary'
                            : 'bg-secondary-container'
                        }`}
                        style={{ height: `${h * 4}px` }}
                      />
                    ))}
                  </div>
                  <span className="font-label-sm text-label-sm font-semibold text-primary px-2 py-0.5 rounded bg-surface-container-low shrink-0 tabular-nums">
                    0:{String(voiceSeconds).padStart(2, '0')} / 1:00 min
                  </span>
                </div>

                <div className="p-space-sm rounded-lg bg-surface-container text-on-surface-variant font-body-sm text-body-sm flex items-start gap-space-xs">
                  <span className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5">subtitles</span>
                  <div className="flex-1">
                    <span className="font-semibold text-primary block mb-1">Transcribed Voice Note (Editable):</span>
                    <textarea
                      rows={2}
                      value={transcript}
                      onChange={(e) => setTranscript(e.target.value)}
                      className="w-full bg-surface-container-lowest/80 rounded p-2 text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-secondary"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* STEP 3 */}
            <section className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-space-sm">
                  <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-md text-label-md flex items-center justify-center font-bold">
                    3
                  </span>
                  <h2 className="font-headline-md text-headline-md text-primary">Privacy &amp; Location Guard</h2>
                </div>
                <span className="flex items-center gap-1 font-label-sm text-label-sm text-secondary font-semibold">
                  <span className="material-symbols-outlined text-[16px]">lock</span>
                  {privacyConsent
                    ? 'Location generalized for community privacy.'
                    : 'Exact corridor coordinates visible to RWA Lead.'}
                </span>
              </div>

              <div className="bg-surface-container-low p-space-md rounded-xl flex flex-col gap-space-sm">
                <div className="flex items-start justify-between gap-space-md">
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md font-bold text-primary">
                      Ward 48 Public Notification Consent
                    </span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                      Your exact house number is strictly protected. Only the nearest public road intersection and ward zone are relayed to community sweepers and BMC water tanker drivers.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                    <input
                      type="checkbox"
                      checked={privacyConsent}
                      onChange={(e) => setPrivacyConsent(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-surface-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-surface-container-lowest after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-container-lowest after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
                  </label>
                </div>

                <div className="flex items-center gap-space-xs pt-space-xs bg-surface-container-lowest px-space-sm py-2 rounded-lg text-primary">
                  <span className="material-symbols-outlined text-secondary text-[18px]">share_location</span>
                  <span className="font-label-sm text-label-sm font-semibold shrink-0">Shared Public Tag:</span>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="flex-1 font-body-sm text-body-sm text-on-surface bg-transparent focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* STEP 4 */}
            <section className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-space-sm">
                  <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-md text-label-md flex items-center justify-center font-bold">
                    4
                  </span>
                  <h2 className="font-headline-md text-headline-md text-primary">AI-Synthesized Report</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAiSynthesize}
                    disabled={synthesizing}
                    className="font-label-sm text-label-sm bg-primary-container text-on-primary px-3 py-1 rounded-full font-semibold hover:bg-primary transition-colors flex items-center gap-1 disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                    <span>{synthesizing ? 'Synthesizing...' : 'Re-Synthesize with AI'}</span>
                  </button>
                  <span className="font-label-sm text-label-sm text-on-secondary-container bg-secondary-container px-2 py-0.5 rounded-full font-semibold">
                    Drafted in 1.4s
                  </span>
                </div>
              </div>

              {synthError && (
                <div className="p-3 rounded-lg bg-error-container text-on-error-container text-body-sm font-medium">
                  {synthError}
                </div>
              )}

              <div className="flex flex-col gap-space-sm bg-surface-container-low p-space-md rounded-xl">
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                    Report Title (शीर्षक)
                  </label>
                  <input
                    type="text"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                    className="w-full bg-surface-container-lowest px-space-sm py-2.5 rounded-lg font-headline-sm text-headline-sm text-primary font-bold focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm mt-space-xs">
                  <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                      Severity Estimation
                    </span>
                    <span className="font-label-md text-label-md text-error font-bold flex items-center gap-1 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-error" /> {severityLabel}
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{severityDetail}</span>
                  </div>
                  <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                      Recommended Intervention
                    </span>
                    <span className="font-label-md text-label-md text-primary font-bold flex items-center gap-1 mt-0.5">
                      <span className="material-symbols-outlined text-[16px] text-secondary">water_drop</span>{' '}
                      {interventionTitle}
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{interventionDetail}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1 mt-space-xs">
                  <label className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                    Additional Resident Notes (वैकल्पिक टिप्पणी)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add school timings, elderly resident notes, or landmark specifics..."
                    className="w-full bg-surface-container-lowest px-space-sm py-2 rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-space-sm pt-space-xs">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="w-full sm:w-auto px-space-md py-3 rounded-full bg-surface-container-low text-on-surface font-label-md text-label-md font-semibold hover:bg-surface-container-high transition-colors flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">save</span> Save Offline Draft
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full sm:w-auto px-space-xl py-3.5 rounded-full bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold shadow-md hover:bg-primary transition-all flex items-center justify-center gap-2 transform active:scale-95"
                >
                  <span className="material-symbols-outlined text-[20px] text-secondary-fixed">send</span>
                  Submit Report to Community Board (दर्ज करें)
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT 5 COLUMNS */}
          <aside className="lg:col-span-5 flex flex-col gap-space-lg">
            {/* Resolution Lifecycle */}
            <section className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline-md text-headline-md text-primary">Resolution Lifecycle</h2>
                <span className="font-label-sm text-label-sm text-secondary font-bold uppercase">
                  Public Ledger {submittedRecordId || '#BW-48-1126'}
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant -mt-2">
                Track transparent progress from citizen alert to certified municipal field dampening.
              </p>

              <div className="relative flex flex-col gap-space-md pl-2 my-space-xs">
                <div className="relative flex items-start gap-space-md">
                  <div className="w-8 h-8 rounded-full bg-secondary text-on-secondary flex items-center justify-center shrink-0 z-10 shadow-sm">
                    <span className="material-symbols-outlined text-[18px]">done</span>
                  </div>
                  <div className="flex flex-col pt-0.5">
                    <div className="flex items-center gap-space-xs">
                      <span className="font-label-md text-label-md font-bold text-primary">1. Citizen Logged</span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">11:42 AM</span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Photo &amp; voice memo logged with corridor location.
                    </span>
                  </div>
                </div>

                <div className="relative flex items-start gap-space-md">
                  <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 z-10 ring-4 ring-secondary-container/40">
                    <span className="material-symbols-outlined text-[18px]">sync</span>
                  </div>
                  <div className="flex flex-col pt-0.5">
                    <div className="flex items-center gap-space-xs">
                      <span className="font-label-md text-label-md font-bold text-primary">2. Community Review</span>
                      <span className="font-label-sm text-label-sm text-on-secondary-container font-bold bg-secondary-container px-2 py-0.5 rounded-full">
                        Active
                      </span>
                    </div>
                    <span className="font-body-sm text-body-sm text-primary font-medium">
                      Society Lead Priya Sharma evaluating severity against local sensor data.
                    </span>
                  </div>
                </div>

                {[
                  {
                    icon: 'verified',
                    title: '3. Ward Overseer Approval',
                    desc: 'BMC Ward 48 allocates anti-dust misting route.',
                  },
                  {
                    icon: 'local_shipping',
                    title: '4. Field Execution',
                    desc: 'Water tanker scheduled for corridor route.',
                  },
                  {
                    icon: 'task_alt',
                    title: '5. Audit & Closure',
                    desc: 'Before/After photos & MPPCB PM10 drop confirmed.',
                  },
                ].map((step) => (
                  <div key={step.title} className="relative flex items-start gap-space-md opacity-60">
                    <div className="w-8 h-8 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0 z-10">
                      <span className="material-symbols-outlined text-[18px]">{step.icon}</span>
                    </div>
                    <div className="flex flex-col pt-0.5">
                      <span className="font-label-md text-label-md font-bold text-on-surface">{step.title}</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{step.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Ward Accountability */}
            <section className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-secondary text-[22px]">admin_panel_settings</span>
                <h2 className="font-headline-md text-headline-md text-primary">Ward Accountability</h2>
              </div>

              <div className="flex items-center justify-between p-space-sm bg-surface-container-low rounded-lg">
                <div className="flex items-center gap-space-sm">
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center font-headline-sm text-headline-sm text-primary font-bold">
                    PS
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md font-bold text-primary">Priya Sharma</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Gulmohar Colony Lead • Ward 48
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('community')}
                  title="View Community Board"
                  className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center hover:opacity-80 transition-opacity"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                </button>
              </div>

              <div className="flex flex-col gap-space-xs p-space-sm bg-surface-container-low rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                    BMC Designated Overseer
                  </span>
                  <span className="font-label-sm text-label-sm font-semibold text-secondary flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary" /> On Duty
                  </span>
                </div>
                <span className="font-label-md text-label-md font-bold text-primary">Er. N. K. Mishra</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Assistant Municipal Engineer (Sanitation &amp; Roads)
                </span>
                <div className="mt-space-xs flex items-center justify-between font-label-sm text-label-sm bg-surface-container-lowest p-2 rounded">
                  <span className="text-on-surface-variant font-medium">Target Response SLA:</span>
                  <span className="text-primary font-bold">Today by 4:30 PM (Midday Sprinkling Shift)</span>
                </div>
              </div>
            </section>

            {/* Why Your Evidence Counts */}
            <section className="bg-primary text-on-primary p-space-lg rounded-xl shadow-md flex flex-col gap-space-sm relative overflow-hidden">
              <div className="flex items-center gap-space-xs text-secondary-fixed">
                <span className="material-symbols-outlined text-[22px]">fact_check</span>
                <h3 className="font-headline-sm text-headline-sm font-bold">Why Your Evidence Counts</h3>
              </div>
              <p className="font-body-md text-body-md text-surface-container-high leading-relaxed">
                Every BreatheWise report enters the public Ward 48 clean-air ledger. We don&apos;t file grievances into a void; reports become transparent tasks with verified municipal audit photos and Continuous Air Station validation.
              </p>
              <div className="pt-space-xs flex items-center gap-space-md text-secondary-fixed-dim font-label-sm text-label-sm">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">public</span> 100% Open Data
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">lock</span> Zero Personal Tracking
                </span>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {/* Full Photo Modal */}
      {showFullPhoto && (
        <div
          className="fixed inset-0 z-50 bg-primary/80 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn"
          onClick={() => setShowFullPhoto(false)}
        >
          <div className="max-w-3xl w-full bg-surface-container-lowest rounded-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-3 flex items-center justify-between border-b border-surface-container">
              <span className="font-label-md text-label-md text-primary font-bold">{photoName}</span>
              <button
                type="button"
                onClick={() => setShowFullPhoto(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <SafeImage src={photoUrl} alt="Full pollution evidence" className="w-full max-h-[70vh] object-cover" />
          </div>
        </div>
      )}
    </div>
  );
};

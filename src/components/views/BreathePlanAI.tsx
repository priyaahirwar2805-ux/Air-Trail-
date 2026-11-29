import React, { useEffect, useState } from 'react';
import { FamilyMember, Language, ViewId } from '../../types/breathewise';

interface BreathePlanAIProps {
  language: Language;
  familyMembers: FamilyMember[];
  onNavigate: (view: ViewId) => void;
  onShowToast: (msg: string) => void;
}

type TimelinePeriod = 'all' | 'morning' | 'midday' | 'evening';

export const BreathePlanAI: React.FC<BreathePlanAIProps> = ({
  language,
  familyMembers,
  onNavigate,
  onShowToast,
}) => {
  const [insightLang, setInsightLang] = useState<'en' | 'hi'>(language);
  const [activePeriod, setActivePeriod] = useState<TimelinePeriod>('all');
  const [purifierAuto, setPurifierAuto] = useState(true);
  const [nightModeActive, setNightModeActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState<number | null>(null);
  const [showBusModal, setShowBusModal] = useState(false);

  const [diagnostics, setDiagnostics] = useState({
    wetMopping: true,
    smartChimney: true,
    diffuserSwapped: true,
  });

  // Live Gemini AI Q&A state
  const [customQuestion, setCustomQuestion] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    setInsightLang(language);
  }, [language]);

  useEffect(() => {
    if (timerSeconds === null || timerSeconds <= 0) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev === null || prev <= 1) {
          onShowToast('45m Aeration Window completed. Please latch north-facing balcony doors.');
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerSeconds, onShowToast]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleAskBreathePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuestion.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const summary = familyMembers
        .map((m) => `${m.name} (${m.age}y, ${m.condition})`)
        .join('; ');
      const res = await fetch('/api/breatheplan/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: customQuestion.trim(),
          language: insightLang,
          householdSummary: summary,
          currentAqi: 168,
          pm25: 84,
          pm10: 142,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to reach BreathePlan AI service.');
      }
      setAiResponse(data.answer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to fetch AI recommendation.';
      setAiError(message);
    } finally {
      setAiLoading(false);
    }
  };

  const timelineItems = [
    {
      id: 'wake',
      period: 'morning' as const,
      time: '06:30 AM',
      tag: 'Wake-Up',
      tagIcon: 'wb_twilight',
      tagColor: 'text-tertiary',
      title: 'Inversion Shield: Bedroom Purification',
      badge: 'Ground AQI: 215 (Very Poor)',
      badgeClass: 'bg-error-container text-on-error-container',
      desc: "Keep windows tightly shut. Surface temperature inversion has trapped PM2.5 near ground level. Turn Aarav and Dadi's bedroom air purifier to Auto mode. Avoid early balcony breathing exercises.",
      actionType: 'purifier' as const,
    },
    {
      id: 'commute',
      period: 'morning' as const,
      time: '07:45 AM',
      tag: 'Commute',
      tagIcon: 'directions_bus',
      tagColor: 'text-secondary',
      title: 'School Commute Protection for Aarav',
      badge: 'Route AQI: 182',
      badgeClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
      desc: 'Equip Aarav with an N95 pediatric mask for the 10-minute bus stop wait. Request the school van driver to keep windows latched along the dusty Link Road #1 construction zone.',
      actionType: 'mask' as const,
    },
    {
      id: 'flush',
      period: 'midday' as const,
      time: '01:30 PM',
      tag: 'Flush Window',
      tagIcon: 'mode_fan',
      tagColor: 'text-on-secondary-container',
      title: 'Green Window: Aerate Living Areas',
      badge: 'Optimal Low AQI: 125',
      badgeClass: 'bg-secondary text-on-secondary',
      desc: 'Atmospheric thermal mixing is active. Open north-facing balcony doors for 45 minutes to exhaust accumulated indoor CO2 (currently 940 ppm). Let natural sunlight disinfect the living room fabrics.',
      actionType: 'timer' as const,
      highlight: true,
    },
    {
      id: 'play',
      period: 'evening' as const,
      time: '05:30 PM',
      tag: 'Aarav Play',
      tagIcon: 'sports_tennis',
      tagColor: 'text-tertiary',
      title: 'Playtime Advisory: Divert to Community Hall',
      badge: 'Dust Resuspension: High',
      badgeClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
      desc: 'Moderate particulate exposure risk outside. Suggest indoor table tennis or play at the Society Community Center rather than the unpaved dry mud ground to avert evening coughing fits.',
      actionType: 'clubhouse' as const,
    },
    {
      id: 'night',
      period: 'evening' as const,
      time: '08:30 PM',
      tag: 'Night Prep',
      tagIcon: 'bedtime',
      tagColor: 'text-primary',
      title: 'Pre-Sleep Chamber Decontamination',
      badge: 'Sleep Goal: <15 µg/m³',
      badgeClass: 'bg-secondary-container/50 text-on-secondary-container',
      desc: "Pre-cool & purify the bedrooms for 30 minutes before sleep with doors closed. Night inversions concentrate night traffic emissions until sunrise. Ensure Dadi's humidifier is set to 45%.",
      actionType: 'night' as const,
    },
  ];

  const visibleTimeline =
    activePeriod === 'all' ? timelineItems : timelineItems.filter((item) => item.period === activePeriod);

  return (
    <div className="flex flex-col w-full">
      {/* Interactive Top Action & Sensitive Family Bar */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter pt-space-md pb-space-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_-4px_rgba(27,67,50,0.06)] relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-secondary-container/30 blur-3xl pointer-events-none" />
          <div className="flex flex-col gap-space-xs max-w-2xl relative z-10">
            <div className="flex flex-wrap items-center gap-space-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container/50 text-on-secondary-container font-label-md text-label-md">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                Live Ambient Sync: Bhopal East
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Dynamic Schedule: Updated 14m ago
              </span>
            </div>
            <h1 className="font-headline-xl text-headline-xl text-primary tracking-tight">
              BreathePlan AI: Your Family&apos;s Dynamic Daily Routine
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Transforming regional atmospheric inversion data into synchronized micro-actions to safeguard vulnerable respiratory pathways.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-space-md bg-surface-container-low p-space-md rounded-xl relative z-10">
            <div className="flex items-center gap-space-md min-w-0">
              <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shrink-0 shadow-sm">
                <span className="material-symbols-outlined text-[26px]">family_restroom</span>
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-headline-sm text-headline-sm text-primary truncate">Sharma Family</span>
                  <span
                    className="material-symbols-outlined text-[18px] text-secondary"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified
                  </span>
                </div>
                <p className="font-label-md text-label-md text-on-surface-variant line-clamp-1">
                  2 Adults • Aarav (7y, Mild Asthmatic) • Dadi (68y)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('family-profile')}
              className="shrink-0 flex items-center justify-center gap-1.5 px-space-md py-2.5 bg-primary text-on-primary rounded-full font-label-md text-label-md hover:bg-primary-container transition-all active:scale-95 shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">tune</span>
              <span>Edit Sensitivity</span>
            </button>
          </div>
        </div>
      </section>

      {/* Dual-Language AI Quick Meteorological Insights */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter pb-space-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-stretch">
          <div className="lg:col-span-8 bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_16px_-4px_rgba(27,67,50,0.04)] flex flex-col justify-between gap-space-md">
            <div className="flex flex-col gap-space-sm">
              <div className="flex flex-wrap items-center justify-between gap-space-sm pb-space-xs">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-secondary-container/40 text-secondary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px]">psychology</span>
                  </span>
                  <span className="font-label-lg text-label-lg text-primary">
                    Meteorological Grounding &amp; Boundary Layer Physics
                  </span>
                </div>
                <div className="flex items-center bg-surface-container-low p-1 rounded-full text-on-surface-variant">
                  <button
                    type="button"
                    onClick={() => setInsightLang('en')}
                    className={`px-3 py-1 rounded-full font-label-sm text-label-sm transition-all ${
                      insightLang === 'en'
                        ? 'bg-surface-container-lowest text-primary font-bold shadow-sm'
                        : 'hover:text-on-surface'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setInsightLang('hi')}
                    className={`px-3 py-1 rounded-full font-label-sm text-label-sm transition-all ${
                      insightLang === 'hi'
                        ? 'bg-surface-container-lowest text-primary font-bold shadow-sm'
                        : 'hover:text-on-surface'
                    }`}
                  >
                    हिन्दी
                  </button>
                </div>
              </div>

              <h2 className="font-headline-sm text-headline-sm text-primary">
                &ldquo;Why is the 1:30 PM – 4:00 PM ventilation window safest today?&rdquo;
              </h2>

              {insightLang === 'en' ? (
                <div className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Winter morning temperature inversions lift progressively as midday insolation warms Bhopal&apos;s ground surface. The planetary boundary layer expands from 310m at dawn to over{' '}
                  <span className="text-primary font-semibold">1,200m by 1:30 PM</span>, dispersing dense PM2.5 particulates by{' '}
                  <span className="text-secondary font-semibold">38% relative to morning traffic hours</span>. This creates a clean atmospheric thermal window to purge stale indoor CO2 without letting in toxic road dust.
                </div>
              ) : (
                <div className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  भोपाल में सर्दियों की सुबह धुआं व धूल जमीन के पास घने कोहरे में कैद रहते हैं। दोपहर में धूप निकलने से सतह गर्म होती है और प्रदूषक वातावरण में 1,200 मीटर ऊंचाई तक फैल जाते हैं। सुबह के मुकाबले दोपहर 1:30 से 4:00 बजे धूल कण 38% कम होते हैं, इसलिए इस समय घर के उत्तर-मुखी दरवाजे-खिड़कियां खोलकर कार्बन डाइऑक्साइड बाहर निकालना सबसे सुरक्षित है।
                </div>
              )}

              {/* Live Ask BreathePlan AI Query Box */}
              <form onSubmit={handleAskBreathePlan} className="mt-2 pt-3 border-t border-surface-container flex flex-col gap-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={customQuestion}
                    onChange={(e) => setCustomQuestion(e.target.value)}
                    placeholder={
                      insightLang === 'hi'
                        ? 'परिवार की दिनचर्या या वायु गुणवत्ता के बारे में पूछें...'
                        : 'Ask BreathePlan AI about Aarav’s school walk, evening cooking, or HEPA settings...'
                    }
                    className="flex-1 bg-surface-container-low px-3.5 py-2 rounded-xl text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                  <button
                    type="submit"
                    disabled={aiLoading}
                    className="px-4 py-2 rounded-xl bg-primary-container text-on-primary hover:bg-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60 transition-all shrink-0"
                  >
                    <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                    <span>{aiLoading ? 'Analyzing...' : 'Ask BreathePlan AI'}</span>
                  </button>
                </div>
                {aiError && (
                  <div className="p-2.5 rounded-lg bg-error-container text-on-error-container text-body-sm font-medium">
                    {aiError}
                  </div>
                )}
                {aiResponse && (
                  <div className="p-3 rounded-xl bg-secondary-container/25 border border-secondary/20 text-body-sm text-primary leading-relaxed animate-fadeIn">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold block mb-1">
                      BreathePlan AI Personalized Guidance
                    </span>
                    {aiResponse}
                  </div>
                )}
              </form>
            </div>

            <div className="grid grid-cols-3 gap-space-sm pt-space-xs">
              <div className="flex flex-col bg-surface-container-low px-space-md py-2.5 rounded-lg">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Mixing Layer Height</span>
                <span className="font-headline-sm text-headline-sm text-primary tabular-nums">1,240 m</span>
                <span className="font-label-sm text-label-sm text-secondary">Peak dispersant</span>
              </div>
              <div className="flex flex-col bg-surface-container-low px-space-md py-2.5 rounded-lg">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Morning PM2.5 Peak</span>
                <span className="font-headline-sm text-headline-sm text-error tabular-nums">184 µg/m³</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">07:30 - 08:30 AM</span>
              </div>
              <div className="flex flex-col bg-surface-container-low px-space-md py-2.5 rounded-lg">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Wind Dispersion</span>
                <span className="font-headline-sm text-headline-sm text-secondary tabular-nums">9.2 km/h</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">North-Westerly</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-primary text-on-primary p-space-lg rounded-xl shadow-[0_4px_20px_-4px_rgba(27,67,50,0.12)] flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-secondary/20 blur-2xl pointer-events-none" />
            <div className="flex flex-col gap-space-sm relative z-10">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-secondary/20 text-secondary-fixed font-label-md text-label-md uppercase tracking-wider">
                  Aarav&apos;s Care Plan
                </span>
                <span className="material-symbols-outlined text-[20px] text-secondary-fixed">medical_services</span>
              </div>
              <h3 className="font-headline-md text-headline-md leading-tight text-on-primary">
                Mild Asthma Alert: Keep Reliever Inhaler in School Bag
              </h3>
              <p className="font-body-sm text-body-sm text-on-primary-container leading-relaxed">
                Cold morning air + PM2.5 of 182 µg/m³ near Link Road #1 triggers bronchial reactivity in pediatric airways. Pre-school warm water steam recommended.
              </p>
            </div>
            <div className="pt-space-md relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary-fixed text-[20px]">check_circle</span>
                <span className="font-label-md text-label-md text-on-primary">Van driver notified</span>
              </div>
              <span className="font-label-sm text-label-sm text-on-primary-container">Auto-logged</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive AI Daily Schedule (Timeline) */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter pb-space-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-sm mb-space-md">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
              <span className="font-label-md text-label-md text-secondary uppercase tracking-widest">
                Chronobiological Routine
              </span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight">
              Today&apos;s Circadian Clean-Air Chronology
            </h2>
          </div>

          <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-full">
            {[
              { id: 'all' as const, label: 'Full Day' },
              { id: 'morning' as const, label: 'Morning' },
              { id: 'midday' as const, label: 'Ventilation' },
              { id: 'evening' as const, label: 'Evening' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivePeriod(tab.id)}
                className={`px-3.5 py-1.5 rounded-full font-label-md text-label-md transition-all ${
                  activePeriod === tab.id
                    ? 'bg-primary-container text-on-primary shadow-sm font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative flex flex-col gap-space-md">
          {visibleTimeline.map((node) => (
            <div
              key={node.id}
              className={`group p-space-lg rounded-xl transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md ${
                node.highlight
                  ? 'bg-secondary-container/20 shadow-[0_2px_14px_rgba(0,108,72,0.06)] hover:shadow-[0_8px_24px_rgba(0,108,72,0.1)]'
                  : 'bg-surface-container-lowest shadow-[0_2px_12px_rgba(27,67,50,0.03)] hover:shadow-[0_8px_24px_rgba(27,67,50,0.08)]'
              }`}
            >
              <div className="flex items-start gap-space-md">
                <div className="w-28 shrink-0 flex flex-col items-start">
                  <span
                    className={`font-headline-sm text-headline-sm tracking-tight font-bold ${
                      node.highlight ? 'text-secondary' : 'text-primary'
                    }`}
                  >
                    {node.time}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-label-sm text-label-sm px-2 py-0.5 rounded-full mt-1 ${
                      node.highlight
                        ? 'text-on-secondary-container bg-secondary-container font-semibold'
                        : 'text-on-surface-variant bg-surface-container'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[13px] ${node.tagColor}`}>
                      {node.tagIcon}
                    </span>
                    {node.tag}
                  </span>
                </div>
                <div className="flex flex-col gap-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-headline-sm text-headline-sm ${
                        node.highlight ? 'text-secondary' : 'text-primary'
                      }`}
                    >
                      {node.title}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${node.badgeClass}`}>
                      {node.badge}
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">{node.desc}</p>
                </div>
              </div>

              <div className="flex items-center gap-space-sm self-end md:self-center shrink-0">
                {node.actionType === 'purifier' && (
                  <button
                    type="button"
                    onClick={() => {
                      setPurifierAuto((v) => !v);
                      onShowToast(!purifierAuto ? 'Bedroom HEPA set to Auto Mode.' : 'Bedroom HEPA switched to Manual.');
                    }}
                    className={`px-4 py-2 rounded-full font-label-md text-label-md transition-all flex items-center gap-1.5 ${
                      purifierAuto
                        ? 'bg-secondary-container/40 text-on-secondary-container hover:bg-secondary-container'
                        : 'bg-surface-container-low text-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">air</span>
                    <span>{purifierAuto ? 'Purifier Set Auto' : 'Set Purifier Auto'}</span>
                  </button>
                )}
                {node.actionType === 'mask' && (
                  <span className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md">
                    <span className="material-symbols-outlined text-[16px] text-secondary">masks</span>
                    N95 Mask Packed
                  </span>
                )}
                {node.actionType === 'timer' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (timerSeconds !== null) {
                        setTimerSeconds(null);
                        onShowToast('Aeration window timer cancelled.');
                      } else {
                        setTimerSeconds(45 * 60);
                        onShowToast('45-minute Natural Aeration Timer started.');
                      }
                    }}
                    className="px-4 py-2 rounded-full font-label-md text-label-md bg-secondary text-on-secondary hover:bg-on-secondary-container transition-all flex items-center gap-1.5 shadow-sm tabular-nums"
                  >
                    <span className="material-symbols-outlined text-[18px]">timer</span>
                    <span>{timerSeconds !== null ? `Active: ${formatTimer(timerSeconds)}` : 'Set 45m Timer'}</span>
                  </button>
                )}
                {node.actionType === 'clubhouse' && (
                  <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md">
                    <span className="material-symbols-outlined text-[18px] text-primary">meeting_room</span>
                    Clubhouse Booked
                  </span>
                )}
                {node.actionType === 'night' && (
                  <button
                    type="button"
                    onClick={() => {
                      setNightModeActive((v) => !v);
                      onShowToast(!nightModeActive ? 'Night Decontamination Mode triggered.' : 'Night Mode paused.');
                    }}
                    className={`px-4 py-2 rounded-full font-label-md text-label-md transition-all flex items-center gap-1.5 ${
                      nightModeActive
                        ? 'bg-secondary text-on-secondary'
                        : 'bg-primary text-on-primary hover:bg-primary-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">bedtime</span>
                    <span>{nightModeActive ? 'Night Mode Active' : 'Trigger Night Mode'}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Household Micro-Pollutant Diagnostics */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter pb-space-xl">
        <div className="flex flex-col gap-1 mb-space-md">
          <span className="font-label-md text-label-md text-secondary uppercase tracking-widest">
            Indoor Source Mitigation
          </span>
          <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight">
            Household Micro-Pollutant Diagnostics &amp; Action Cards
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Outdoor air is only half the battle. Mitigate high indoor VOCs and ultra-fine particulates generated during everyday chores.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
          {/* Card 1 */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_16px_rgba(27,67,50,0.04)] flex flex-col justify-between hover:-translate-y-1 transition-transform">
            <div className="flex flex-col gap-space-sm">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-xl bg-secondary-container/40 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">mop</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                  92% Dust Prevention
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-primary">Dry Sweeping vs Wet Mopping</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Traditional broom sweeping re-suspends settled crystalline silica dust into breathing height for up to 3 hours, triggering Aarav&apos;s morning sneezes.
              </p>
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-1.5 mt-space-xs">
                <span className="font-label-md text-label-md text-primary font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-secondary">check_circle</span>
                  Family Directive:
                </span>
                <span className="font-body-sm text-body-sm text-on-surface">
                  Instruct domestic help to switch to damp micro-fiber mop only. Add 2 drops of neem or pine extract rather than harsh ammonia.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDiagnostics((d) => ({ ...d, wetMopping: !d.wetMopping }))}
              className="pt-space-md flex items-center justify-between w-full text-left"
            >
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Status: {diagnostics.wetMopping ? 'Implemented' : 'Paused'}
              </span>
              <span
                className={`material-symbols-outlined text-[24px] ${
                  diagnostics.wetMopping ? 'text-secondary' : 'text-outline'
                }`}
              >
                {diagnostics.wetMopping ? 'toggle_on' : 'toggle_off'}
              </span>
            </button>
          </div>

          {/* Card 2 */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_16px_rgba(27,67,50,0.04)] flex flex-col justify-between hover:-translate-y-1 transition-transform">
            <div className="flex flex-col gap-space-sm">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-xl bg-tertiary-fixed text-tertiary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">skillet</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-tertiary-container/30 text-on-tertiary-container font-label-sm text-label-sm font-semibold">
                  PM2.5 Spike: 450+ µg
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-primary">Cooking Tadka &amp; Oil Aerosols</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Mustard oil tadka and deep frying generate dense ultrafine aerosols. Unventilated cooking fumes cause acute nighttime coughing in elderly members.
              </p>
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-1.5 mt-space-xs">
                <span className="font-label-md text-label-md text-primary font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-secondary">check_circle</span>
                  Family Directive:
                </span>
                <span className="font-body-sm text-body-sm text-on-surface">
                  Run kitchen exhaust chimney at Speed 3 starting 2 minutes prior to flame. Keep sliding door between kitchen &amp; living hall sealed.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDiagnostics((d) => ({ ...d, smartChimney: !d.smartChimney }))}
              className="pt-space-md flex items-center justify-between w-full text-left"
            >
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {diagnostics.smartChimney ? 'Smart Chimney Linked' : 'Manual Chimney'}
              </span>
              <span
                className={`material-symbols-outlined text-[24px] ${
                  diagnostics.smartChimney ? 'text-secondary' : 'text-outline'
                }`}
              >
                {diagnostics.smartChimney ? 'toggle_on' : 'toggle_off'}
              </span>
            </button>
          </div>

          {/* Card 3 */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_16px_rgba(27,67,50,0.04)] flex flex-col justify-between hover:-translate-y-1 transition-transform">
            <div className="flex flex-col gap-space-sm">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-xl bg-error-container text-error flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">local_fire_department</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold">
                  High Benzene &amp; Carbon
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-primary">Puja Incense &amp; Agarbatti</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Burning charcoal incense sticks produces particulate counts equivalent to 4-5 cigarettes in enclosed mandir alcoves, directly aggravating Dadi&apos;s bronchi.
              </p>
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-1.5 mt-space-xs">
                <span className="font-label-md text-label-md text-primary font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-secondary">check_circle</span>
                  Family Directive:
                </span>
                <span className="font-body-sm text-body-sm text-on-surface">
                  Adopt smokeless organic cow-dung dhoop or ultrasonic floral essential oil mist diffusers (Gulab/Chandan) during morning prayers.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDiagnostics((d) => ({ ...d, diffuserSwapped: !d.diffuserSwapped }))}
              className="pt-space-md flex items-center justify-between w-full text-left"
            >
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {diagnostics.diffuserSwapped ? 'Diffuser Swapped' : 'Standard Incense'}
              </span>
              <span
                className={`material-symbols-outlined text-[24px] ${
                  diagnostics.diffuserSwapped ? 'text-secondary' : 'text-outline'
                }`}
              >
                {diagnostics.diffuserSwapped ? 'toggle_on' : 'toggle_off'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Smart Travel & Low-Emission Commute Planner */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter pb-space-xl">
        <div className="bg-surface-container-lowest p-space-xl rounded-xl shadow-[0_6px_24px_rgba(27,67,50,0.05)] flex flex-col gap-space-lg">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
            <div>
              <span className="font-label-md text-label-md text-secondary uppercase tracking-widest">
                Commute Exposure Modeler
              </span>
              <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight">
                Smart Travel: Arera Colony E-5 to MP Nagar Zone 1
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Daily commute accounts for 42% of a Bhopal commuter&apos;s total respiratory load. Compare transit options.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 bg-secondary-container/60 text-on-secondary-container px-space-md py-2.5 rounded-full font-label-md text-label-md font-semibold shrink-0">
              <span className="material-symbols-outlined text-[20px] text-secondary">electric_bolt</span>
              <span>AI Low-Emission Pick: Bhopal Metro / AC Electric Bus</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md items-stretch">
            {/* Bike */}
            <div className="bg-surface-container-low p-space-md rounded-xl flex flex-col justify-between">
              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center justify-between">
                  <span className="font-headline-sm text-headline-sm text-primary flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[20px] text-error">two_wheeler</span>
                    Open Scooter / Bike
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold">
                    Worst Route Exposure
                  </span>
                </div>
                <div className="my-space-sm flex flex-col">
                  <span className="font-display-lg text-[32px] leading-tight text-error font-bold">110 µg</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Est. Inhaled Particulates / 22 min
                  </span>
                </div>
                <ul className="flex flex-col gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
                  <li className="flex items-center gap-1.5 text-error">
                    <span className="material-symbols-outlined text-[16px]">close</span> Direct exhaust ingestion at Chetak Bridge
                  </li>
                  <li className="flex items-center gap-1.5 text-error">
                    <span className="material-symbols-outlined text-[16px]">close</span> High resuspension of road silica dust
                  </li>
                  <li className="flex items-center gap-1.5 text-on-surface">
                    <span className="material-symbols-outlined text-[16px] text-secondary">check</span> Fastest door-to-door transit
                  </li>
                </ul>
              </div>
              <div className="mt-space-md pt-space-xs">
                <span className="font-label-sm text-label-sm text-error font-semibold">Not advised for Aarav / Dadi</span>
              </div>
            </div>

            {/* Electric Bus */}
            <div className="bg-primary text-on-primary p-space-md rounded-xl flex flex-col justify-between shadow-[0_8px_20px_-4px_rgba(27,67,50,0.2)] relative overflow-hidden ring-2 ring-secondary">
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-secondary-fixed/20 blur-xl pointer-events-none" />
              <div className="flex flex-col gap-space-xs relative z-10">
                <div className="flex items-center justify-between">
                  <span className="font-headline-sm text-headline-sm text-on-primary flex items-center gap-1.5 font-bold">
                    <span className="material-symbols-outlined text-[20px] text-secondary-fixed">directions_bus</span>
                    Electric Bus (Rt 204)
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
                    Best Choice
                  </span>
                </div>
                <div className="my-space-sm flex flex-col">
                  <span className="font-display-lg text-[32px] leading-tight text-secondary-fixed font-bold">28 µg</span>
                  <span className="font-label-sm text-label-sm text-on-primary-container">
                    Est. Inhaled Particulates (-74% vs Bike)
                  </span>
                </div>
                <ul className="flex flex-col gap-1.5 font-body-sm text-body-sm text-on-primary-container">
                  <li className="flex items-center gap-1.5 text-secondary-fixed">
                    <span className="material-symbols-outlined text-[16px]">check_circle</span> Zero tailpipe emissions generated
                  </li>
                  <li className="flex items-center gap-1.5 text-secondary-fixed">
                    <span className="material-symbols-outlined text-[16px]">check_circle</span> Sealed cabin with dust pre-filtration
                  </li>
                  <li className="flex items-center gap-1.5 text-on-primary">
                    <span className="material-symbols-outlined text-[16px] text-secondary-fixed">schedule</span> Departs Arera Boarding every 8 mins
                  </li>
                </ul>
              </div>
              <div className="mt-space-md pt-space-xs relative z-10">
                <button
                  type="button"
                  onClick={() => setShowBusModal(true)}
                  className="w-full py-2 bg-secondary-container text-on-secondary-container rounded-full font-label-md text-label-md font-bold hover:bg-secondary-fixed transition-colors"
                >
                  View Bus Schedule
                </button>
              </div>
            </div>

            {/* Carpool */}
            <div className="bg-surface-container-low p-space-md rounded-xl flex flex-col justify-between">
              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center justify-between">
                  <span className="font-headline-sm text-headline-sm text-primary flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[20px] text-secondary">directions_car</span>
                    Carpool + HEPA Cabin
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm font-semibold">
                    Low Inhalation
                  </span>
                </div>
                <div className="my-space-sm flex flex-col">
                  <span className="font-display-lg text-[32px] leading-tight text-primary font-bold">36 µg</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Est. Inhaled Particulates / Cabin Recirc
                  </span>
                </div>
                <ul className="flex flex-col gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
                  <li className="flex items-center gap-1.5 text-secondary">
                    <span className="material-symbols-outlined text-[16px]">check</span> Cabin HEPA catches 99% fine soot
                  </li>
                  <li className="flex items-center gap-1.5 text-tertiary">
                    <span className="material-symbols-outlined text-[16px]">warning</span> High carbon footprint if single occupant
                  </li>
                  <li className="flex items-center gap-1.5 text-on-surface">
                    <span className="material-symbols-outlined text-[16px] text-secondary">check</span> Controlled thermal temperature
                  </li>
                </ul>
              </div>
              <div className="mt-space-md pt-space-xs">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
                  Activate AC Recirculation Mode
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Society Sync Banner */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter pb-space-lg">
        <div className="bg-surface-container-high/60 p-space-md rounded-xl flex flex-col sm:flex-row items-center justify-between gap-space-md">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary text-[24px]">groups</span>
            <div>
              <span className="font-label-md text-label-md text-primary font-bold block">
                Arera Colony Green Cluster Synced
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                142 households in Ward 48 are currently following the 1:30 PM Solar Aeration Window.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="px-4 py-2 rounded-full bg-surface-container-lowest text-primary font-label-md text-label-md font-semibold hover:bg-surface-container transition-colors shadow-sm shrink-0"
          >
            Open Community Action Board →
          </button>
        </div>
      </section>

      {/* Bus Schedule Modal */}
      {showBusModal && (
        <div className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-space-lg shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-headline-sm text-headline-sm text-primary font-bold">
                BCLL AC Electric Bus • Route 204
              </h3>
              <button
                type="button"
                onClick={() => setShowBusModal(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-3">
              Arera E-5 Boarding Stop → 10 No. Market → Board Office → MP Nagar Zone 1
            </p>
            <div className="flex flex-col gap-2">
              {['11:44 AM (On Time • Cabin AQI 34)', '11:52 AM (AC EV-09)', '12:00 PM (AC EV-12)', '12:08 PM (AC EV-04)'].map(
                (slot) => (
                  <div key={slot} className="bg-surface-container-low px-3 py-2 rounded-lg font-label-md text-label-md text-primary flex items-center justify-between">
                    <span>{slot}</span>
                    <span className="text-secondary font-bold text-[11px]">HEPA Filtered</span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

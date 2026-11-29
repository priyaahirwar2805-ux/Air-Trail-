import React, { useState } from 'react';
import { IMAGES } from '../../data/mockBhopalData';
import { Language, ViewId } from '../../types/breathewise';
import { downloadTextFile } from '../../utils/exportUtils';
import { SafeImage } from '../SafeImage';

interface AirViewDashboardProps {
  language: Language;
  onNavigate: (view: ViewId) => void;
  onShowToast: (msg: string) => void;
  onQuickDustSubmit: (payload: { location: string; sourceType: string; description: string }) => void;
}

const LOCAL_SENSORS = [
  { id: 'MPPCB-04', name: 'Paryavaran Parisar BAM-1020', aqi: 168, pm25: 84, pm10: 142, status: 'Calibrated Reference' },
  { id: 'BPL-048-A', name: '10 No. Market Corridor Node', aqi: 174, pm25: 88, pm10: 164, status: 'Active Misting Zone' },
  { id: 'BPL-046-S', name: 'Shahpura Lakefront North', aqi: 142, pm25: 68, pm10: 118, status: 'Lake Moisture Effect' },
  { id: 'BPL-048-E7', name: 'Arera E-7 Gulmohar Gate', aqi: 159, pm25: 76, pm10: 131, status: 'Society Mesh' },
  { id: 'BPL-TTN-1', name: 'TT Nagar Link Road #1', aqi: 192, pm25: 98, pm10: 186, status: 'Morning Traffic Peak' },
  { id: 'BPL-MPN-Z1', name: 'MP Nagar Zone 1 Transit', aqi: 185, pm25: 92, pm10: 176, status: 'Commercial Corridor' },
  { id: 'BPL-KOLAR-2', name: 'Kolar Road Bridge', aqi: 179, pm25: 89, pm10: 169, status: 'Active Construction' },
  { id: 'BPL-HAB-4', name: 'Rani Kamalapati Hub', aqi: 165, pm25: 81, pm10: 146, status: 'Metro Corridor' },
];

export const AirViewDashboard: React.FC<AirViewDashboardProps> = ({
  language,
  onNavigate,
  onShowToast,
  onQuickDustSubmit,
}) => {
  const [isStaleSimulated, setIsStaleSimulated] = useState(false);
  const [doneActions, setDoneActions] = useState<Record<string, boolean>>({});
  const [showDustModal, setShowDustModal] = useState(false);
  const [showSensorsModal, setShowSensorsModal] = useState(false);
  const [showMethodologyModal, setShowMethodologyModal] = useState(false);

  const [dustLocation, setDustLocation] = useState('');
  const [dustSource, setDustSource] = useState('road_dust');
  const [dustDesc, setDustDesc] = useState('');

  const currentAqi = isStaleSimulated ? 172 : 168;
  const strokeDashoffset = isStaleSimulated ? 128 : 132;

  const toggleTelemetrySim = () => {
    const next = !isStaleSimulated;
    setIsStaleSimulated(next);
    if (next) {
      onShowToast('Simulating delayed transmission (>68m stale data). Backup mesh engaged.');
    } else {
      onShowToast('Restored calibrated live feed from Paryavaran Parisar Station.');
    }
  };

  const handleDownloadAudit = () => {
    const auditReport = [
      'BREATHEWISE BHOPAL PILOT — DAILY AIR QUALITY AUDIT (MPPCB STANDARD)',
      'Generated: 11:32 AM IST • Station: Paryavaran Parisar (CAAQMS-04)',
      `Current AQI (NAQI): ${currentAqi} (Unhealthy for Sensitive Groups)`,
      'PM2.5: 84 µg/m³ | PM10: 142 µg/m³ | Temp: 26°C | RH: 48% | Wind: 6 km/h NW',
      'Recommended Natural Aeration Window: 1:30 PM – 4:00 PM (Est. AQI ~128)',
      'Calibration: Nightly zero-drift check 03:00 AM IST against BAM-1020 reference.',
    ].join('\n');
    downloadTextFile('BreatheWise-Bhopal-Daily-Air-Audit.txt', auditReport);
    onShowToast('Daily Air Audit report downloaded successfully.');
  };

  const handleDustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dustLocation.trim()) return;
    onQuickDustSubmit({
      location: dustLocation.trim(),
      sourceType: dustSource,
      description: dustDesc.trim(),
    });
    setDustLocation('');
    setDustDesc('');
    setShowDustModal(false);
  };

  const toggleAction = (key: string, label: string) => {
    setDoneActions((prev) => {
      const next = !prev[key];
      onShowToast(next ? `${label} marked active.` : `${label} reset.`);
      return { ...prev, [key]: next };
    });
  };

  return (
    <div className="relative w-full max-w-[1280px] mx-auto px-gutter pb-space-xl">
      {/* Top Spatial Anchor & Ambient Glow */}
      <div className="absolute -top-12 left-1/4 w-96 h-96 bg-secondary-container/20 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-48 right-10 w-80 h-80 bg-tertiary-fixed/15 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* 1. Station & Data Integrity Banner */}
      <section className="w-full pt-space-lg mb-space-lg">
        <div className="bg-surface-container-lowest shadow-sm rounded-xl p-space-md md:p-space-lg flex flex-col lg:flex-row lg:items-center justify-between gap-space-md relative overflow-hidden">
          <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-secondary to-primary-container" />
          <div className="flex flex-col gap-1.5 pl-space-xs">
            <div className="flex flex-wrap items-center gap-space-xs md:gap-space-sm">
              <span className="inline-flex items-center gap-1.5 bg-secondary-container/40 text-on-secondary-container px-2.5 py-1 rounded-full font-label-md text-label-md font-semibold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                {isStaleSimulated
                  ? 'Backup Mesh Active • Primary Feed Delayed'
                  : 'Live Continuous Feed • Calibrated Beta Sensor'}
              </span>
              <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low px-2 py-1 rounded-full">
                <span className="material-symbols-outlined text-[15px] text-secondary">verified</span>
                MPPCB / CPCB Open Mesh
              </span>
              <span className="text-on-surface-variant font-label-sm text-label-sm hidden sm:inline">•</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px]">update</span>
                {isStaleSimulated ? '68 min ago (Fallback)' : '14 min ago (11:32 AM IST)'}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-1">
              <span className="material-symbols-outlined text-secondary text-[22px]">sensors</span>
              <h2 className="font-headline-sm text-headline-sm text-primary tracking-tight">
                Paryavaran Parisar, E-5 Arera Colony, Bhopal
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-body-sm text-body-sm text-on-surface-variant">
              <span className="flex items-center gap-1 font-medium text-primary">
                <span className="material-symbols-outlined text-[16px] text-secondary">near_me</span>
                1.2 km from your home
              </span>
              <span className="text-outline-variant">•</span>
              <span>Continuous Ambient Air Monitoring Station (CAAQMS-04)</span>
              <span className="text-outline-variant">•</span>
              <span className="text-on-surface-variant font-label-sm text-label-sm">
                Auto-alerts stale telemetry if &gt;60m
              </span>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-space-xs self-start lg:self-center shrink-0">
            <button
              type="button"
              onClick={toggleTelemetrySim}
              className="group flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container-high px-3 py-2 rounded-lg font-label-md text-label-md text-on-surface transition-all"
            >
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant group-hover:rotate-180 transition-transform">
                autorenew
              </span>
              <span>{isStaleSimulated ? 'Reset to Live Feed' : 'Simulate Latency'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadAudit}
              className="flex items-center gap-1.5 bg-primary-container text-on-primary hover:bg-primary px-3.5 py-2 rounded-lg font-label-md text-label-md shadow-sm transition-all"
            >
              <span className="material-symbols-outlined text-[18px] text-secondary-fixed">download</span>
              <span>Daily Air Audit PDF</span>
            </button>
          </div>
        </div>

        {isStaleSimulated && (
          <div className="mt-2 bg-error-container text-on-error-container p-3 rounded-lg flex items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-error">warning</span>
              <span className="font-body-sm text-body-sm font-semibold">
                Simulated Stale Feed: Last sync &gt; 68 minutes ago. System falling back to Arera Ward 46 Backup Mesh Sensor.
              </span>
            </div>
            <button
              type="button"
              onClick={toggleTelemetrySim}
              className="text-error font-label-md text-label-md underline hover:opacity-80 shrink-0"
            >
              Reset to Live Feed
            </button>
          </div>
        )}
      </section>

      {/* 2. Primary Air Intelligence Hero: Asymmetric Sculpted Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-md lg:gap-space-lg mb-space-lg items-stretch">
        {/* Massive Sculpted AQI Card (7 Columns) */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-space-lg md:p-space-xl shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-16 -bottom-16 w-72 h-72 rounded-full bg-tertiary-fixed/20 blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between gap-space-sm mb-space-md flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-tertiary-container" />
              <span className="font-label-md text-label-md tracking-wider uppercase text-on-surface-variant font-semibold">
                {language === 'hi'
                  ? 'वास्तविक समय वायु • भोपाल दक्षिण'
                  : 'Real-Time Atmosphere • Bhopal South'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 bg-surface-container-low px-3 py-1 rounded-full text-on-tertiary-container font-label-sm text-label-sm font-medium">
              <span className="material-symbols-outlined text-[16px] text-tertiary-container">translate</span>
              <span>मध्यम / संवेदनशील वर्ग ध्यान दें</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md my-space-xs">
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="font-display-lg text-display-lg text-primary tracking-tight font-extrabold tabular-nums">
                  {currentAqi}
                </span>
                <span className="font-headline-sm text-headline-sm text-on-surface-variant font-medium">AQI</span>
                <span className="inline-flex items-center ml-2 text-tertiary-container bg-tertiary-fixed/40 px-2 py-0.5 rounded font-label-sm text-label-sm font-semibold">
                  NAQI Scale
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#c4a24c] inline-block shadow-sm" />
                <span className="font-headline-md text-headline-md text-primary font-bold">
                  {language === 'hi'
                    ? 'संवेदनशील समूहों के लिए अस्वास्थ्यकर'
                    : 'Unhealthy for Sensitive Groups'}
                </span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-md">
                {language === 'hi'
                  ? 'टीटी नगर / अरेरा बेसिन में शीतकालीन तापीय परत वाहनों और सड़क की धूल के सूक्ष्म कणों को रोक रही है।'
                  : 'Winter inversion layer trapping fine vehicular and road-dust particulates in TT Nagar / Arera Basin.'}
              </p>
            </div>

            {/* Circular Gauge Representation (SVG) */}
            <div className="relative w-36 h-36 shrink-0 self-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  className="text-surface-container-high"
                  cx="60"
                  cy="60"
                  fill="transparent"
                  r="48"
                  stroke="currentColor"
                  strokeWidth="10"
                />
                <circle
                  className="transition-all duration-700"
                  cx="60"
                  cy="60"
                  fill="transparent"
                  r="48"
                  stroke="#c4a24c"
                  strokeDasharray="301.6"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  strokeWidth="10"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="material-symbols-outlined text-[24px] text-tertiary-container">air</span>
                <span className="font-label-sm text-label-sm uppercase font-bold text-on-surface-variant mt-0.5">
                  PM2.5 Dominant
                </span>
              </div>
            </div>
          </div>

          {/* Multi-Metric Sensor Pod Microgrid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm pt-space-md mt-space-md bg-surface-container-low/60 rounded-xl p-space-sm">
            <div className="p-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase font-medium">
                PM 2.5
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-headline-sm text-headline-sm font-bold text-primary tabular-nums">84</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">µg/m³</span>
              </div>
              <span className="font-label-sm text-label-sm text-tertiary font-medium">3.4x WHO Limit</span>
            </div>
            <div className="p-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase font-medium">
                PM 10
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-headline-sm text-headline-sm font-bold text-primary tabular-nums">142</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">µg/m³</span>
              </div>
              <span className="font-label-sm text-label-sm text-secondary font-medium">Dust Coarse</span>
            </div>
            <div className="p-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase font-medium">
                Temp &amp; Humidity
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-headline-sm text-headline-sm font-bold text-primary tabular-nums">26°C</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">/ 48%</span>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant">Dew Pt 14°C</span>
            </div>
            <div className="p-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase font-medium">
                Local Wind
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-headline-sm text-headline-sm font-bold text-primary tabular-nums">6</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">km/h NW</span>
              </div>
              <span className="font-label-sm text-label-sm text-tertiary-container font-medium">
                Surface Inversion
              </span>
            </div>
          </div>

          {/* Plain Language Health Translation Box */}
          <div className="mt-space-md p-space-md rounded-xl bg-surface-container-high/60 flex items-start gap-space-sm">
            <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-[18px]">medical_services</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-label-md text-label-md text-primary font-bold">Health Guidance for Today</span>
                <span className="font-label-sm text-label-sm text-secondary font-semibold bg-secondary-container/60 px-2 py-0.5 rounded-full">
                  School &amp; Senior Guard
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface">
                Children, elders, and residents with asthma should avoid vigorous outdoor sports between{' '}
                <span className="font-bold text-primary">6:00 AM – 9:30 AM</span> when boundary air is thickest.
              </p>
              <p className="font-label-sm text-label-sm text-on-surface-variant mt-1 italic">
                &ldquo;संवेदनशील व्यक्तियों के लिए सुबह के समय बाहर व्यायाम सीमित रखें और दोपहर को खुली धूप में वॉक करें।&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* Right Visual & Context Pod (5 Columns) */}
        <div className="lg:col-span-5 flex flex-col gap-space-md justify-between">
          <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col justify-between overflow-hidden relative">
            <div className="flex items-center justify-between mb-space-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">map</span>
                <h3 className="font-headline-sm text-headline-sm text-primary">Micro-Zone Air Mosaic</h3>
              </div>
              <span className="font-label-sm text-label-sm bg-surface-container px-2 py-0.5 rounded text-on-surface-variant font-medium">
                South Bhopal Basin
              </span>
            </div>

            <div className="w-full h-44 rounded-xl bg-surface-container relative overflow-hidden shadow-inner">
              <SafeImage
                src={IMAGES.airviewMap}
                alt="South Bhopal Micro-Zone Air Mosaic"
                className="absolute inset-0 w-full h-full object-cover"
                fallbackIcon="map"
                fallbackLabel="South Bhopal Basin Telemetry Grid"
              />
              <div className="absolute inset-0 bg-primary/20 backdrop-brightness-95" />
              <div className="absolute top-2.5 left-2.5 bg-surface-container-lowest/90 backdrop-blur-md px-2.5 py-1.5 rounded-lg shadow-sm">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-secondary" />
                  <span className="font-label-sm text-label-sm font-bold text-primary">
                    E-5 Station: {currentAqi} AQI
                  </span>
                </div>
              </div>
              <div className="absolute bottom-3 right-3 bg-surface-container-lowest/90 backdrop-blur-md px-2.5 py-1 rounded-lg shadow-sm">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-secondary-fixed-dim" />
                  <span className="font-label-sm text-label-sm text-on-surface">Shahpura Lake: 142 AQI</span>
                </div>
              </div>
              <div className="absolute top-3 right-3 bg-surface-container-lowest/90 backdrop-blur-md px-2 py-0.5 rounded text-primary font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-[14px] align-middle text-secondary">wind_power</span> 6 km/h NW
              </div>
            </div>

            <div className="mt-space-sm flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
              <span>Shahpura &amp; 10 No. Market micro-corridor</span>
              <button
                type="button"
                onClick={() => setShowSensorsModal(true)}
                className="font-label-sm text-label-sm text-secondary font-bold hover:underline flex items-center gap-0.5"
              >
                Explore 8 Local Sensors <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            </div>
          </div>

          <div className="bg-surface-container-high/40 rounded-2xl p-space-md flex items-center gap-space-md shadow-sm">
            <div className="w-14 h-14 rounded-xl bg-secondary-container/50 flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-[30px]">water_ec</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-secondary font-bold uppercase tracking-wider">
                Shahpura Lake Microclimate
              </span>
              <span className="font-headline-sm text-headline-sm text-primary font-bold">Lake Breeze Effect Active</span>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                Lakefront moisture reduces ambient airborne PM10 by ~18% compared to main link transit roads.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 24-Hour Predictive & Historical Diurnal Trend Chart */}
      <section className="w-full bg-surface-container-lowest rounded-2xl p-space-md md:p-space-xl shadow-sm mb-space-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm mb-space-md">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[22px]">show_chart</span>
              <h3 className="font-headline-md text-headline-md text-primary font-bold">
                Diurnal Winter Smog Curve (Today &amp; Forecast)
              </h3>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              Bhopal winter atmospheric dynamics: Morning thermal inversion, afternoon solar mixing clearance, and evening transit rebound.
            </p>
          </div>

          <div className="bg-secondary-container/50 text-on-secondary-container px-3.5 py-2 rounded-xl flex items-center gap-2 self-start md:self-center">
            <span className="material-symbols-outlined text-[20px] text-secondary">window</span>
            <div>
              <span className="font-label-sm text-label-sm uppercase font-bold tracking-wider block">
                Recommended Aeration
              </span>
              <span className="font-label-md text-label-md font-bold">1:30 PM – 4:00 PM (Best AQI ~128)</span>
            </div>
          </div>
        </div>

        <div className="w-full h-56 md:h-64 relative mt-space-md">
          <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 800 200">
            <defs>
              <linearGradient id="curveGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#c4a24c" stopOpacity="0.25" />
                <stop offset="70%" stopColor="#92f7c3" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#92f7c3" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="safeWindowHatch" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#006c48" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#006c48" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <rect fill="url(#safeWindowHatch)" height="170" rx="8" width="125" x="375" y="10" />
            <line stroke="#006c48" strokeDasharray="3,3" strokeWidth="1.5" x1="375" x2="375" y1="10" y2="180" />
            <line stroke="#006c48" strokeDasharray="3,3" strokeWidth="1.5" x1="500" x2="500" y1="10" y2="180" />
            <text fill="#006c48" fontFamily="Space Grotesk" fontSize="10" fontWeight="700" textAnchor="middle" x="437" y="28">
              SAFE NATURAL AIRING
            </text>
            <line stroke="#d9e3f9" strokeDasharray="4,4" strokeWidth="1" x1="0" x2="800" y1="40" y2="40" />
            <text fill="#717973" fontFamily="Space Grotesk" fontSize="9" x="5" y="38">
              200 Very Unhealthy
            </text>
            <line stroke="#d9e3f9" strokeDasharray="4,4" strokeWidth="1" x1="0" x2="800" y1="90" y2="90" />
            <text fill="#717973" fontFamily="Space Grotesk" fontSize="9" x="5" y="88">
              150 Moderate / Sensitive
            </text>
            <line stroke="#d9e3f9" strokeDasharray="4,4" strokeWidth="1" x1="0" x2="800" y1="150" y2="150" />
            <text fill="#717973" fontFamily="Space Grotesk" fontSize="9" x="5" y="148">
              100 Satisfactory
            </text>
            <path
              d="M 0,45 C 70,30 110,35 150,55 C 220,95 280,125 350,135 C 410,145 470,140 540,110 C 620,80 700,60 800,75 L 800,180 L 0,180 Z"
              fill="url(#curveGradient)"
            />
            <path
              d="M 0,45 C 70,30 110,35 150,55 C 220,95 280,125 350,135 C 410,145 470,140 540,110 C 620,80 700,60 800,75"
              fill="none"
              stroke="#1b4332"
              strokeLinecap="round"
              strokeWidth="3"
            />
            <circle cx="80" cy="34" fill="#ba1a1a" r="5" />
            <text fill="#ba1a1a" fontFamily="Space Grotesk" fontSize="11" fontWeight="700" textAnchor="middle" x="80" y="24">
              194 Peak (7:30 AM)
            </text>
            <circle cx="280" cy="120" fill="#012d1d" r="7" />
            <circle cx="280" cy="120" fill="#ffffff" r="3" />
            <text fill="#012d1d" fontFamily="Space Grotesk" fontSize="11" fontWeight="700" textAnchor="middle" x="280" y="110">
              Now: {currentAqi} AQI
            </text>
            <circle cx="437" cy="142" fill="#006c48" r="5" />
            <text fill="#006c48" fontFamily="Space Grotesk" fontSize="11" fontWeight="700" textAnchor="middle" x="437" y="160">
              128 (2:30 PM)
            </text>
            <circle cx="670" cy="65" fill="#4c3900" r="5" />
            <text fill="#4c3900" fontFamily="Space Grotesk" fontSize="11" fontWeight="700" textAnchor="middle" x="670" y="55">
              178 (7:00 PM)
            </text>
          </svg>

          <div className="flex justify-between items-center text-on-surface-variant font-label-sm text-label-sm pt-2">
            <span>6:00 AM</span>
            <span>8:00 AM</span>
            <span>10:00 AM</span>
            <span className="font-bold text-primary">12:00 PM</span>
            <span className="text-secondary font-bold">2:00 PM (Airing)</span>
            <span>4:00 PM</span>
            <span>6:00 PM (Rush)</span>
            <span>8:00 PM</span>
            <span>10:00 PM</span>
          </div>
        </div>

        <div className="mt-space-md grid grid-cols-1 md:grid-cols-3 gap-space-sm pt-space-sm">
          <div className="bg-surface-container-low p-space-sm rounded-xl">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
              Morning Trigger
            </span>
            <p className="font-body-sm text-body-sm text-on-surface mt-1">
              Ground chill keeps chimney smoke and school bus diesel exhaust trapped below 30 meters.
            </p>
          </div>
          <div className="bg-surface-container-low p-space-sm rounded-xl">
            <span className="font-label-sm text-label-sm text-secondary uppercase font-semibold">
              Midday Sun Scrubbing
            </span>
            <p className="font-body-sm text-body-sm text-on-surface mt-1">
              Thermal currents elevate pollutants; optimal period for opening west-facing society windows.
            </p>
          </div>
          <div className="bg-surface-container-low p-space-sm rounded-xl">
            <span className="font-label-sm text-label-sm text-tertiary uppercase font-semibold">
              Evening Commute Warning
            </span>
            <p className="font-body-sm text-body-sm text-on-surface mt-1">
              Hoshangabad Road and Link Road No. 1 peak dust settles between 6:30 PM - 8:30 PM.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Today's Recommended Family Actions */}
      <section className="mb-space-lg">
        <div className="flex items-center justify-between mb-space-md">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">
              Intelligent Domestic Stewardship
            </span>
            <h3 className="font-headline-md text-headline-md text-primary font-bold">
              Prescriptive Actions for Your Household
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('family-profile')}
            className="hidden sm:inline font-label-md text-label-md text-secondary font-semibold hover:underline"
          >
            Personalized for Arera Colony Family Profile →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
          {/* Tile 1 */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-md md:p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <div className="flex items-center justify-between mb-space-sm">
                <span className="w-10 h-10 rounded-xl bg-secondary-container/40 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">mode_fan</span>
                </span>
                <span className="font-label-sm text-label-sm bg-surface-container px-2 py-0.5 rounded-full text-on-surface font-semibold">
                  Indoor Protocol
                </span>
              </div>
              <h4 className="font-headline-sm text-headline-sm text-primary font-bold">
                Bedroom HEPA &amp; Moist Mopping
              </h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                Set HEPA air purifier to <span className="font-semibold text-primary">Silent Mode</span> in children’s study room. Strictly avoid dry broom sweeping; request domestic staff to use wet microfiber mopping to suppress fine PM10 dust resurgence.
              </p>
            </div>
            <div className="pt-space-md mt-space-md flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-secondary font-medium flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                Target: Maintain &lt;25 µg/m³
              </span>
              <button
                type="button"
                aria-label="Mark indoor protocol done"
                onClick={() => toggleAction('hepa', 'Bedroom HEPA & Moist Mopping')}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                  doneActions.hepa
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-surface-container-low hover:bg-surface-container-high text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">done</span>
              </button>
            </div>
          </div>

          {/* Tile 2 */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-md md:p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <div className="flex items-center justify-between mb-space-sm">
                <span className="w-10 h-10 rounded-xl bg-tertiary-fixed/30 text-tertiary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">directions_run</span>
                </span>
                <span className="font-label-sm text-label-sm bg-tertiary-fixed/40 px-2 py-0.5 rounded-full text-on-tertiary-fixed font-semibold">
                  Outdoor Shift
                </span>
              </div>
              <h4 className="font-headline-sm text-headline-sm text-primary font-bold">
                Reschedule Shahpura Lake Jogging
              </h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                Shift high-intensity cardio from dusk (6:30 PM) to{' '}
                <span className="font-semibold text-primary">3:15 PM brisk walking</span>. The lower boundary layer during cold evenings spikes inhaled particulate load by up to 2.8x during heavy respiration.
              </p>
            </div>
            <div className="pt-space-md mt-space-md flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-tertiary-container font-medium flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">schedule</span>
                Best slot: 3:00 – 4:30 PM
              </span>
              <button
                type="button"
                aria-label="Set jogging reminder"
                onClick={() => toggleAction('jog', '3:15 PM Shahpura Walk Reminder')}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                  doneActions.jog
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-surface-container-low hover:bg-surface-container-high text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {doneActions.jog ? 'alarm_on' : 'alarm_add'}
                </span>
              </button>
            </div>
          </div>

          {/* Tile 3 */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-md md:p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <div className="flex items-center justify-between mb-space-sm">
                <span className="w-10 h-10 rounded-xl bg-secondary-container/40 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">tram</span>
                </span>
                <span className="font-label-sm text-label-sm bg-secondary-container/40 text-on-secondary-container px-2 py-0.5 rounded-full font-semibold">
                  Commute Shield
                </span>
              </div>
              <h4 className="font-headline-sm text-headline-sm text-primary font-bold">
                Bhopal Metro / Electric Bus Route
              </h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                Heading to MP Nagar? Choose the <span className="font-semibold text-primary">Orange Line Metro</span> or AC EV feeder bus from Board Office rather than an open two-wheeler on Link Road No. 1 to eliminate direct PM2.5 exhaust inhalation.
              </p>
            </div>
            <div className="pt-space-md mt-space-md flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-secondary font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">shield</span>
                -62% Personal Exposure
              </span>
              <button
                type="button"
                aria-label="View commute comparison"
                onClick={() => onNavigate('breatheplan')}
                className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container-high flex items-center justify-center text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">alt_route</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Community Pulse Bar */}
      <section className="bg-primary-container text-on-primary rounded-2xl p-space-lg shadow-md mb-space-lg relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-60 h-60 rounded-full bg-secondary/15 blur-2xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg relative z-10">
          <div className="flex items-start gap-space-md max-w-2xl">
            <div className="w-12 h-12 rounded-xl bg-secondary text-on-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[28px]">water_drop</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Ward 46 Active Pilot
                </span>
                <span className="text-on-primary-container font-label-sm text-label-sm">
                  Municipal Partnership • Arera Sector E
                </span>
              </div>
              <h4 className="font-headline-md text-headline-md font-bold tracking-tight text-on-primary">
                Local Road Dust Suppression Scheduled: 2:00 PM
              </h4>
              <p className="font-body-md text-body-md text-on-primary-container mt-1">
                Municipal misting truck deploying along{' '}
                <span className="text-secondary-fixed font-semibold">10 No. Market Link Road</span>. 24 neighborhood shopfront owners are currently dampening walkways to halt coarse PM10 resuspension.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-space-xs shrink-0 self-start lg:self-center">
            <button
              type="button"
              onClick={() => setShowDustModal(true)}
              className="flex items-center gap-2 bg-secondary text-on-secondary hover:bg-secondary/90 px-4 py-2.5 rounded-xl font-label-md text-label-md font-semibold shadow-sm transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">report_problem</span>
              <span>Report Dust Hotspot</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="flex items-center gap-2 bg-primary/40 hover:bg-primary/70 text-on-primary px-4 py-2.5 rounded-xl font-label-md text-label-md transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">groups</span>
              <span>View Ward 46 Board</span>
            </button>
          </div>
        </div>

        <div className="mt-space-md pt-space-md bg-primary/20 rounded-xl p-space-sm grid grid-cols-2 sm:grid-cols-4 gap-space-sm text-center">
          <div>
            <span className="font-display-lg text-[24px] leading-tight font-bold text-secondary-fixed block">1.8 km</span>
            <span className="font-label-sm text-label-sm text-on-primary-container">Misting Coverage</span>
          </div>
          <div>
            <span className="font-display-lg text-[24px] leading-tight font-bold text-secondary-fixed block">24 Units</span>
            <span className="font-label-sm text-label-sm text-on-primary-container">Local Shops Participating</span>
          </div>
          <div>
            <span className="font-display-lg text-[24px] leading-tight font-bold text-secondary-fixed block">-34 µg/m³</span>
            <span className="font-label-sm text-label-sm text-on-primary-container">Est. Dust Drop in 2 hrs</span>
          </div>
          <div>
            <span className="font-display-lg text-[24px] leading-tight font-bold text-secondary-fixed block">12 Reports</span>
            <span className="font-label-sm text-label-sm text-on-primary-container">Resolved This Week</span>
          </div>
        </div>
      </section>

      {/* 6. Transparency & Data Integrity Bottom Quality Bar */}
      <section className="bg-surface-container-low rounded-xl p-space-md flex flex-col md:flex-row items-center justify-between gap-space-md">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-secondary text-[24px]">verified_user</span>
          <div>
            <span className="font-label-md text-label-md text-primary font-bold block">
              Scientific Calibration Assurance
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Zero drift auto-zeroing conducted nightly at 03:00 AM IST. Cross-verified with MPPCB Paryavaran Parisar reference BAM-1020 monitor.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-space-sm shrink-0">
          <button
            type="button"
            onClick={() => setShowMethodologyModal(true)}
            className="font-label-md text-label-md text-secondary font-bold hover:underline flex items-center gap-1"
          >
            Read Sensor Methodology <span className="material-symbols-outlined text-[16px]">open_in_new</span>
          </button>
        </div>
      </section>

      {/* Quick Dust Report Modal */}
      {showDustModal && (
        <div className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn">
          <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-space-lg shadow-xl relative">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-error-container text-error flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">construction</span>
                </span>
                <h3 className="font-headline-sm text-headline-sm text-primary font-bold">
                  Report Road Dust / Burning
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDustModal(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <form className="flex flex-col gap-space-md" onSubmit={handleDustSubmit}>
              <div>
                <label className="font-label-md text-label-md text-primary font-semibold block mb-1">
                  Specific Location in Arera / TT Nagar
                </label>
                <input
                  required
                  type="text"
                  value={dustLocation}
                  onChange={(e) => setDustLocation(e.target.value)}
                  className="w-full bg-surface-container-low px-3 py-2.5 rounded-lg text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary"
                  placeholder="e.g., Near 10 No. Market Circle, Service Road"
                />
              </div>
              <div>
                <label className="font-label-md text-label-md text-primary font-semibold block mb-1">
                  Source Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'road_dust', label: 'Unpaved Road Dust' },
                    { value: 'waste_burning', label: 'Leaf / Waste Burning' },
                    { value: 'construction', label: 'Open Construction' },
                    { value: 'other', label: 'Other Air Irritant' },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className="flex items-center gap-2 bg-surface-container-low p-2 rounded-lg cursor-pointer hover:bg-surface-container"
                    >
                      <input
                        type="radio"
                        name="source_type"
                        value={opt.value}
                        checked={dustSource === opt.value}
                        onChange={(e) => setDustSource(e.target.value)}
                        className="accent-secondary"
                      />
                      <span className="font-body-sm text-body-sm text-on-surface">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="font-label-md text-label-md text-primary font-semibold block mb-1">
                  Description &amp; Urgency
                </label>
                <textarea
                  rows={2}
                  value={dustDesc}
                  onChange={(e) => setDustDesc(e.target.value)}
                  className="w-full bg-surface-container-low px-3 py-2.5 rounded-lg text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary"
                  placeholder="Brief details to help municipal misting teams locate the site..."
                />
              </div>
              <div className="flex items-center justify-end gap-space-xs mt-space-xs">
                <button
                  type="button"
                  onClick={() => setShowDustModal(false)}
                  className="px-4 py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-primary-container text-on-primary hover:bg-primary px-5 py-2 rounded-lg font-label-md text-label-md font-semibold transition-all"
                >
                  Submit to Ward Mesh
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8 Local Sensors Modal */}
      {showSensorsModal && (
        <div className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn">
          <div className="bg-surface-container-lowest rounded-2xl max-w-2xl w-full p-space-lg shadow-xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[22px]">sensors</span>
                <h3 className="font-headline-sm text-headline-sm text-primary font-bold">
                  8 Calibrated South Bhopal Mesh Nodes
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSensorsModal(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1">
              {LOCAL_SENSORS.map((sensor) => (
                <div key={sensor.id} className="bg-surface-container-low p-3 rounded-xl flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-secondary font-bold">{sensor.id}</span>
                    <span className="font-headline-sm text-headline-sm text-primary font-bold tabular-nums">
                      {sensor.aqi} AQI
                    </span>
                  </div>
                  <span className="font-label-md text-label-md text-primary font-semibold">{sensor.name}</span>
                  <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant pt-1">
                    <span>PM2.5: {sensor.pm25} • PM10: {sensor.pm10}</span>
                    <span className="text-secondary font-medium">{sensor.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Methodology Modal */}
      {showMethodologyModal && (
        <div className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn">
          <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-space-lg shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-headline-sm text-headline-sm text-primary font-bold">
                MPPCB &amp; Optical Mesh Calibration
              </h3>
              <button
                type="button"
                onClick={() => setShowMethodologyModal(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              Every hyper-local laser scattering node in Arera Colony and TT Nagar is co-located and continuously normalized against the MPPCB Paryavaran Parisar reference BAM-1020 monitor using hourly hygroscopic RH k-factor compensation (`PM10_corr = 0.88 * PM10_raw - 0.003 * RH²`).
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowMethodologyModal(false);
                  onNavigate('impactproof');
                }}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold"
              >
                Open ImpactProof Telemetry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

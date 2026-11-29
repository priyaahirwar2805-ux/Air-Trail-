import React, { useState } from 'react';
import { IMAGES } from '../../data/mockBhopalData';
import { downloadTextFile } from '../../utils/exportUtils';
import { SafeImage } from '../SafeImage';

interface ImpactProofAnalyticsProps {
  onShowToast: (msg: string) => void;
}

type PeriodMode = '30d' | 'inversion';
type CaseFilter = 'all' | 'tier3' | 'tier4' | 'tier2';
type ChartMode = 'both' | 'baseline' | 'misted';

const CPCB_CATEGORIES = [
  {
    name: 'Good',
    aqi: '0 – 50',
    pm10: '0 – 50',
    bg: 'bg-[#008f51]/10',
    border: 'border-[#008f51]/30',
    divider: 'border-[#008f51]/20',
    text: 'text-[#008f51]',
    dot: 'bg-[#008f51]',
  },
  {
    name: 'Satisfactory',
    aqi: '51 – 100',
    pm10: '51 – 100',
    bg: 'bg-[#68a737]/10',
    border: 'border-[#68a737]/30',
    divider: 'border-[#68a737]/20',
    text: 'text-[#528d22]',
    dot: 'bg-[#68a737]',
  },
  {
    name: 'Moderate',
    aqi: '101 – 200',
    pm10: '101 – 250',
    bg: 'bg-[#e6aa00]/10',
    border: 'border-[#e6aa00]/30',
    divider: 'border-[#e6aa00]/20',
    text: 'text-[#ad7d00]',
    dot: 'bg-[#e6aa00]',
  },
  {
    name: 'Poor',
    aqi: '201 – 300',
    pm10: '251 – 350',
    bg: 'bg-[#f28e2b]/10',
    border: 'border-[#f28e2b]/30',
    divider: 'border-[#f28e2b]/20',
    text: 'text-[#c06509]',
    dot: 'bg-[#f28e2b]',
  },
  {
    name: 'Very Poor',
    aqi: '301 – 400',
    pm10: '351 – 430',
    bg: 'bg-[#e15759]/10',
    border: 'border-[#e15759]/30',
    divider: 'border-[#e15759]/20',
    text: 'text-[#ba1a1a]',
    dot: 'bg-[#e15759]',
  },
  {
    name: 'Severe',
    aqi: '401 – 500',
    pm10: '430+',
    bg: 'bg-[#85193c]/10',
    border: 'border-[#85193c]/30',
    divider: 'border-[#85193c]/20',
    text: 'text-[#85193c]',
    dot: 'bg-[#85193c]',
  },
];

export const ImpactProofAnalytics: React.FC<ImpactProofAnalyticsProps> = ({ onShowToast }) => {
  const [periodMode, setPeriodMode] = useState<PeriodMode>('30d');
  const [setpointPm10, setSetpointPm10] = useState(220);
  const [caseFilter, setCaseFilter] = useState<CaseFilter>('all');
  const [chartMode, setChartMode] = useState<ChartMode>('both');
  const [blendValue, setBlendValue] = useState(100);
  const [modalDoc, setModalDoc] = useState<'methodology' | 'api' | 'whitepaper' | null>(null);

  const handleUpdateTrigger = () => {
    const clamped = Math.min(400, Math.max(100, Number(setpointPm10) || 220));
    setSetpointPm10(clamped);
    onShowToast(`Operational setpoint updated to ${clamped} µg/m³. Logged in pilot operations config.`);
  };

  const handleDownloadAuditPdf = () => {
    const content = [
      'BREATHEWISE IMPACTPROOF — MPPCB CORRELATED AUDIT SUMMARY',
      `Period: ${periodMode === '30d' ? 'Last 30 Days (Nov-Dec 2024)' : 'Winter Inversion Cycle'}`,
      'Reference Station: MPPCB Paryavaran Parisar BAM-1020 (1.4 km control)',
      'Localized Node: #BPL-048-A (10 No. Market Corridor)',
      `Operational PM10 Alert Trigger: ${setpointPm10} ug/m3`,
      '',
      'EXECUTIVE METRICS:',
      `- Total Actions Executed: ${periodMode === '30d' ? 18 : 11}`,
      `- Telemetry Runs Evaluated: ${periodMode === '30d' ? 7 : 5} (3 Micro-Reductions, 3 Inconclusive, 1 Baseline)`,
      `- Localized Net Delta (Misting Zones): ${periodMode === '30d' ? '-24.6' : '-19.4'} ug/m3 PM10`,
      '- Evidence Integrity Sign-off: 100%',
    ].join('\n');
    downloadTextFile('breathewise-mppcb-correlated-audit.txt', content);
    onShowToast('MPPCB Correlated Audit dossier downloaded.');
  };

  const handleExportCsv = () => {
    const csv = [
      'timestamp_ist,node_id,station_id,baseline_pm10_ugm3,misted_pm10_ugm3,mppcb_bam1020_aqi,temp_c,rh_pct,wind_kmh',
      '2024-11-24T10:00:00+05:30,BPL-048-A,MPPCB-04,174,174,258,21,54,3.1',
      '2024-11-24T11:00:00+05:30,BPL-048-A,MPPCB-04,205,202,262,23,49,3.8',
      '2024-11-24T12:30:00+05:30,BPL-048-A,MPPCB-04,218,164,264,24,46,4.2',
      '2024-11-24T14:00:00+05:30,BPL-048-A,MPPCB-04,204,186,260,26,42,4.6',
      '2024-11-24T15:30:00+05:30,BPL-048-A,MPPCB-04,185,185,256,25,44,4.0',
    ].join('\n');
    downloadTextFile('breathewise-ward48-telemetry.csv', csv, 'text/csv;charset=utf-8');
    onShowToast('CSV telemetry exported for Ward 48 interventions.');
  };

  // Compute curve opacities combining chartMode and blendValue
  const factor = blendValue / 100;
  const baselineOpacity =
    chartMode === 'baseline' ? 1 : chartMode === 'misted' ? 0.15 : Number((1 - factor * 0.75).toFixed(2));
  const mistedOpacity =
    chartMode === 'misted' ? 1 : chartMode === 'baseline' ? 0.15 : Number((0.2 + factor * 0.8).toFixed(2));
  const bandOpacity =
    chartMode === 'baseline' ? 0.1 : chartMode === 'misted' ? 1 : Number((0.15 + factor * 0.85).toFixed(2));

  const sliderLabel =
    blendValue < 25
      ? `Pre-Misting Baseline Focus (${100 - blendValue}% Untreated)`
      : blendValue > 75
        ? `Post-Execution Focus (${blendValue}% Treated)`
        : `Equi-weighted Comparative View (${blendValue}%)`;

  const cycleFilter = () => {
    const order: CaseFilter[] = ['all', 'tier3', 'tier4', 'tier2'];
    const next = order[(order.indexOf(caseFilter) + 1) % order.length];
    setCaseFilter(next);
  };

  const filterLabel =
    caseFilter === 'all'
      ? 'Filter: All Verifications'
      : caseFilter === 'tier3'
        ? 'Filter: Tier 3 Measured'
        : caseFilter === 'tier4'
          ? 'Filter: Tier 4 Inconclusive'
          : 'Filter: Tier 2 Active';

  return (
    <div className="flex flex-col w-full">
      {/* Top Environmental Atmospheric Banner & Pilot Metadata Header */}
      <section className="w-full bg-gradient-to-b from-surface-container-low via-surface to-background pb-space-lg">
        <div className="w-full max-w-[1280px] mx-auto px-gutter pt-space-lg">
          <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm font-semibold tracking-wider uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary-container animate-pulse" />
                Pilot Sector E-5 Arera Colony
              </span>
              <span className="text-outline-variant font-label-sm text-label-sm">•</span>
              <span className="font-label-md text-label-md text-on-surface-variant flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-secondary">science</span>
                Scientific Verification &amp; Telemetry Ledger
              </span>
              <span className="text-outline-variant font-label-sm text-label-sm">•</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">Bhopal Ward 48</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-semibold">
              <span className="material-symbols-outlined text-[14px]">science</span>
              <span>Illustrative Demo Data • Experimental Airshed Ledger</span>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg pt-space-xs">
            <div className="max-w-3xl space-y-space-xs">
              <h1 className="font-headline-xl text-headline-xl text-primary font-bold tracking-tight">
                ImpactProof: Empirical Civic Clean-Air Analytics
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                Separating civic effort from atmospheric proof. An action completed is a civic achievement; an
                atmospheric reduction is a meteorologically verified measurement. We never conflate localized
                participation with regional air quality causality without multi-sensor baseline controls.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-space-sm shrink-0">
              <div className="flex items-center bg-surface-container-lowest shadow-sm rounded-full p-1 border border-outline-variant/30">
                <button
                  type="button"
                  onClick={() => setPeriodMode('30d')}
                  className={`px-3 py-1.5 rounded-full font-label-md text-label-md transition-all ${
                    periodMode === '30d'
                      ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Last 30 Days (Nov–Dec 2024)
                </button>
                <button
                  type="button"
                  onClick={() => setPeriodMode('inversion')}
                  className={`px-3 py-1.5 rounded-full font-label-md text-label-md transition-all ${
                    periodMode === 'inversion'
                      ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Winter Inversion Cycle
                </button>
              </div>
              <button
                type="button"
                onClick={handleDownloadAuditPdf}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-lowest text-primary font-label-md text-label-md font-semibold hover:bg-surface-container-low shadow-sm border border-outline-variant/40 transition-all"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">file_download</span>
                <span>MPPCB Correlated Audit PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setModalDoc('methodology')}
                className="flex items-center gap-1 px-3 py-2 rounded-full text-on-surface-variant hover:text-primary font-label-md text-label-md hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">info</span>
                <span>Methodology v1.4</span>
              </button>
            </div>
          </div>

          <div className="mt-space-lg p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md border-l-4 border-secondary">
            <div className="flex items-start gap-space-sm">
              <div className="w-9 h-9 rounded-full bg-secondary-container/60 flex items-center justify-center shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-on-secondary-container text-[20px]">balance</span>
              </div>
              <div>
                <div className="font-headline-sm text-headline-sm text-primary font-semibold">
                  The BreatheWise Causality Standard
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  CPCB guidelines mandate that localized interventions must account for regional boundary layer height,
                  ambient wind vector changes, and temperature inversions before asserting clean-air dividends. Local
                  micro-corridor reduction does not indicate or prove regional airshed AQI improvement.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-space-md shrink-0 text-on-surface-variant font-label-sm text-label-sm">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-secondary" /> 1 Calibrated Node
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-primary-container" /> 1 Reference Station
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-surface-container-highest" /> AWS Weather Sensor
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION: CPCB NAQI Threshold Indicators & Civic Alert Calibration */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter py-space-md">
        <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-space-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm pb-space-sm border-b border-surface-container-high">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm font-semibold uppercase tracking-wider">
                  Statutory Benchmark
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                  Ministry of Environment, Forest &amp; Climate Change
                </span>
              </div>
              <h2 className="font-headline-md text-headline-md text-primary font-bold mt-1">
                Central Pollution Control Board (CPCB) NAQI Standard &amp; Thresholds
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                Differentiating between the unitless National Air Quality Index (NAQI 0–500 scale) and particulate PM10
                24-hour concentration (measured in µg/m³).
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-3 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm border border-outline-variant/30">
                CPCB Notification B-29016/20/90/PCI-L
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-space-sm">
            {CPCB_CATEGORIES.map((cat) => (
              <div
                key={cat.name}
                className={`p-space-sm rounded-xl ${cat.bg} border ${cat.border} flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`font-label-sm text-label-sm font-bold uppercase ${cat.text}`}>{cat.name}</span>
                    <span className={`w-2.5 h-2.5 rounded-full ${cat.dot}`} />
                  </div>
                  <div className="font-headline-sm text-headline-sm text-primary font-bold mt-1 tabular-nums">
                    {cat.aqi}
                  </div>
                  <span className="text-[11px] font-label-sm text-on-surface-variant block">AQI (0–500 Index)</span>
                </div>
                <div className={`mt-3 pt-2 border-t ${cat.divider}`}>
                  <span className="text-[11px] font-label-sm text-on-surface-variant block uppercase font-medium">
                    PM10 (24h)
                  </span>
                  <span className="font-label-md text-label-md font-bold text-primary tabular-nums">
                    {cat.pm10} <span className="text-[10px] font-normal text-on-surface-variant">µg/m³</span>
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Configurable Project Alert Calibration Card */}
          <div className="p-space-md rounded-xl bg-surface-container-low border border-outline-variant/30 flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
            <div className="space-y-1 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-headline-sm text-headline-sm text-primary font-semibold">
                  Civic Operational Alert Trigger
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-bold uppercase">
                  Custom project alert — not an official CPCB threshold
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Configurable pilot notification limit for ward operations. Triggers automated tanker dispatch requests
                when persistent localized sensor readings exceed this operational threshold. Not a substitute for
                statutory regulatory air notifications.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-space-md shrink-0 bg-surface-container-lowest p-3 rounded-xl border border-outline-variant/20 shadow-sm">
              <div>
                <label
                  htmlFor="custom-threshold-input"
                  className="block font-label-sm text-label-sm text-on-surface-variant uppercase font-medium"
                >
                  Operational PM10 Setpoint
                </label>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <input
                    id="custom-threshold-input"
                    type="number"
                    min={100}
                    max={400}
                    step={5}
                    value={setpointPm10}
                    onChange={(e) => setSetpointPm10(Number(e.target.value))}
                    className="w-24 px-2.5 py-1 text-center font-label-lg text-label-lg font-bold text-primary bg-surface-container rounded-lg border border-outline-variant focus:ring-1 focus:ring-secondary focus:outline-none tabular-nums"
                  />
                  <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">µg/m³</span>
                </div>
              </div>
              <div className="h-8 w-px bg-outline-variant/30 hidden sm:block" />
              <button
                type="button"
                onClick={handleUpdateTrigger}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary-container text-label-md font-label-md font-semibold transition-colors flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">tune</span>
                <span>Update Trigger</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Tier Analytical Framework Section */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter py-space-md">
        <div className="flex items-center justify-between mb-space-sm">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-[20px]">account_tree</span>
            <h2 className="font-headline-sm text-headline-sm text-primary font-bold">
              Verification Hierarchy &amp; Evidence Tiers
            </h2>
          </div>
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
            Standard Operating Framework v1.4
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-1 rounded-full text-label-sm font-label-sm font-semibold bg-surface-container-high text-on-surface">
                  Tier 1
                </span>
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">groups</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-1">Civic Participation</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Resident turnouts, volunteer hours logged, society meetings, equipment rentals, and advisory notices
                disseminated.
              </p>
            </div>
            <div className="mt-space-md pt-space-xs flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low/70 px-2 py-1 rounded-lg">
              <span>Proof: Registry &amp; Sign-ins</span>
              <span className="font-semibold text-primary">Participation Only</span>
            </div>
          </div>

          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-1 rounded-full text-label-sm font-label-sm font-semibold bg-surface-container text-on-surface">
                  Tier 2
                </span>
                <span className="material-symbols-outlined text-secondary text-[20px]">task_alt</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-1">Verified Physical Action</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Geotagged sprinkling, green dust nets erected, bio-mulching finished, co-signed by 2+ ward witnesses and
                municipal engineers.
              </p>
            </div>
            <div className="mt-space-md pt-space-xs flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low/70 px-2 py-1 rounded-lg">
              <span>Proof: Geotag + Witness</span>
              <span className="font-semibold text-secondary">Physical Log</span>
            </div>
          </div>

          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between ring-2 ring-secondary/30 hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-1 rounded-full text-label-sm font-label-sm font-semibold bg-secondary-container text-on-secondary-container">
                  Tier 3 • Empirical
                </span>
                <span className="material-symbols-outlined text-secondary text-[20px]">query_stats</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-1">Measured Improvement</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Calibrated pre/post sensor data confirming a localized reduction exceeding a weather-normalized corridor
                baseline.
              </p>
            </div>
            <div className="mt-space-md pt-space-xs flex items-center justify-between font-label-sm text-label-sm text-on-secondary-container bg-secondary-container/40 px-2 py-1 rounded-lg">
              <span>Proof: Dual-Sensor Drift Corr.</span>
              <span className="font-semibold text-secondary">Atmospheric Delta</span>
            </div>
          </div>

          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-1 rounded-full text-label-sm font-label-sm font-semibold bg-tertiary-fixed text-on-tertiary-fixed">
                  Tier 4 • Transparent
                </span>
                <span className="material-symbols-outlined text-tertiary text-[20px]">help_center</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-1">Inconclusive / No Signal</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Regional wind shear, boundary inversions, or regional agricultural plumes masked localized mitigation;
                transparently recorded.
              </p>
            </div>
            <div className="mt-space-md pt-space-xs flex items-center justify-between font-label-sm text-label-sm text-tertiary bg-tertiary-fixed-dim/20 px-2 py-1 rounded-lg">
              <span>Proof: Atmospheric Confounder</span>
              <span className="font-semibold">Telemetry Pending</span>
            </div>
          </div>
        </div>
      </section>

      {/* Executive Clean-Air Evidence Matrix */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter py-space-md">
        <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm mb-space-lg">
            <div>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                {periodMode === '30d'
                  ? 'Ward 48 Performance Aggregation (Nov 15 – Dec 15, 2024)'
                  : 'Winter Inversion Cycle Subset (Nov 25 – Dec 15, 2024)'}
              </span>
              <h2 className="font-headline-lg text-headline-lg text-primary font-bold">
                Executive Clean-Air Evidence Matrix
              </h2>
            </div>
            <div className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md bg-surface-container-low px-3 py-1.5 rounded-full">
              <span className="material-symbols-outlined text-secondary text-[18px]">verified</span>
              <span>Calibrated against Paryavaran Parisar BAM-1020</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
            <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col justify-between">
              <div className="flex items-center justify-between text-on-surface-variant mb-space-xs">
                <span className="font-label-md text-label-md uppercase font-semibold">Total Actions Executed</span>
                <span className="material-symbols-outlined text-[20px] text-secondary">assignment_turned_in</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline-xl text-headline-xl text-primary font-bold tabular-nums">
                  {periodMode === '30d' ? '18' : '11'}
                </span>
                <span className="font-label-md text-label-md text-secondary font-semibold">Interventions</span>
              </div>
              <div className="mt-2 text-on-surface-variant font-body-sm text-body-sm">
                <span className="text-secondary font-semibold">100%</span> physically audited with geotagged timestamps
                and multi-signoff.
              </div>
            </div>

            <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col justify-between">
              <div className="flex items-center justify-between text-on-surface-variant mb-space-xs">
                <span className="font-label-md text-label-md uppercase font-semibold">Atmospheric Evaluation</span>
                <span className="material-symbols-outlined text-[20px] text-primary">ssid_chart</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline-xl text-headline-xl text-primary font-bold tabular-nums">
                  {periodMode === '30d' ? '7' : '5'}
                </span>
                <span className="font-label-md text-label-md text-on-surface-variant font-medium">Telemetry Runs</span>
              </div>
              <div className="mt-2 text-on-surface-variant font-body-sm text-body-sm flex flex-col gap-0.5">
                <span className="text-secondary font-semibold">
                  {periodMode === '30d' ? '3 Measured Micro-Reductions' : '2 Measured Micro-Reductions'}
                </span>
                <span className="text-tertiary">3 Inconclusive (Boundary Inversion)</span>
                <span className="text-on-surface-variant">1 Baseline Phase</span>
              </div>
            </div>

            <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col justify-between">
              <div className="flex items-center justify-between text-on-surface-variant mb-space-xs">
                <span className="font-label-md text-label-md uppercase font-semibold">Localized Net Delta</span>
                <span className="material-symbols-outlined text-[20px] text-secondary">trending_down</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline-xl text-headline-xl text-secondary font-bold tabular-nums">
                  {periodMode === '30d' ? '-24.6' : '-19.4'}
                </span>
                <span className="font-label-lg text-label-lg text-primary font-semibold">µg/m³ PM10</span>
              </div>
              <div className="mt-2 text-on-surface-variant font-body-sm text-body-sm">
                Average peak midday drop in verified misting zones.
                <span className="block text-label-sm text-label-sm text-outline mt-0.5">
                  *Non-generalizable to basin-wide AQI
                </span>
              </div>
            </div>

            <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col justify-between">
              <div className="flex items-center justify-between text-on-surface-variant mb-space-xs">
                <span className="font-label-md text-label-md uppercase font-semibold">Evidence Integrity</span>
                <span className="material-symbols-outlined text-[20px] text-primary-container">format_image_left</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline-xl text-headline-xl text-primary font-bold tabular-nums">100%</span>
                <span className="font-label-md text-label-md text-secondary font-semibold">Audit Sign-off</span>
              </div>
              <div className="mt-2 text-on-surface-variant font-body-sm text-body-sm">
                Geotagged photographic proof and dual-observer log verification completed for all interventions.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deep-Dive Comparative Intervention Case Studies */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter py-space-md space-y-space-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-sm">
          <div>
            <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider font-semibold">
              Empirical Case Studies
            </span>
            <h2 className="font-headline-lg text-headline-lg text-primary font-bold">
              Detailed Intervention Verification Ledgers
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1">
              Examining granular micro-climates, confounding ambient plumes, and calibrated sensor records.
            </p>
          </div>
          <div className="flex items-center gap-space-xs">
            <button
              type="button"
              onClick={cycleFilter}
              className="px-3 py-1.5 rounded-full bg-surface-container-low text-primary font-label-md text-label-md font-semibold hover:bg-surface-container transition-colors"
            >
              {filterLabel}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md hover:bg-surface-container transition-colors"
            >
              Export CSV Telemetry
            </button>
          </div>
        </div>

        {/* Case Study A */}
        {(caseFilter === 'all' || caseFilter === 'tier3') && (
          <div className="rounded-2xl bg-surface-container-lowest shadow-md overflow-hidden border border-outline-variant/20">
            <div className="bg-primary text-on-primary px-space-lg py-space-md flex flex-wrap items-center justify-between gap-space-sm">
              <div className="flex items-center gap-space-sm">
                <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-secondary" />
                  Tier 3: Measured Atmospheric Improvement
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-semibold">
                  Illustrative Demo Data
                </span>
              </div>
              <div className="font-label-sm text-label-sm text-surface-container-high flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">pin_drop</span>
                10 Number Market Service Road (900m stretch), Arera Colony
              </div>
            </div>

            <div className="p-space-lg">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
                <div className="lg:col-span-5 space-y-space-md">
                  <div>
                    <h3 className="font-headline-md text-headline-md text-primary font-bold">
                      Twice-Daily Water Sprinkling &amp; Misting Protocol
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                      Targeting vehicular road-dust resuspension during dry midday hours along the high-traffic
                      commercial corridor.
                    </p>
                  </div>

                  <div className="p-space-sm rounded-xl bg-surface-container-low space-y-2">
                    <div className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                      Sensor &amp; Telemetry Setup
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-on-surface font-body-sm text-body-sm">
                      <div>
                        <span className="text-outline text-label-sm block">Localized Node</span>
                        <span className="font-semibold text-primary">Node #BPL-048-A</span>
                        <span className="text-label-sm block text-on-surface-variant">Calibrated Laser Scattering</span>
                      </div>
                      <div>
                        <span className="text-outline text-label-sm block">Reference Station</span>
                        <span className="font-semibold text-primary">MPPCB Paryavaran</span>
                        <span className="text-label-sm block text-on-surface-variant">BAM-1020 (1.4 km control)</span>
                      </div>
                    </div>
                    <div className="pt-1 text-on-surface-variant font-label-sm text-label-sm flex flex-wrap gap-x-3 gap-y-1">
                      <span>
                        Temp: <strong>24°C</strong>
                      </span>
                      <span>
                        Humidity: <strong>46%</strong>
                      </span>
                      <span>
                        Wind: <strong>NW 4.2 km/h</strong>
                      </span>
                      <span>
                        Window: <strong>Nov 10–24, 2024</strong>
                      </span>
                    </div>
                  </div>

                  <div className="p-space-sm rounded-xl bg-surface-container-low text-on-surface-variant font-body-sm text-body-sm border-l-4 border-primary">
                    <span className="font-semibold text-primary block">Airshed Separation Note:</span>
                    Local micro-corridor reduction does not indicate or prove regional airshed AQI improvement. Regional
                    BAM-1020 baseline reflects broader airshed dynamics.
                  </div>

                  <div className="relative rounded-xl overflow-hidden shadow-sm h-48 bg-surface-container">
                    <SafeImage
                      src={IMAGES.impactTankerPhoto}
                      alt="Municipal road sprinkling truck dampening dust on Bhopal road"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-transparent flex flex-col justify-end p-3">
                      <div className="flex items-center justify-between text-on-primary font-label-sm text-label-sm gap-2">
                        <span className="flex items-center gap-1 font-semibold">
                          <span className="material-symbols-outlined text-[15px] text-secondary-container">
                            photo_camera
                          </span>
                          Municipal Dust Suppression Tanker (BMC Unit #MP-04-HE-1922)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-primary/70 backdrop-blur-sm shrink-0">
                          11:34 AM Pass
                        </span>
                      </div>
                      <span className="text-[11px] text-surface-container-high mt-0.5">
                        Geotagged: 10 No. Market Service Road • Verified by Ward 48 Audit Committee
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-between space-y-space-md">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
                    <div className="p-space-sm rounded-xl bg-surface-container-low">
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase font-medium">
                          Pre-Misting Peak
                        </span>
                        <span className="text-[10px] font-semibold text-on-surface-variant/80 uppercase">Demo</span>
                      </div>
                      <span className="font-headline-lg text-headline-lg text-error font-bold block mt-1 tabular-nums">
                        218
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        µg/m³ PM10 (11:30–14:00)
                      </span>
                    </div>
                    <div className="p-space-sm rounded-xl bg-surface-container-low">
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase font-medium">
                          Active Misting Window
                        </span>
                        <span className="text-[10px] font-semibold text-secondary uppercase">Demo</span>
                      </div>
                      <span className="font-headline-lg text-headline-lg text-secondary font-bold block mt-1 tabular-nums">
                        164
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        µg/m³ PM10 during wetting
                      </span>
                    </div>
                    <div className="p-space-sm rounded-xl bg-secondary-container/40">
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm text-on-secondary-container block uppercase font-semibold">
                          Localized Net Delta
                        </span>
                        <span className="text-[10px] font-bold text-secondary uppercase">Illustrative</span>
                      </div>
                      <span className="font-headline-lg text-headline-lg text-secondary font-bold block mt-1 tabular-nums">
                        -54 µg/m³
                      </span>
                      <span className="font-label-sm text-label-sm text-on-secondary-container font-medium">
                        -24.7% corridor suppression
                      </span>
                    </div>
                  </div>

                  {/* Interactive Chart Card */}
                  <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-space-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-label-md text-label-md text-primary font-bold">
                            PM10 Diurnal Profile Comparison
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-label-sm font-semibold bg-tertiary-fixed text-on-tertiary-fixed">
                            Illustrative Demo Data
                          </span>
                        </div>
                        <span className="text-[11px] font-label-sm text-on-surface-variant">
                          Comparing Untreated Baseline vs Active Misting run
                        </span>
                      </div>
                      <div className="inline-flex p-1 bg-surface-container-low rounded-xl border border-outline-variant/30 text-label-sm font-label-sm">
                        {(
                          [
                            { id: 'both', label: 'Overlay Both' },
                            { id: 'baseline', label: 'Baseline Only' },
                            { id: 'misted', label: 'Active Misting' },
                          ] as { id: ChartMode; label: string }[]
                        ).map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setChartMode(mode.id)}
                            className={`px-2.5 py-1 rounded-lg transition-all ${
                              chartMode === mode.id
                                ? 'font-semibold bg-primary-container text-on-primary'
                                : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-surface-container-low/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-label-sm font-label-sm">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px] text-secondary">tune</span>
                        <span className="text-primary font-semibold">Pre/Post Blend Slider:</span>
                        <span className="text-on-surface-variant">{sliderLabel}</span>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-48">
                        <span className="text-[10px] text-outline">Pre</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={blendValue}
                          onChange={(e) => {
                            setChartMode('both');
                            setBlendValue(Number(e.target.value));
                          }}
                          className="w-full accent-secondary cursor-pointer h-1.5 bg-surface-container-highest rounded-lg"
                        />
                        <span className="text-[10px] text-secondary font-bold">Post</span>
                      </div>
                    </div>

                    <div className="w-full h-56 relative">
                      <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 600 210">
                        <defs>
                          <linearGradient id="uncertaintyGradient" x1="0%" x2="0%" y1="0%" y2="100%">
                            <stop offset="0%" stopColor="#006c48" stopOpacity="0.22" />
                            <stop offset="100%" stopColor="#006c48" stopOpacity="0.04" />
                          </linearGradient>
                        </defs>
                        <line
                          className="text-surface-container-highest"
                          stroke="currentColor"
                          strokeDasharray="4"
                          strokeWidth="1"
                          x1="40"
                          x2="580"
                          y1="20"
                          y2="20"
                        />
                        <line
                          className="text-surface-container-highest"
                          stroke="currentColor"
                          strokeDasharray="4"
                          strokeWidth="1"
                          x1="40"
                          x2="580"
                          y1="65"
                          y2="65"
                        />
                        <line
                          className="text-surface-container-highest"
                          stroke="currentColor"
                          strokeDasharray="4"
                          strokeWidth="1"
                          x1="40"
                          x2="580"
                          y1="110"
                          y2="110"
                        />
                        <line
                          className="text-surface-container-highest"
                          stroke="currentColor"
                          strokeDasharray="4"
                          strokeWidth="1"
                          x1="40"
                          x2="580"
                          y1="155"
                          y2="155"
                        />
                        <line
                          className="text-surface-container-highest"
                          stroke="currentColor"
                          strokeWidth="1"
                          x1="40"
                          x2="580"
                          y1="180"
                          y2="180"
                        />
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="end" x="34" y="24">
                          240
                        </text>
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="end" x="34" y="69">
                          200
                        </text>
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="end" x="34" y="114">
                          160
                        </text>
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="end" x="34" y="159">
                          120
                        </text>
                        <rect
                          className="text-secondary-container/20"
                          fill="currentColor"
                          height="160"
                          rx="4"
                          width="160"
                          x="220"
                          y="20"
                        />
                        <text
                          className="text-[10px] fill-secondary font-label-sm font-semibold uppercase"
                          textAnchor="middle"
                          x="300"
                          y="32"
                        >
                          Misting Persistence Window (~90m)
                        </text>
                        {/* Uncertainty band */}
                        <path
                          style={{ opacity: bandOpacity }}
                          className="transition-opacity duration-300"
                          d="M 50,118 C 120,113 180,72 220,80 C 240,126 280,134 340,128 C 390,105 440,75 500,78 C 540,88 555,97 570,103 L 570,87 C 555,79 540,68 500,58 C 440,55 390,85 340,108 C 280,110 240,104 220,60 C 180,52 120,97 50,102 Z"
                          fill="url(#uncertaintyGradient)"
                        />
                        {/* BAM-1020 Control */}
                        <path
                          d="M 50,90 Q 250,86 570,84"
                          fill="none"
                          stroke="#1b4332"
                          strokeDasharray="5 5"
                          strokeOpacity="0.45"
                          strokeWidth="2"
                        />
                        {/* Pre-Misting Baseline */}
                        <path
                          style={{ opacity: baselineOpacity }}
                          className="text-error transition-all duration-300"
                          d="M 50,110 C 120,105 180,60 250,48 C 310,40 380,45 450,55 C 510,70 550,85 570,95"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        />
                        {/* Active Misting Curve */}
                        <path
                          style={{ opacity: mistedOpacity }}
                          className="text-secondary transition-all duration-300"
                          d="M 50,110 C 120,105 180,62 220,70 C 240,115 280,122 340,118 C 390,95 440,65 500,68 C 540,78 555,88 570,95"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                        />
                        <g style={{ opacity: baselineOpacity }}>
                          <circle className="fill-error stroke-surface-container-lowest" cx="280" cy="44" r="4" strokeWidth="2" />
                          <text className="text-[10px] fill-error font-label-sm font-bold" textAnchor="middle" x="280" y="38">
                            218 µg/m³
                          </text>
                        </g>
                        <g style={{ opacity: mistedOpacity }}>
                          <circle
                            className="fill-secondary stroke-surface-container-lowest"
                            cx="295"
                            cy="120"
                            r="4"
                            strokeWidth="2"
                          />
                          <text
                            className="text-[10px] fill-secondary font-label-sm font-bold"
                            textAnchor="middle"
                            x="295"
                            y="138"
                          >
                            164 µg/m³
                          </text>
                        </g>
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="middle" x="50" y="196">
                          10:00 AM
                        </text>
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="middle" x="180" y="196">
                          11:00 AM
                        </text>
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="middle" x="300" y="196">
                          12:30 PM (Misting)
                        </text>
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="middle" x="420" y="196">
                          02:00 PM (Evaporated)
                        </text>
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="middle" x="550" y="196">
                          03:30 PM
                        </text>
                      </svg>
                    </div>

                    <div className="pt-2 border-t border-surface-container-high flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-label-sm font-label-sm">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-1 text-on-surface-variant">
                          <span className="w-3 h-0.5 bg-error inline-block" /> Untreated Baseline
                        </span>
                        <span className="flex items-center gap-1 text-on-surface-variant">
                          <span className="w-3 h-0.5 bg-secondary inline-block" /> Active Misting
                        </span>
                        <span className="flex items-center gap-1 text-on-surface-variant">
                          <span className="w-3 h-2 bg-secondary/20 inline-block rounded-xs" /> Uncertainty Band
                        </span>
                        <span className="flex items-center gap-1 text-on-surface-variant">
                          <span className="w-3 h-0.5 border-dashed border-b-2 border-primary/50 inline-block" /> BAM-1020
                          Control
                        </span>
                      </div>
                      <span className="text-[11px] text-tertiary-container font-semibold italic">
                        *Illustrative uncertainty range — not a statistical confidence interval
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Case Study B: INCONCLUSIVE */}
        {(caseFilter === 'all' || caseFilter === 'tier4') && (
          <div className="rounded-2xl bg-surface-container-lowest shadow-md overflow-hidden border border-outline-variant/20">
            <div className="bg-tertiary text-on-tertiary px-space-lg py-space-md flex flex-wrap items-center justify-between gap-space-sm">
              <div className="flex items-center gap-space-sm">
                <span className="px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-md text-label-md font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-tertiary-container" />
                  Tier 4: Inconclusive — Insufficient Evidence of Measurable Improvement
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container-highest text-on-surface font-label-sm text-label-sm font-semibold">
                  Illustrative Simulation
                </span>
              </div>
              <div className="font-label-sm text-label-sm text-tertiary-fixed flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">pin_drop</span>
                150m Unpaved Shoulder, Sector E-5 Park Perimeter
              </div>
            </div>

            <div className="p-space-lg">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
                <div className="lg:col-span-5 space-y-space-md">
                  <div>
                    <h3 className="font-headline-md text-headline-md text-primary font-bold">
                      150m Bio-Mulching &amp; Crushed Gravel Surface Layer
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                      Laying heavy organic coarse mulch and crushed gravel to stop vehicle tires from churning fine silt
                      along the school-side park boundary.
                    </p>
                  </div>

                  <div className="p-space-sm rounded-xl bg-surface-container-low space-y-1.5">
                    <div className="flex items-center gap-1.5 font-label-sm text-label-sm uppercase font-semibold text-secondary">
                      <span className="material-symbols-outlined text-[18px]">task_alt</span>
                      Physical Civic Action: Fully Verified
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      <strong>2.4 metric tons</strong> of coarse compost mulch &amp; gravel laid across 150m x 2m road
                      shoulder on Nov 18. Society inspection confirmed ground stabilization.
                    </p>
                  </div>

                  <div className="p-space-md rounded-xl bg-error-container/30 space-y-2 border-l-4 border-error">
                    <div className="flex items-center gap-1.5 font-label-md text-label-md font-bold text-error">
                      <span className="material-symbols-outlined text-[18px]">info</span>
                      Scientific Finding: Local Micro-Signal Lost in Ambient Noise
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface">
                      <strong>Why is the telemetry inconclusive?</strong> The localized micro-signal is lost within
                      background fluctuation and winter nocturnal inversion boundary shifts. A shallow thermal boundary
                      layer (&lt;250m) trapped regional biomass heating smoke from the bypass across the entire sector.
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant text-[13px]">
                      Because sensor readings oscillate within the device measurement-noise band (±8 µg/m³), telemetry
                      cannot demonstrate net independent air quality causality during winter calm-wind regimes.
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-between space-y-space-md">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
                    <div className="p-space-sm rounded-xl bg-surface-container-low">
                      <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase font-medium">
                        Pre-Mulch 7-Day Avg
                      </span>
                      <span className="font-headline-lg text-headline-lg text-primary font-bold block mt-1 tabular-nums">
                        189
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        µg/m³ Local PM10 (Demo)
                      </span>
                    </div>
                    <div className="p-space-sm rounded-xl bg-surface-container-low">
                      <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase font-medium">
                        Post-Mulch 7-Day Avg
                      </span>
                      <span className="font-headline-lg text-headline-lg text-primary font-bold block mt-1 tabular-nums">
                        185
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        µg/m³ Local PM10 (Demo)
                      </span>
                    </div>
                    <div className="p-space-sm rounded-xl bg-tertiary-fixed-dim/30">
                      <span className="font-label-sm text-label-sm text-on-tertiary-fixed block uppercase font-semibold">
                        Net Signal Delta
                      </span>
                      <span className="font-headline-lg text-headline-lg text-tertiary font-bold block mt-1 tabular-nums">
                        -4 µg/m³
                      </span>
                      <span className="font-label-sm text-label-sm text-on-tertiary-fixed font-medium">
                        Within Noise Margin (±8 µg/m³)
                      </span>
                    </div>
                  </div>

                  <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-label-md text-label-md text-primary font-bold">
                          High-Frequency Telemetry vs. Baseline Noise Floor
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-label-sm font-semibold bg-tertiary-fixed text-on-tertiary-fixed">
                          Illustrative Simulation / Demo Data
                        </span>
                      </div>
                      <span className="text-[11px] font-label-sm text-tertiary font-medium">
                        Shaded: Measurement Noise Band (±8 µg/m³)
                      </span>
                    </div>
                    <div className="w-full h-48 relative">
                      <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 600 170">
                        <rect className="text-tertiary-fixed/30" fill="currentColor" height="50" rx="3" width="530" x="40" y="60" />
                        <text
                          className="text-[9px] fill-tertiary-container font-label-sm font-semibold uppercase"
                          textAnchor="end"
                          x="560"
                          y="72"
                        >
                          Sensor Noise Band (±8 µg/m³)
                        </text>
                        <line
                          className="text-surface-container-highest"
                          stroke="currentColor"
                          strokeDasharray="4"
                          strokeWidth="1"
                          x1="40"
                          x2="570"
                          y1="30"
                          y2="30"
                        />
                        <line
                          className="text-surface-container-highest"
                          stroke="currentColor"
                          strokeDasharray="4"
                          strokeWidth="1"
                          x1="40"
                          x2="570"
                          y1="85"
                          y2="85"
                        />
                        <line
                          className="text-surface-container-highest"
                          stroke="currentColor"
                          strokeWidth="1"
                          x1="40"
                          x2="570"
                          y1="140"
                          y2="140"
                        />
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="end" x="32" y="34">
                          210
                        </text>
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="end" x="32" y="89">
                          185
                        </text>
                        <text className="text-[10px] fill-outline font-label-sm" textAnchor="end" x="32" y="144">
                          160
                        </text>
                        <line
                          className="text-secondary"
                          stroke="currentColor"
                          strokeDasharray="3,3"
                          strokeWidth="1.5"
                          x1="270"
                          x2="270"
                          y1="20"
                          y2="140"
                        />
                        <text
                          className="text-[10px] fill-secondary font-label-sm font-semibold"
                          textAnchor="middle"
                          x="270"
                          y="152"
                        >
                          Mulch Laid (Nov 18)
                        </text>
                        <path
                          className="text-on-surface-variant/40"
                          d="M 40,95 Q 150,90 270,82 T 420,74 T 570,68"
                          fill="none"
                          stroke="currentColor"
                          strokeDasharray="4,4"
                          strokeWidth="2"
                        />
                        <path
                          className="text-tertiary"
                          d="M 40,92 L 60,82 L 80,98 L 100,76 L 120,90 L 140,84 L 160,102 L 180,88 L 200,94 L 220,78 L 240,90 L 260,80 L 280,100 L 300,74 L 320,92 L 340,86 L 360,98 L 380,82 L 400,90 L 420,76 L 440,94 L 460,84 L 480,90 L 500,78 L 520,96 L 540,80 L 570,74"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          className="text-primary-container"
                          d="M 40,89 C 140,87 260,86 350,85 C 430,84 500,80 570,76"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                      </svg>
                    </div>
                    <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-label-sm font-label-sm text-on-surface-variant">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <span className="w-3 h-0.5 bg-tertiary inline-block" /> Raw Oscillating Telemetry
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-3 h-0.5 bg-primary-container inline-block" /> Rolling Mean
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-3 h-0.5 border-dashed border-b-2 border-on-surface-variant/50 inline-block" />{' '}
                          Regional Reference
                        </span>
                      </div>
                      <span className="text-tertiary font-semibold">Atmospheric Signal Lost in Ambient Plumes</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Case Study C */}
        {(caseFilter === 'all' || caseFilter === 'tier2') && (
          <div className="rounded-2xl bg-surface-container-lowest shadow-md overflow-hidden border border-outline-variant/20">
            <div className="bg-surface-container-highest text-on-surface px-space-lg py-space-md flex flex-wrap items-center justify-between gap-space-sm">
              <div className="flex items-center gap-space-sm">
                <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface font-label-md text-label-md font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-secondary animate-ping" />
                  Tier 2: Verified Physical Action (Active Telemetry Run)
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  • Baseline Tracking: Day 4 of 14
                </span>
              </div>
              <div className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">pin_drop</span>
                Metro Pillar 42–49 Construction Dust Barrier &amp; Wet-Wheel Wash Trough
              </div>
            </div>

            <div className="p-space-lg">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
                <div className="lg:col-span-6 space-y-space-sm">
                  <h3 className="font-headline-md text-headline-md text-primary font-bold">
                    Metro Rail Construction Corridor Dust Abatement Barrier
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Installation of 6m high geotextile dust baffles and a concrete tire-wash basin for heavy excavation
                    vehicles exiting onto the Arera Link Road.
                  </p>
                  <div className="grid grid-cols-2 gap-space-sm pt-2">
                    <div className="p-space-xs rounded-lg bg-surface-container-low">
                      <span className="text-label-sm text-on-surface-variant block">Audited Physical Assets</span>
                      <span className="font-headline-sm text-headline-sm text-primary font-semibold">
                        100% Installed
                      </span>
                      <span className="text-label-sm text-on-surface-variant block">180m screening + wash pit</span>
                    </div>
                    <div className="p-space-xs rounded-lg bg-surface-container-low">
                      <span className="text-label-sm text-on-surface-variant block">Monitoring Progress</span>
                      <span className="font-headline-sm text-headline-sm text-secondary font-semibold">
                        Day 4 of 14
                      </span>
                      <span className="text-label-sm text-on-surface-variant block">288 sensor samples logged</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm pt-1">
                    <span className="material-symbols-outlined text-[16px] text-secondary">badge</span>
                    <span>Witnesses: Municipal Field Inspection Team &amp; Ward 48 Civic Observer</span>
                  </div>
                </div>

                <div className="lg:col-span-6 p-space-md rounded-xl bg-surface-container-low space-y-space-sm">
                  <div className="flex items-center justify-between text-on-surface font-label-md text-label-md font-semibold">
                    <span>Telemetry Calibration &amp; Stabilization Cycle</span>
                    <span className="text-secondary font-bold">28% Complete</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-surface-container-highest overflow-hidden">
                    <div className="h-full bg-secondary rounded-full transition-all duration-500" style={{ width: '28.5%' }} />
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="p-2 rounded bg-surface-container-lowest shadow-sm">
                      <span className="text-label-sm text-on-surface-variant block">Day 1–4</span>
                      <span className="font-label-sm text-label-sm font-bold text-primary">Baseline Settling</span>
                      <span className="text-[10px] text-secondary">✓ Verified</span>
                    </div>
                    <div className="p-2 rounded bg-surface-container-lowest shadow-sm">
                      <span className="text-label-sm text-on-surface-variant block">Day 5–10</span>
                      <span className="font-label-sm text-label-sm font-bold text-on-surface-variant">
                        Delta Tracking
                      </span>
                      <span className="text-[10px] text-outline">Active</span>
                    </div>
                    <div className="p-2 rounded bg-surface-container-lowest shadow-sm">
                      <span className="text-label-sm text-on-surface-variant block">Day 11–14</span>
                      <span className="font-label-sm text-label-sm font-bold text-outline">Weather Cross-Corr.</span>
                      <span className="text-[10px] text-outline">Scheduled</span>
                    </div>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant text-center pt-1">
                    Preliminary empirical audit report scheduled for release following stabilization on{' '}
                    <strong>Dec 22, 2024</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Open Data Compliance & Methodology Box */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter py-space-lg">
        <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
            <div className="lg:col-span-8 space-y-space-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[24px]">verified</span>
                <span className="font-label-sm text-label-sm text-secondary font-bold uppercase tracking-wider">
                  Scientific Transparency &amp; Open Standards
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-primary font-bold">
                CPCB / MPPCB Open Data Standard &amp; Calibration Protocol
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                All localized low-cost optical particulate monitors are calibrated using continuous dynamic linear
                regression against MPPCB Beta Attenuation Monitors (BAM-1020). Baseline offsets are normalized hourly
                for relative humidity (k-factor hygroscopic growth correction according to CPCB Technical Guidelines for
                Continuous Ambient Air Quality Monitoring).
              </p>
              <div className="flex flex-wrap gap-space-md pt-1 font-label-sm text-label-sm text-on-surface-variant">
                <span className="flex items-center gap-1 font-semibold text-primary">
                  <span className="material-symbols-outlined text-[16px] text-secondary">code</span>
                  Calibration Curve: PM10_corr = 0.88 * PM10_raw - (0.003 * RH²)
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-secondary">database</span>
                  Hourly Sync: MPPCB Paryavaran Parisar Station
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-space-sm">
              <button
                type="button"
                onClick={() => setModalDoc('api')}
                className="w-full py-2.5 px-4 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-2 hover:bg-primary-container shadow-sm transition-all text-center"
              >
                <span className="material-symbols-outlined text-[18px]">terminal</span>
                <span>Access Raw GitHub Telemetry API</span>
              </button>
              <button
                type="button"
                onClick={() => setModalDoc('whitepaper')}
                className="w-full py-2.5 px-4 rounded-xl bg-surface-container-lowest text-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-2 hover:bg-surface-container-high border border-outline-variant/30 shadow-sm transition-all text-center"
              >
                <span className="material-symbols-outlined text-[18px]">menu_book</span>
                <span>Read Peer-Review Whitepaper</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Methodology / API / Whitepaper Modal */}
      {modalDoc && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn">
          <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-space-lg shadow-xl flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-headline-md text-primary font-bold">
                {modalDoc === 'methodology'
                  ? 'ImpactProof Methodology v1.4'
                  : modalDoc === 'api'
                    ? 'Ward 48 Open Telemetry Endpoint'
                    : 'Micro-Corridor Causality Whitepaper'}
              </h3>
              <button
                type="button"
                onClick={() => setModalDoc(null)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-primary"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              {modalDoc === 'methodology'
                ? 'Separates physical task verification (Tier 2 geotag + 3-party consensus) from empirical micro-corridor signal separation (Tier 3 RH-corrected optical scattering vs. MPPCB BAM-1020 control).'
                : modalDoc === 'api'
                  ? 'Telemetry snapshots for Node #BPL-048-A and MPPCB Paryavaran Parisar are published hourly in CC-BY-4.0 JSON & CSV formats. You can export the current station CSV directly below.'
                  : 'Prepared with MANIT Bhopal Environmental Cell: evaluates why shallow winter thermal inversions (<250m) mask localized bio-mulch effects within ±8 µg/m³ sensor noise floors.'}
            </p>
            <div className="flex justify-end gap-2">
              {modalDoc === 'api' && (
                <button
                  type="button"
                  onClick={() => {
                    handleExportCsv();
                    setModalDoc(null);
                  }}
                  className="px-4 py-2 rounded-full bg-secondary text-on-secondary font-label-md text-label-md font-semibold"
                >
                  Download CSV Telemetry
                </button>
              )}
              <button
                type="button"
                onClick={() => setModalDoc(null)}
                className="px-4 py-2 rounded-full bg-primary-container text-on-primary font-label-md text-label-md font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { IMAGES } from '../../data/mockBhopalData';
import { ViewId } from '../../types/breathewise';
import { copyToClipboard, downloadTextFile } from '../../utils/exportUtils';
import { SafeImage } from '../SafeImage';

interface GreenRecognitionProps {
  onNavigate: (view: ViewId) => void;
  onShowToast: (msg: string) => void;
}

type BadgeTab = 'family' | 'society';
type CycleOption = 'December 2024 Cycle (Active)' | 'November 2024 Audit' | 'October 2024 Post-Monsoon';

const CYCLE_STATS: Record<
  CycleOption,
  { families: number; tasks: number; water: string; events: number; days: number }
> = {
  'December 2024 Cycle (Active)': { families: 142, tasks: 38, water: '2,480 L', events: 3, days: 92 },
  'November 2024 Audit': { families: 136, tasks: 31, water: '2,120 L', events: 2, days: 61 },
  'October 2024 Post-Monsoon': { families: 118, tasks: 22, water: '1,450 L', events: 2, days: 31 },
};

export const GreenRecognition: React.FC<GreenRecognitionProps> = ({ onNavigate, onShowToast }) => {
  const [activeTab, setActiveTab] = useState<BadgeTab>('family');
  const [selectedCycle, setSelectedCycle] = useState<CycleOption>('December 2024 Cycle (Active)');
  const [copiedBanner, setCopiedBanner] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [infoModal, setInfoModal] = useState<'guide' | 'standard' | 'roll' | null>(null);

  const stats = CYCLE_STATS[selectedCycle];

  const handleCopyShare = async () => {
    const shareText = `BreatheWise Ward Proof (${selectedCycle}): Arera Colony / Gulmohar Cluster — ${stats.tasks} Verified Dust Mitigation Tasks, ${stats.families} Families United, ${stats.water} STP Recycled Water Misted (0% potable). Certificate Hash: BW-MP-W48-2024-CERT.`;
    const ok = await copyToClipboard(shareText);
    setCopiedBanner(true);
    setTimeout(() => setCopiedBanner(false), 2400);
    onShowToast(ok ? 'WhatsApp proof card summary copied to clipboard!' : 'Prepared summary for sharing.');
  };

  const handleDownloadCertificate = () => {
    const content = [
      'BREATHEWISE MP — SOCIETY GREEN RECOGNITION CERTIFICATE',
      `Cluster: Gulmohar & Arera Colony Clean Air Cluster (Ward 48, Bhopal)`,
      `Cycle: ${selectedCycle}`,
      `Tier: Gold Tier Civic Vanguard (${stats.days} Days Continuous Vigilance)`,
      `Active Families: ${stats.families}`,
      `Geotagged Physical Tasks: ${stats.tasks}`,
      `Recycled STP Water Used: ${stats.water} (0% Potable Water)`,
      `Calibrated Micro-Reduction Events: ${stats.events}`,
      'Certificate Hash: BW-MP-W48-2024-CERT',
      'Correlated with MPPCB TT Nagar / Paryavaran Parisar Telemetry.',
    ].join('\n');
    downloadTextFile('breathewise-ward48-society-certificate.txt', content);
    onShowToast('Society Recognition Certificate downloaded.');
  };

  const handleDownloadCardSvg = () => {
    const svgCard = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360">
      <rect width="600" height="360" rx="20" fill="#f9f9ff"/>
      <rect width="600" height="68" rx="20" fill="#012d1d"/>
      <text x="28" y="42" fill="#ffffff" font-family="sans-serif" font-size="22" font-weight="bold">BreatheWise Ward Proof • BHOPAL WARD 48</text>
      <text x="28" y="112" fill="#012d1d" font-family="sans-serif" font-size="24" font-weight="bold">Our Society's Clean-Air Proof</text>
      <text x="28" y="140" fill="#414844" font-family="sans-serif" font-size="15">Cycle: ${selectedCycle} • Arera Colony / Gulmohar</text>
      <rect x="28" y="165" width="544" height="90" rx="14" fill="#f0f3ff"/>
      <text x="90" y="210" fill="#012d1d" font-family="sans-serif" font-size="28" font-weight="bold">${stats.tasks}</text>
      <text x="64" y="234" fill="#414844" font-family="sans-serif" font-size="11">VERIFIED ACTIONS</text>
      <text x="275" y="210" fill="#012d1d" font-family="sans-serif" font-size="28" font-weight="bold">${stats.families}</text>
      <text x="252" y="234" fill="#414844" font-family="sans-serif" font-size="11">FAMILIES UNITED</text>
      <text x="455" y="210" fill="#006c48" font-family="sans-serif" font-size="28" font-weight="bold">100%</text>
      <text x="462" y="234" fill="#414844" font-family="sans-serif" font-size="11">GEOTAGGED</text>
      <text x="28" y="305" fill="#006c48" font-family="monospace" font-size="15" font-weight="bold">Certificate Hash: BW-MP-W48-2024-CERT</text>
      <text x="28" y="330" fill="#414844" font-family="sans-serif" font-size="12">Correlated with MPPCB TT Nagar Station Telemetry</text>
    </svg>`;
    downloadTextFile('breathewise-ward48-whatsapp-proof.svg', svgCard, 'image/svg+xml;charset=utf-8');
    onShowToast('High-res Ward Proof card downloaded.');
  };

  return (
    <div className="flex flex-col w-full">
      {/* 1. Header & Context Banner */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter pt-8 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-outline-variant/30">
          <div className="flex flex-col max-w-3xl">
            <div className="flex flex-wrap items-center gap-space-xs mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/40 text-on-secondary-container font-label-sm text-label-sm uppercase tracking-wider font-semibold">
                <span className="w-2 h-2 rounded-full bg-secondary" />
                HONEST CIVIC STEWARDSHIP • हरित सम्मान
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-[14px] text-secondary">verified</span>
                Zero Pseudoscience Guarantee
              </span>
            </div>
            <h1 className="font-headline-xl text-headline-xl text-primary tracking-tight mb-2">
              Green Recognition &amp; Proof Badges
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              Celebrating verifiable residential vigilance, geotagged roadside dust abatement, and transparent clean-air
              stewardship across Bhopal Ward 48. We honor concrete human effort and micro-sensor telemetry—never simulated
              carbon offsets or unproven claims.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative inline-block">
              <select
                value={selectedCycle}
                onChange={(e) => setSelectedCycle(e.target.value as CycleOption)}
                className="appearance-none bg-surface-container-lowest text-primary font-label-md text-label-md font-semibold px-4 py-2.5 pr-9 rounded-full shadow-sm cursor-pointer border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              >
                <option value="December 2024 Cycle (Active)">December 2024 Cycle (Active)</option>
                <option value="November 2024 Audit">November 2024 Audit</option>
                <option value="October 2024 Post-Monsoon">October 2024 Post-Monsoon</option>
              </select>
              <span className="material-symbols-outlined pointer-events-none absolute right-3 top-2.5 text-on-surface-variant text-[18px]">
                expand_more
              </span>
            </div>
            <button
              type="button"
              onClick={handleDownloadCertificate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-low text-primary font-label-md text-label-md font-semibold hover:bg-surface-container transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px] text-secondary">picture_as_pdf</span>
              Society Certificate (PDF)
            </button>
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md font-semibold hover:bg-primary-container transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">
                {copiedBanner ? 'check_circle' : 'share'}
              </span>
              {copiedBanner ? 'Copied to Clipboard!' : 'Share Progress Snapshot'}
            </button>
          </div>
        </div>
      </section>

      {/* 2. Community Milestone Hero / Ward 48 Honor Roll */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter py-4">
        <div className="bg-surface-container-lowest rounded-2xl shadow-md p-6 lg:p-8 relative overflow-hidden">
          <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-gradient-to-br from-secondary-container/30 via-surface-container-low/20 to-transparent blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-sm">
                  <span className="material-symbols-outlined text-[28px]">shield_with_heart</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-label-md text-label-md text-secondary font-bold uppercase tracking-wider">
                      Ward 48 Civic Vanguard
                    </span>
                    <span className="text-outline-variant">•</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Bhopal Municipal Corporation Pilot
                    </span>
                  </div>
                  <h2 className="font-headline-lg text-headline-lg text-primary">
                    Gulmohar &amp; Arera Colony Clean Air Cluster
                  </h2>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high/60">
                <span
                  className="material-symbols-outlined text-[20px] text-tertiary-container animate-pulse"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  workspace_premium
                </span>
                <span className="font-label-md text-label-md text-primary font-bold">Gold Tier Civic Vanguard</span>
                <span className="text-outline-variant">•</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                  {stats.days} Days Continuous Vigilance
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 pt-4">
              <div className="bg-surface-container-low p-4 rounded-xl flex flex-col justify-between">
                <div className="flex items-center justify-between text-on-surface-variant mb-1">
                  <span className="font-label-sm text-label-sm uppercase font-semibold">Active Residents</span>
                  <span className="material-symbols-outlined text-[18px] text-secondary">family_restroom</span>
                </div>
                <div className="font-headline-lg text-headline-lg text-primary font-bold tabular-nums">
                  {stats.families}
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-[13px] leading-tight mt-1">
                  Participating families logging diurnal ventilation schedules
                </p>
              </div>

              <div className="bg-surface-container-low p-4 rounded-xl flex flex-col justify-between">
                <div className="flex items-center justify-between text-on-surface-variant mb-1">
                  <span className="font-label-sm text-label-sm uppercase font-semibold">Physical Tasks</span>
                  <span className="material-symbols-outlined text-[18px] text-secondary">task_alt</span>
                </div>
                <div className="font-headline-lg text-headline-lg text-primary font-bold tabular-nums">
                  {stats.tasks}
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-[13px] leading-tight mt-1">
                  Geotagged dust mitigation audits inspected by RWA leads
                </p>
              </div>

              <div className="bg-surface-container-low p-4 rounded-xl flex flex-col justify-between">
                <div className="flex items-center justify-between text-on-surface-variant mb-1">
                  <span className="font-label-sm text-label-sm uppercase font-semibold">Recycled Water</span>
                  <span className="material-symbols-outlined text-[18px] text-secondary">water_drop</span>
                </div>
                <div className="font-headline-lg text-headline-lg text-primary font-bold tabular-nums">
                  {stats.water}
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-[13px] leading-tight mt-1">
                  Non-potable STP treated water misted on arterial road shoulders
                </p>
              </div>

              <div className="bg-surface-container-low p-4 rounded-xl flex flex-col justify-between">
                <div className="flex items-center justify-between text-on-surface-variant mb-1">
                  <span className="font-label-sm text-label-sm uppercase font-semibold">Micro-Reductions</span>
                  <span className="material-symbols-outlined text-[18px] text-secondary">insights</span>
                </div>
                <div className="font-headline-lg text-headline-lg text-primary font-bold tabular-nums">
                  {stats.events} Events
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-[13px] leading-tight mt-1">
                  Calibrated BAM-1020 correlated PM2.5 dips post-misting
                </p>
              </div>

              <div className="col-span-2 md:col-span-3 lg:col-span-1 bg-surface-container p-4 rounded-xl flex flex-col justify-between">
                <div className="flex items-center justify-between text-on-surface-variant mb-1">
                  <span className="font-label-sm text-label-sm uppercase text-secondary font-bold">Audit Ledger</span>
                  <span className="material-symbols-outlined text-[18px] text-secondary">verified_user</span>
                </div>
                <div className="font-headline-lg text-headline-lg text-primary font-bold tabular-nums">100%</div>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-[13px] leading-tight mt-1">
                  Zero synthetic carbon offsets; all records public on MPPCB node
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 bg-surface-container-low rounded-xl text-on-surface-variant text-body-sm">
              <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">info</span>
              <div>
                <span className="font-semibold text-primary">Scientific Transparency Note:</span> Atmospheric inversion
                during central India winters prevents artificial claims of &ldquo;purifying city atmosphere.&rdquo;
                BreatheWise strictly scores verifiable boundary actions: resuspension stoppage, dust dampening, and
                personal exposure reduction within Ward 48.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Dual Badging System */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-secondary">
                Certified Proof Matrix
              </span>
              <span className="text-outline-variant">•</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                2 Distinct Tiers of Verification
              </span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-primary">
              Civic Accomplishments &amp; Verified Badges
            </h2>
          </div>

          <div className="inline-flex p-1 bg-surface-container-low rounded-full self-start md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('family')}
              className={`px-space-md py-2.5 rounded-full font-label-md text-label-md transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'family'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">family_home</span>
              Family &amp; Resident Badges (4 Earned)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('society')}
              className={`px-space-md py-2.5 rounded-full font-label-md text-label-md transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'society'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">domain</span>
              Society &amp; RWA Honors (4 Verified)
            </button>
          </div>
        </div>

        {activeTab === 'family' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
            {/* Badge 1 */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-secondary-container/40 flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                    <span
                      className="material-symbols-outlined text-[32px] text-secondary"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      wb_sunny
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm px-2.5 py-1 rounded-full bg-secondary-container/30 text-on-secondary-container font-semibold uppercase">
                    Awarded: Nov 28
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mb-1 text-secondary font-label-sm text-label-sm font-semibold uppercase">
                  <span className="material-symbols-outlined text-[14px]">search_off</span> Diurnal Rhythm Optimizer
                </div>
                <h3 className="font-headline-sm text-headline-sm text-primary mb-2">Clean Morning Steward</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
                  Shifted 30+ morning ventilation routines away from dangerous 7:00 AM surface inversions to the optimal
                  1:30 PM solar boundary dispersion window.
                </p>
              </div>
              <div className="pt-4 border-t border-surface-container flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant">
                <span>Household: Sharma Family (E-7 Arera)</span>
                <span className="text-secondary font-bold flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span> 34/30 Days Verified
                </span>
              </div>
            </div>

            {/* Badge 2 */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-surface-container-high flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                    <span
                      className="material-symbols-outlined text-[32px] text-primary"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      mic
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm px-2.5 py-1 rounded-full bg-surface-container text-primary font-semibold uppercase">
                    Awarded: Dec 04
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mb-1 text-secondary font-label-sm text-label-sm font-semibold uppercase">
                  <span className="material-symbols-outlined text-[14px]">pin_drop</span> Hyper-Local Vigilance
                </div>
                <h3 className="font-headline-sm text-headline-sm text-primary mb-2">First-Witness Sentry</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
                  Logged 5+ high-fidelity geotagged reports with descriptive voice memos capturing localized road-cut
                  dust, directly triggering BMC municipal misting deployments.
                </p>
              </div>
              <div className="pt-4 border-t border-surface-container flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant">
                <span>Audit: BMC Ward Office Ack #882</span>
                <span className="text-secondary font-bold flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span> 6 Dispatched
                </span>
              </div>
            </div>

            {/* Badge 3 */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-on-primary group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-[32px]">cleaning_services</span>
                  </div>
                  <span className="font-label-sm text-label-sm px-2.5 py-1 rounded-full bg-primary-container text-on-primary font-semibold uppercase">
                    Awarded: Dec 11
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mb-1 text-secondary font-label-sm text-label-sm font-semibold uppercase">
                  <span className="material-symbols-outlined text-[14px]">verified</span> Micro-Dust Prevention
                </div>
                <h3 className="font-headline-sm text-headline-sm text-primary mb-2">Zero-Resuspension Household</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
                  Replaced dry sweepers with damp microfiber mopping across indoor and entryway zones, alongside zero
                  personal vehicle idling during hazardous morning air alerts.
                </p>
              </div>
              <div className="pt-4 border-t border-surface-container flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant">
                <span>Self-Attested + Sensor Correlation</span>
                <span className="text-secondary font-bold flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span> 100% Compliance
                </span>
              </div>
            </div>

            {/* Badge 4 */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-tertiary-fixed flex items-center justify-center text-tertiary group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-[32px]">how_to_vote</span>
                  </div>
                  <span className="font-label-sm text-label-sm px-2.5 py-1 rounded-full bg-tertiary-fixed-dim/40 text-tertiary font-semibold uppercase">
                    Awarded: Dec 16
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mb-1 text-tertiary-container font-label-sm text-label-sm font-semibold uppercase">
                  <span className="material-symbols-outlined text-[14px]">groups</span> Participatory Governance
                </div>
                <h3 className="font-headline-sm text-headline-sm text-primary mb-2">Consensus Builder</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
                  Cast verified votes on 12 community clean-air action proposals to unlock Ward 48 emergency contingency
                  funds for shoulder graveling.
                </p>
              </div>
              <div className="pt-4 border-t border-surface-container flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant">
                <span>Society Quorum Unlocked</span>
                <span className="text-secondary font-bold flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span> 12/12 Proposals
                </span>
              </div>
            </div>

            {/* Badge 5 */}
            <div className="bg-surface-container-lowest/80 p-6 rounded-2xl shadow-sm border border-dashed border-outline-variant/60 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-surface-container flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[32px]">sensors</span>
                  </div>
                  <span className="font-label-sm text-label-sm px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-semibold uppercase flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px] text-tertiary-container">timelapse</span> In
                    Progress
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mb-1 text-on-surface-variant font-label-sm text-label-sm font-semibold uppercase">
                  <span className="material-symbols-outlined text-[14px]">tune</span> Hardware Telemetry
                </div>
                <h3 className="font-headline-sm text-headline-sm text-primary mb-2">Society Sensor Host</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
                  Hosting an ambient laser PM sensor with 99.2% uptime and solar micro-battery back-up, feeding Ward 48
                  open-access real-time data feeds.
                </p>
              </div>
              <div className="pt-4 border-t border-surface-container flex flex-col gap-1.5">
                <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant font-medium">
                  <span>Dual-Sensor Calibration</span>
                  <span className="font-bold text-primary">78% • 5 Days Remaining</span>
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                  <div className="bg-secondary h-full rounded-full transition-all" style={{ width: '78%' }} />
                </div>
              </div>
            </div>

            {/* Badge 6: Guide Card */}
            <div className="bg-gradient-to-br from-surface-container-low to-surface-container p-6 rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-[24px]">psychology_alt</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-primary mb-2">Earn Next: Night Air Guardian</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
                  Seal bedroom balcony sliding cracks and verify indoor PM2.5 levels remain below 35 µg/m³ during
                  Bhopal&apos;s 9 PM thermal boundary drop.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInfoModal('guide')}
                className="inline-flex items-center gap-1 font-label-md text-label-md text-secondary font-bold hover:underline self-start"
              >
                View Step-by-Step Guide <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
            {/* Honor 1 */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm flex flex-col md:flex-row gap-6 items-start">
              <div className="w-16 h-16 rounded-2xl bg-secondary-container/50 flex items-center justify-center text-secondary shrink-0">
                <span className="material-symbols-outlined text-[36px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  fence
                </span>
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-container/40 text-on-secondary-container font-semibold uppercase">
                      Ward 48 Milestone
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Audited by MPPCB Citizen Cell
                    </span>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-primary mb-1">150m Dust Buffer Shield</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-3">
                    Complete stabilization of unpaved road shoulder behind 10 Number Market with bio-mulch and dense
                    river gravel. Prevented vehicular tire dust resuspension across high pedestrian zones.
                  </p>
                </div>
                <div className="p-3 bg-surface-container-low rounded-xl flex items-center justify-between text-body-sm">
                  <span className="text-on-surface-variant">
                    Lead Entity: <strong className="text-primary font-semibold">Arera Colony RWA Sector E</strong>
                  </span>
                  <span className="font-label-md text-label-md text-secondary font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">verified</span> 3-Party Audit Signed
                  </span>
                </div>
              </div>
            </div>

            {/* Honor 2 */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm flex flex-col md:flex-row gap-6 items-start">
              <div className="w-16 h-16 rounded-2xl bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-[36px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  water_drop
                </span>
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container text-primary font-semibold uppercase">
                      Operational Consistency
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">35 Days Consecutive</span>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-primary mb-1">Continuous Misting Vigilance</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-3">
                    Coordinated twice-daily wet spraying operations using 100% recycled STP water along the heavy-traffic
                    Gulmohar Link Road during 10:00 AM and 5:30 PM peak resuspension hours.
                  </p>
                </div>
                <div className="p-3 bg-surface-container-low rounded-xl flex items-center justify-between text-body-sm">
                  <span className="text-on-surface-variant">
                    Coordination: <strong className="text-primary font-semibold">BMC Ward 48 Sanitation Depot</strong>
                  </span>
                  <span className="font-label-md text-label-md text-secondary font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">verified</span> 2,480 Liters Recycled
                  </span>
                </div>
              </div>
            </div>

            {/* Honor 3 */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm flex flex-col md:flex-row gap-6 items-start">
              <div className="w-16 h-16 rounded-2xl bg-tertiary-fixed flex items-center justify-center text-tertiary shrink-0">
                <span className="material-symbols-outlined text-[36px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  construction
                </span>
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-tertiary-fixed-dim/50 text-tertiary font-semibold uppercase">
                      Enforcement Action
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Metro Pillar 42-49 Zone
                    </span>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-primary mb-1">
                    Construction Netting Compliance
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-3">
                    Mobilized Ward 48 joint inspection team to enforce mandatory 80% high-density shade-net barricades
                    on the metro corridor construction stretch, reducing fugitive particulate drift.
                  </p>
                </div>
                <div className="p-3 bg-surface-container-low rounded-xl flex items-center justify-between text-body-sm">
                  <span className="text-on-surface-variant">
                    Inspectors: <strong className="text-primary font-semibold">Ward Engineer + Citizen Observers</strong>
                  </span>
                  <span className="font-label-md text-label-md text-secondary font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">verified</span> 100% Net Enclosure
                  </span>
                </div>
              </div>
            </div>

            {/* Honor 4 */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm flex flex-col md:flex-row gap-6 items-start">
              <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-on-primary shrink-0">
                <span className="material-symbols-outlined text-[36px]">candlestick_chart</span>
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-primary-container text-on-primary font-semibold uppercase">
                      Open Science Award
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      No Greenwashing Standard
                    </span>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-primary mb-1">Telemetry Integrity Award</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-3">
                    Unflinchingly published inconclusive sensor data during high-wind winter events without smoothing
                    anomalies or claiming unwarranted carbon deductions. Complete public dataset on GitHub.
                  </p>
                </div>
                <div className="p-3 bg-surface-container-low rounded-xl flex items-center justify-between text-body-sm">
                  <span className="text-on-surface-variant">
                    Dataset: <strong className="text-primary font-semibold">Ward48-CleanAir-Telemetry-v1</strong>
                  </span>
                  <span className="font-label-md text-label-md text-secondary font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">verified</span> Open CC-BY-4.0
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 4. Shareable Community Progress Card */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter py-4">
        <div className="bg-gradient-to-r from-surface-container-low via-surface-container to-surface-container-low rounded-3xl p-6 lg:p-10 shadow-sm border border-outline-variant/30">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest text-secondary font-label-sm text-label-sm font-semibold w-max shadow-sm">
                <span className="material-symbols-outlined text-[16px]">share_reviews</span>
                RWA WhatsApp &amp; Noticeboard Asset
              </div>
              <h2 className="font-headline-lg text-headline-lg text-primary">
                Broadcast Verified Truth, Not Vague Claims.
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                RWAs and Society Committees frequently struggle to communicate environmental progress without sounding
                like bureaucratic propaganda. Use this standardized proof card in your community WhatsApp groups,
                verified against open Bhopal telemetry.
              </p>
              <div className="flex flex-col gap-2.5 pt-2">
                <div className="flex items-center gap-2.5 text-body-sm text-on-surface">
                  <span className="material-symbols-outlined text-secondary text-[20px]">task</span>
                  Includes verifiable hash verifiable against MPPCB sensors
                </div>
                <div className="flex items-center gap-2.5 text-body-sm text-on-surface">
                  <span className="material-symbols-outlined text-secondary text-[20px]">aspect_ratio</span>
                  Formatted specifically for WhatsApp 1:1 card previews
                </div>
                <div className="flex items-center gap-2.5 text-body-sm text-on-surface">
                  <span className="material-symbols-outlined text-secondary text-[20px]">translate</span>
                  Dual Hindi &amp; English bilingual summary included
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="px-5 py-2.5 rounded-full bg-secondary text-on-secondary font-label-md text-label-md font-semibold hover:bg-secondary/90 transition-all flex items-center gap-2 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">content_copy</span>
                  Copy WhatsApp Card Text
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCardSvg}
                  className="px-5 py-2.5 rounded-full bg-surface-container-lowest text-primary font-label-md text-label-md font-semibold hover:bg-surface-bright transition-all flex items-center gap-2 shadow-sm border border-outline-variant/30"
                >
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  Download High-Res SVG
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 flex justify-center">
              <div className="w-full max-w-[540px] bg-surface-container-lowest rounded-2xl shadow-xl overflow-hidden border border-outline-variant/40 flex flex-col">
                <div className="bg-primary text-on-primary px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-secondary-container" />
                    <span className="font-headline-sm text-headline-sm tracking-tight text-on-primary">
                      BreatheWise Ward Proof
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container uppercase font-semibold">
                    BHOPAL WARD 48
                  </span>
                </div>

                <div className="p-6 flex flex-col gap-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                        Community Proof Snapshot
                      </span>
                      <h3 className="font-headline-md text-headline-md text-primary mt-0.5">
                        Our Society&apos;s Clean-Air Proof
                      </h3>
                      <p className="font-label-md text-label-md text-on-surface-variant font-medium">
                        Cycle: {selectedCycle.replace(' (Active)', '')} • Arera Colony / Gulmohar
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-secondary-container/40 flex items-center justify-center text-secondary">
                      <span className="material-symbols-outlined text-[26px]">energy_savings_leaf</span>
                    </div>
                  </div>

                  <div className="bg-surface-container-low p-4 rounded-xl flex items-center justify-around text-center">
                    <div>
                      <div className="font-headline-lg text-headline-lg text-primary font-bold tabular-nums">
                        {stats.tasks}
                      </div>
                      <div className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                        Verified Actions
                      </div>
                    </div>
                    <div className="w-px h-10 bg-outline-variant/30" />
                    <div>
                      <div className="font-headline-lg text-headline-lg text-primary font-bold tabular-nums">
                        {stats.families}
                      </div>
                      <div className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                        Families United
                      </div>
                    </div>
                    <div className="w-px h-10 bg-outline-variant/30" />
                    <div>
                      <div className="font-headline-lg text-headline-lg text-secondary font-bold tabular-nums">100%</div>
                      <div className="font-label-sm text-label-sm text-on-surface-variant uppercase">Geotagged</div>
                    </div>
                  </div>

                  <div className="bg-surface-container-low p-4 rounded-xl flex flex-col gap-2">
                    <div className="flex items-center justify-between text-label-sm font-label-sm">
                      <span className="text-on-surface-variant font-semibold">
                        10 No. Market Corridor Resuspension Curve
                      </span>
                      <span className="text-secondary font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-secondary" /> -24% Local PM10 Post-Misting
                      </span>
                    </div>
                    <svg className="w-full h-14 overflow-visible" fill="none" viewBox="0 0 460 70">
                      <path
                        d="M10 45 C 70 30, 130 55, 200 20 C 270 -5, 340 40, 440 18"
                        stroke="#c1c8c2"
                        strokeDasharray="4 4"
                        strokeWidth="2"
                      />
                      <path
                        d="M10 48 C 70 38, 130 45, 200 48 C 270 52, 340 50, 440 56"
                        stroke="#006c48"
                        strokeLinecap="round"
                        strokeWidth="3"
                      />
                      <path
                        d="M10 48 C 70 38, 130 45, 200 48 C 270 52, 340 50, 440 56 L 440 70 L 10 70 Z"
                        fill="#92f7c3"
                        fillOpacity="0.25"
                      />
                      <circle cx="200" cy="48" fill="#006c48" r="4" />
                    </svg>
                    <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant pt-1">
                      <span>07:00 AM (Inversion)</span>
                      <span>11:30 AM (STP Misting Done)</span>
                      <span>03:00 PM (Boundary Dispersal)</span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-body-sm text-on-surface-variant border-t border-surface-container">
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-primary">
                        Certificate Hash
                      </span>
                      <span className="font-label-md text-label-md font-mono text-secondary font-semibold">
                        BW-MP-W48-2024-CERT
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                        Correlated with MPPCB TT Nagar Station Telemetry
                      </span>
                    </div>
                    <div className="w-14 h-14 p-1.5 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center justify-center shrink-0">
                      <svg className="w-full h-full text-primary" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M3 3h6v6H3V3zm2 2v2h2V5H5zm8-2h6v6h-6V3zm2 2v2h2V5h-2zM3 13h6v6H3v-6zm2 2v2h2v-2H5zm10 0h2v2h-2v-2zm-4-2h2v2h-2v-2zm4 4h2v2h-2v-2zm-4 0h2v2h-2v-2z" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="bg-surface-container-low/70 px-6 py-3 border-t border-outline-variant/20 flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-secondary">lock</span>
                    Immutable Public Ledger Record
                  </span>
                  <span className="font-label-sm text-label-sm text-primary font-bold">
                    Bhopal Clean Air Action Cell
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Monthly Appreciation & Civic Hall of Fame */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter py-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-secondary">
                Local Champions • नागरिक नायक
              </span>
              <span className="text-outline-variant">•</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">December 2024 Spotlight</span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-primary">Ward 48 Civic Hall of Fame</h2>
          </div>
          <button
            type="button"
            onClick={() => setInfoModal('roll')}
            className="font-label-md text-label-md text-secondary font-bold hover:underline flex items-center gap-1 self-start md:self-auto"
          >
            View Full Ward Roll (48 Contributors) <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <SafeImage
                  src={IMAGES.championRameshwar}
                  alt="Rameshwar Verma"
                  className="w-14 h-14 rounded-full object-cover shadow-sm ring-2 ring-secondary-container"
                />
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-primary leading-tight">Rameshwar Verma</h3>
                  <span className="font-label-sm text-label-sm text-secondary font-semibold">
                    RWA Sec 10 No. Market
                  </span>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container/40 text-on-secondary-container font-label-sm text-label-sm font-semibold mb-3">
                <span className="material-symbols-outlined text-[14px]">local_shipping</span> 35 Misting Runs Organized
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Personally tracked BMC water tanker routes and verified non-potable STP source paperwork to ensure no
                drinking water was diverted for dust dampening.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-surface-container flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
              <span>
                Peer Votes: <strong>94 Endorsements</strong>
              </span>
              <span className="text-secondary font-bold">100% Geotagged</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <SafeImage
                  src={IMAGES.championSunita}
                  alt="Dr. Sunita Patel"
                  className="w-14 h-14 rounded-full object-cover shadow-sm ring-2 ring-secondary-container"
                />
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-primary leading-tight">Dr. Sunita Patel</h3>
                  <span className="font-label-sm text-label-sm text-secondary font-semibold">Botanist Volunteer</span>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container text-primary font-label-sm text-label-sm font-semibold mb-3">
                <span className="material-symbols-outlined text-[14px]">compost</span> 150m Roadside Mulching
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Designed native leaf-litter bio-mulch barriers alongside Gulmohar road verges, physically trapping
                fugitive dust particles before tire-resuspension occurred.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-surface-container flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
              <span>
                Peer Votes: <strong>82 Endorsements</strong>
              </span>
              <span className="text-secondary font-bold">Scientific Validation</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <SafeImage
                  src={IMAGES.championAarav}
                  alt="Aarav Sharma"
                  className="w-14 h-14 rounded-full object-cover shadow-sm ring-2 ring-secondary-container"
                />
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-primary leading-tight">Aarav Sharma</h3>
                  <span className="font-label-sm text-label-sm text-secondary font-semibold">
                    Youth Air Ambassador
                  </span>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-tertiary font-label-sm text-label-sm font-semibold mb-3">
                <span className="material-symbols-outlined text-[14px]">smartphone</span> 42 Voice Reports Verified
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Trained 18 elderly residents in Arera Colony E-Sector to log Hindi voice memos identifying open
                construction rubble dumps during evening walks.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-surface-container flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
              <span>
                Peer Votes: <strong>112 Endorsements</strong>
              </span>
              <span className="text-secondary font-bold">Ward 48 Leader</span>
            </div>
          </div>
        </div>

        {/* Empirical Pride Callout */}
        <div className="mt-8 bg-surface-container-low rounded-2xl p-6 lg:p-8 flex flex-col md:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm">
            <span className="material-symbols-outlined text-[36px]">science</span>
          </div>
          <div className="flex-1">
            <h3 className="font-headline-sm text-headline-sm text-primary mb-1">
              Why Evidence-Based Recognition Matters
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Climate despair grows when citizens are handed token &ldquo;eco-points&rdquo; or told that planting three
              saplings cancelled out regional smog. BreatheWise replaces greenwashing with rigorous civic audit trails.
              When your RWA stabilizes a dusty shoulder or shifts family ventilation away from inversion hours, that
              real physical protection is recorded and verified against MPPCB stations.
            </p>
          </div>
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setInfoModal('standard')}
              className="px-5 py-2.5 rounded-full bg-surface-container-lowest text-primary font-label-md text-label-md font-semibold hover:bg-surface-bright transition-all shadow-sm"
            >
              Read Audit Standard v1.2
            </button>
          </div>
        </div>
      </section>

      {/* 6. Bottom Audit Notification Drawer */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter pb-8 pt-2">
        <div className="bg-surface-container-lowest rounded-2xl p-4 lg:px-6 shadow-md border border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-secondary animate-ping" />
            <div>
              <span className="font-label-md text-label-md text-primary font-bold">Upcoming Verification Audit: </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                BMC Joint Site Inspection on Metro Corridor #44 scheduled for Thursday, 10:30 AM.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setRsvpDone((v) => !v);
                onShowToast(
                  !rsvpDone
                    ? 'RSVP confirmed as Resident Observer for Thursday 10:30 AM inspection.'
                    : 'Observer RSVP cancelled.'
                );
              }}
              className={`px-4 py-2 rounded-full font-label-md text-label-md font-semibold transition-all ${
                rsvpDone
                  ? 'bg-secondary text-on-secondary'
                  : 'bg-surface-container-low text-primary hover:bg-surface-container'
              }`}
            >
              {rsvpDone ? 'Observer RSVP Confirmed ✓' : 'RSVP as Observer'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md font-semibold hover:bg-primary-container transition-all shadow-sm"
            >
              Submit Evidence
            </button>
          </div>
        </div>
      </section>

      {/* Info Modal */}
      {infoModal && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn">
          <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-space-lg shadow-xl flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-headline-md text-primary font-bold">
                {infoModal === 'guide'
                  ? 'Night Air Guardian Badge Guide'
                  : infoModal === 'standard'
                    ? 'BreatheWise Audit Standard v1.2'
                    : 'Ward 48 Contributor Roll (Top Active)'}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-primary"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            {infoModal === 'guide' && (
              <ul className="space-y-2 font-body-sm text-body-sm text-on-surface-variant list-disc pl-5">
                <li>Inspect rubber weatherstripping along balcony sliding doors before 8:30 PM.</li>
                <li>Engage HEPA Bedroom Decontamination mode from 8:30 PM – 10:30 PM.</li>
                <li>Maintain indoor PM2.5 below 35 µg/m³ for 7 consecutive winter inversion nights.</li>
              </ul>
            )}
            {infoModal === 'standard' && (
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Every badge in BreatheWise maps to either documented physical action (EXIF geotagged photos + 3-party
                RWA/BMC witness sign-off) or verified indoor exposure protection calibrated against MPPCB reference
                schedules. Zero unverified carbon-credit claims are issued.
              </p>
            )}
            {infoModal === 'roll' && (
              <div className="space-y-2 text-body-sm">
                {[
                  ['Priya Sharma', 'Society Lead • Sector E-7', '14 Verified Audits'],
                  ['Rameshwar Verma', 'RWA Sec • 10 No. Market', '35 Misting Logs'],
                  ['Dr. Sunita Patel', 'Botanist Volunteer • E-5', '150m Mulch Stabilization'],
                  ['Aarav Sharma', 'Youth Air Ambassador', '42 Voice Reports'],
                  ['Rajesh Saxena', 'Traders Rep • Market Lane', '19 Witness Sign-offs'],
                ].map(([name, role, stat]) => (
                  <div key={name} className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                    <div>
                      <div className="font-label-md text-label-md text-primary font-bold">{name}</div>
                      <div className="font-label-sm text-label-sm text-on-surface-variant">{role}</div>
                    </div>
                    <span className="font-label-sm text-label-sm text-secondary font-semibold">{stat}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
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

import React, { useState } from 'react';
import { IMAGES } from '../../data/mockBhopalData';
import { CommunityActionItem, FieldObservation, ViewId } from '../../types/breathewise';
import { copyToClipboard, downloadTextFile } from '../../utils/exportUtils';
import { SafeImage } from '../SafeImage';

interface ActionDetailsEvidenceProps {
  selectedAction?: CommunityActionItem;
  observations: FieldObservation[];
  onAddObservation: (text: string) => void;
  onNavigate: (view: ViewId) => void;
  onShowToast: (msg: string) => void;
}

type ReviewState = 'pending' | 'accepted' | 'rejected';

export const ActionDetailsEvidence: React.FC<ActionDetailsEvidenceProps> = ({
  selectedAction,
  observations,
  onAddObservation,
  onNavigate,
  onShowToast,
}) => {
  const [reviewState, setReviewState] = useState<ReviewState>('accepted');
  const [newObservation, setNewObservation] = useState('');
  const [uploadedProofs, setUploadedProofs] = useState<{ name: string; size: string }[]>([]);

  const recordCode = selectedAction ? `#BW-${selectedAction.id}` : '#BW-ACT-0882';
  const fullWatermarkCode = selectedAction ? `#BW-${selectedAction.id}-2024` : '#BW-ACT-2024-0882';
  const actionTitle =
    selectedAction?.title ||
    'Corridor Road-Dust Suppression: Targeted Twice-Daily Water Misting & Road Shoulder Dampening';

  const handleDownloadPdf = () => {
    const content = [
      'BREATHEWISE BHOPAL — ACTION DETAILS & VERIFIED EVIDENCE LEDGER',
      `Record: ${fullWatermarkCode}`,
      `Action: ${actionTitle}`,
      `Review State: ${reviewState.toUpperCase()}`,
      'Corridor: 10 No. Market Outer Service Road, Sector E-5, Arera Colony',
      'Municipal Oversight: Er. N. K. Mishra (BMC Ward 48)',
      'Community Overseer: Priya Sharma (Gulmohar Clean Air Taskforce)',
      'Equipment: BMC Tanker Unit #04 (MP-04-HE-1922 • 6,000L Capacity)',
      'Water Expended: 2,480 Liters (Shahpura STP Tertiary Treated • 0% Potable)',
      '',
      'SCIENTIFIC INTEGRITY STATEMENT:',
      'Completing a physical dust-control action does not automatically establish an improvement in ambient air quality.',
      'Stationary node #BPL-048-A recorded -54 ug/m3 localized PM10 change while MPPCB Paryavaran Parisar remained AQI 264.',
    ].join('\n');
    downloadTextFile(`breathewise-audit-${recordCode.replace('#', '').toLowerCase()}.txt`, content);
    onShowToast('Audit record PDF/Ledger downloaded.');
  };

  const handleShareNoticeboard = async () => {
    const summary = `BreatheWise Ward 48 Audit ${fullWatermarkCode}: ${actionTitle} — Physical protocol verified (${reviewState.toUpperCase()}). Water source: 100% Shahpura STP recycled water (0% potable).`;
    const ok = await copyToClipboard(summary);
    onShowToast(ok ? 'Noticeboard summary copied to clipboard!' : 'Could not copy to clipboard.');
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedProofs((prev) => [
      ...prev,
      { name: file.name, size: `${Math.max(12, Math.round(file.size / 1024))} KB` },
    ]);
    onShowToast(`Supplementary proof "${file.name}" attached to field ledger.`);
    e.target.value = '';
  };

  const handleDownloadAttachment = (title: string) => {
    downloadTextFile(
      `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`,
      `${title}\nRecord: ${fullWatermarkCode}\nCorridor: 10 No. Market Outer Service Road, Sector E-5\nTimestamp: Nov 28, 2024 • 12:45 PM IST\nStatus: Pilot Demonstration Attachment`
    );
    onShowToast(`Downloaded ${title}.`);
  };

  const handlePostObservation = () => {
    if (!newObservation.trim()) return;
    onAddObservation(newObservation.trim());
    setNewObservation('');
    onShowToast('Field observation posted to Ward 48 resident log.');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Demonstration Record Watermark Banner */}
      <div className="w-full bg-surface-container-high py-2 px-gutter">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
          <div className="flex items-center gap-space-xs tracking-wider uppercase font-semibold">
            <span className="material-symbols-outlined text-[16px] text-secondary">info</span>
            <span>Sample Simulated Civic Audit • Demonstration Record {fullWatermarkCode}</span>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-secondary-container" />
            <span>Illustrative Civic Record • Pilot Demonstration Mode</span>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1280px] mx-auto px-gutter py-space-lg flex flex-col gap-space-lg">
        {/* 1. Sub-Header, Breadcrumb & Action Ribbon */}
        <div className="flex flex-col gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-space-xs font-label-md text-label-md text-on-surface-variant"
          >
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="hover:text-primary transition-colors flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">domain</span>
              Community Action Board
            </button>
            <span>/</span>
            <span className="text-primary font-semibold">Action {recordCode}</span>
            <span>/</span>
            <span className="text-on-surface-variant/80">Details &amp; Evidence</span>
          </nav>

          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-space-md">
            <div className="flex flex-col gap-space-xs">
              <div className="flex flex-wrap items-center gap-space-xs">
                <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
                  Action Details &amp; Verified Evidence
                </h1>
                <span className="bg-primary-container text-on-primary font-label-sm text-label-sm px-space-sm py-1 rounded-full uppercase tracking-wider font-semibold">
                  PHYSICAL ACTION: COMPLETED
                </span>
                <span
                  className={`font-label-sm text-label-sm px-space-sm py-1 rounded-full flex items-center gap-1 font-semibold ${
                    reviewState === 'accepted'
                      ? 'bg-secondary-container text-on-secondary-container'
                      : reviewState === 'pending'
                        ? 'bg-tertiary-fixed text-tertiary'
                        : 'bg-error-container text-on-error-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {reviewState === 'accepted'
                      ? 'task_alt'
                      : reviewState === 'pending'
                        ? 'hourglass_top'
                        : 'cancel'}
                  </span>
                  {reviewState === 'accepted'
                    ? 'EVIDENCE ACCEPTED & REVIEWED'
                    : reviewState === 'pending'
                      ? 'EVIDENCE PENDING AUDITOR REVIEW'
                      : 'EVIDENCE REJECTED • RESUBMISSION NEEDED'}
                </span>
                <span className="bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm px-space-sm py-1 rounded-full uppercase tracking-wider font-semibold">
                  IMPACT: UNPROVEN / PENDING MEASUREMENT
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-3xl">
                Public verification ledger tracking physical dust dampening, municipal execution, multi-party sign-offs,
                and atmospheric sensor correlation along Ward 48 corridor.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-space-sm">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="flex items-center gap-space-xs bg-surface-container-low hover:bg-surface-container text-primary font-label-md text-label-md px-space-md py-2.5 rounded-lg transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                <span>Download Audit PDF</span>
              </button>
              <button
                type="button"
                onClick={handleShareNoticeboard}
                className="flex items-center gap-space-xs bg-surface-container-low hover:bg-surface-container text-primary font-label-md text-label-md px-space-md py-2.5 rounded-lg transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">share</span>
                <span>Share Noticeboard</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('impactproof')}
                className="flex items-center gap-space-xs bg-primary-container text-on-primary hover:bg-primary font-label-md text-label-md px-space-md py-2.5 rounded-lg transition-all shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">insights</span>
                <span>View in ImpactProof</span>
              </button>
            </div>
          </div>

          {/* Quick Metadata Grid Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm pt-space-xs">
            <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant">PHYSICAL ACTION STATUS</span>
              <span className="font-label-md text-label-md text-secondary font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>Completed (On Time)
              </span>
            </div>
            <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant">EVIDENCE REVIEW STATUS</span>
              <span className="font-label-md text-label-md text-primary font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-secondary">assignment_turned_in</span>
                {reviewState === 'accepted'
                  ? 'Evidence Accepted & Reviewed'
                  : reviewState === 'pending'
                    ? 'Awaiting Auditor Decision'
                    : 'Rejected for Re-verification'}
              </span>
            </div>
            <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant">ATMOSPHERIC IMPACT STATUS</span>
              <span className="font-label-md text-label-md text-on-surface-variant font-semibold">
                Not Yet Proven / Measured
              </span>
            </div>
            <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant">CORRIDOR &amp; TIME</span>
              <span className="font-label-md text-label-md text-primary font-semibold">
                10 No. Mkt • Nov 28, 12:45 PM
              </span>
            </div>
          </div>
        </div>

        {/* 4. Progress Timeline (5 Stages) */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline-sm text-headline-sm text-primary flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-secondary text-[22px]">timeline</span>
              Civic Action Progression Lifecycle
            </h2>
            <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low px-space-sm py-1 rounded-full">
              All 5 Protocol Gates Cleared
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-space-sm relative">
            {[
              {
                stage: 'Stage 01',
                title: 'Reported',
                time: 'Nov 26 • 11:42 AM',
                desc: 'Citizen road silt liftoff logged along Ward 48 corridor.',
                active: false,
              },
              {
                stage: 'Stage 02',
                title: 'Reviewed',
                time: 'Nov 26 • 02:15 PM',
                desc: 'Evaluated by Society Taskforce Lead for school transit hours.',
                active: false,
              },
              {
                stage: 'Stage 03',
                title: 'Approved',
                time: 'Nov 27 • 09:30 AM',
                desc: 'Sanitation Engineer added corridor to Route #12 misting run.',
                active: false,
              },
              {
                stage: 'Stage 04',
                title: 'In Progress',
                time: 'Nov 28 • 11:30 AM',
                desc: 'BMC Tanker Unit #04 active along 900m unpaved corridor.',
                active: false,
              },
              {
                stage: 'Stage 05',
                title: 'Completed',
                time: 'Nov 28 • 12:45 PM',
                desc: 'Dampening run finished; physical evidence submitted for review.',
                active: true,
              },
            ].map((s) => (
              <div
                key={s.stage}
                className={`flex flex-col gap-space-xs p-space-md rounded-lg relative ${
                  s.active ? 'bg-secondary-container/40 shadow-sm' : 'bg-surface-container-low'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-label-sm text-label-sm font-bold uppercase tracking-wider ${
                      s.active ? 'text-on-secondary-container' : 'text-secondary'
                    }`}
                  >
                    {s.stage}
                  </span>
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    {s.active ? 'task_alt' : 'check_circle'}
                  </span>
                </div>
                <span className="font-label-md text-label-md text-primary font-bold">{s.title}</span>
                <span
                  className={`font-body-sm text-body-sm ${
                    s.active ? 'text-secondary font-semibold' : 'text-on-surface-variant'
                  }`}
                >
                  {s.time}
                </span>
                <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 2 & 3 Split: Originating Report VS Approved Action Plan */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          <div className="lg:col-span-5 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-tertiary-container text-[20px]">campaign</span>
                <h2 className="font-headline-sm text-headline-sm text-primary">Originating Citizen Report</h2>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low px-2 py-0.5 rounded">
                #BW-REP-48-1126
              </span>
            </div>

            <div className="flex flex-col gap-space-xs">
              <div className="relative w-full h-56 rounded-lg overflow-hidden bg-surface-container shadow-inner">
                <SafeImage
                  src={IMAGES.actionCitizenPhoto}
                  alt="Dusty Bhopal urban street citizen report photo"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 bg-surface-container-lowest/90 backdrop-blur-md px-2 py-1 rounded text-primary font-label-sm text-label-sm font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-error">cloud_sync</span>
                  PM10 Peak: 342 µg/m³
                </div>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant italic">
                Original Citizen Report Photo: Severe dry silt resuspension triggered by auto-rickshaws and transit buses
                on unpaved road shoulder.
              </p>
            </div>

            <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-space-xs">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-primary">mic</span>
                  Bilingual Audio Transcription
                </span>
                <span className="font-label-sm text-label-sm text-secondary font-bold">14 sec audio</span>
              </div>
              <p className="font-body-md text-body-md text-primary font-medium italic">
                &ldquo;10 Number Market se E-5 park ke mod par bahut dhool ud rahi hai auto nikalne se, bachhon ko saans
                lene me dikkat ho rahi hai.&rdquo;
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                (Translation: Heavy dust kicked up by auto-rickshaws at the curve from 10 No. Market to E-5 park; school
                children are experiencing breathing irritation.)
              </p>
            </div>

            <div className="flex flex-col gap-space-xs pt-space-xs">
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-on-surface-variant">Report Category:</span>
                <span className="text-primary font-semibold">Unpaved Road Dust (सड़क की धूल)</span>
              </div>
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-on-surface-variant">Reported By:</span>
                <span className="text-primary font-semibold flex items-center gap-1">
                  Resident Lead (Sector E-7)
                  <span className="bg-secondary-container/60 text-on-secondary-container font-label-sm text-label-sm px-1.5 py-0.5 rounded font-bold">
                    98% Trust
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-on-surface-variant">Timestamp:</span>
                <span className="text-primary font-semibold">Nov 26, 2024 • 11:42 AM IST</span>
              </div>

              <div className="mt-2 bg-surface-container-high/60 p-2.5 rounded-lg flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] text-secondary mt-0.5">shield</span>
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm text-primary font-bold">Privacy Protocol Active</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Location generalized to nearest 250m² urban road corridor per BreatheWise Public Safety Standards.
                    Exact resident GPS obscured.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between gap-space-md">
            <div className="flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-secondary text-[22px]">assignment_turned_in</span>
                  <h2 className="font-headline-sm text-headline-sm text-primary">Approved Action Protocol</h2>
                </div>
                <span className="bg-surface-container text-primary font-label-sm text-label-sm px-2.5 py-1 rounded-full font-bold">
                  BMC ROUTE #12
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline-sm text-headline-sm text-primary font-bold">{actionTitle}</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Suppress loose respirable silt resuspension during midday peak transit hours (11:30 AM - 01:30 PM)
                  along 900m unpaved earthen shoulder to protect pedestrians, local street vendors, and nearby
                  schoolchildren.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md bg-surface-container-low p-space-md rounded-xl">
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                    Municipal Oversight
                  </span>
                  <span className="font-label-md text-label-md text-primary font-bold">Er. N. K. Mishra</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Assistant Municipal Engineer, BMC Ward 48 Sanitation
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                    Community Overseer
                  </span>
                  <span className="font-label-md text-label-md text-primary font-bold">Priya Sharma</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Gulmohar Clean Air Taskforce Society Lead
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                    Equipment Dispatched
                  </span>
                  <span className="font-label-md text-label-md text-primary font-bold">BMC Tanker Unit #04</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Reg: MP-04-HE-1922 (6,000L Capacity Mist System)
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                    Target Corridor Span
                  </span>
                  <span className="font-label-md text-label-md text-primary font-bold">900m Earthen Shoulder</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    10 No. Market Link to Sector E-5 Park junction
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-space-xs">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-bold tracking-wider">
                  Mandatory Operating Procedures
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    '100% Non-potable treated STP water',
                    'Low-pressure broad dispersion nozzles',
                    'Zero puddle pooling in roadside drains',
                    'Photographic Exif Geotag submission',
                  ].map((proc) => (
                    <div key={proc} className="flex items-center gap-2 p-2 rounded bg-surface-container-lowest shadow-sm">
                      <span className="material-symbols-outlined text-secondary text-[18px]">done</span>
                      <span className="font-body-sm text-body-sm text-primary">{proc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between bg-surface-container-low px-space-md py-space-sm rounded-lg">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">alarm_on</span>
                <span className="font-body-sm text-body-sm text-primary">
                  Execution Window: Target 14:00 • Completed 12:45 PM IST
                </span>
              </div>
              <span className="font-label-sm text-label-sm text-secondary font-bold uppercase tracking-wider">
                On Schedule (75 min early)
              </span>
            </div>
          </div>
        </div>

        {/* 5. Submitted Completion Evidence & Supporting Proofs */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-secondary text-[24px]">photo_camera</span>
              <h2 className="font-headline-sm text-headline-sm text-primary">
                Submitted Completion Evidence &amp; Field Telemetry
              </h2>
            </div>
            <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low px-space-sm py-1 rounded-full">
              Submission Timestamp: Nov 28, 2024 • 12:45 PM IST
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
            <div className="lg:col-span-7 flex flex-col gap-space-xs">
              <div className="relative w-full h-80 rounded-xl overflow-hidden bg-surface-container shadow-md">
                <SafeImage
                  src={IMAGES.actionTankerPhoto}
                  alt="Municipal green dust suppression tanker truck spraying fine mist"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 bg-surface-container-lowest/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-primary shadow-sm flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[16px]">location_on</span>
                  <span className="font-label-sm text-label-sm font-bold">
                    23.2188° N, 77.4331° E • Geotagged Photo (Pilot Demo)
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between px-1 gap-2">
                <span className="font-body-sm text-body-sm text-on-surface-variant italic">
                  Evidence Photo: BMC Dust Suppression Unit #04 executing targeted misting along the 10 Number Market
                  outer corridor.
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-2 py-0.5 rounded font-medium shrink-0">
                  Pilot Demonstration Record
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-space-md">
              <div className="flex flex-col gap-space-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-bold tracking-wider">
                    Physical Action Telemetry
                  </span>
                  <span className="font-label-sm text-label-sm text-tertiary-container bg-surface-container px-2 py-0.5 rounded">
                    Illustrative Pilot Demo Data
                  </span>
                </div>
                <div className="bg-surface-container-low p-space-md rounded-xl flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-on-surface-variant">Ground Dampening Crust:</span>
                    <span className="text-primary font-bold">12 - 15 mm Depth</span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-on-surface-variant">Treated Recycled Water:</span>
                    <span className="text-primary font-bold">2,480 Liters Expended</span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-on-surface-variant">Water Source Facility:</span>
                    <span className="text-primary font-bold">Shahpura STP (Tertiary)</span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-on-surface-variant">Drinking Water Diverted:</span>
                    <span className="text-secondary font-bold">0 Liters (Strict 0% Potable)</span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-on-surface-variant">Linear Corridor Covered:</span>
                    <span className="text-primary font-bold">920 Meters (Goal: 900m)</span>
                  </div>
                </div>

                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-bold tracking-wider mt-1">
                  Supporting Field Attachments
                </span>
                <div className="flex flex-col gap-2">
                  {[
                    {
                      icon: 'route',
                      title: 'BMC Route Dispatch Manifest (Demo)',
                      meta: 'Route log & driver schedule • 420 KB',
                    },
                    {
                      icon: 'water_drop',
                      title: 'Shahpura STP Delivery Batch (Demo)',
                      meta: 'Non-potable compliance sheet • 1.2 MB',
                    },
                    {
                      icon: 'draw',
                      title: 'Community Witness Observation (Demo)',
                      meta: 'Co-signed BMC & local market rep • 840 KB',
                    },
                    ...uploadedProofs.map((f) => ({
                      icon: 'upload_file',
                      title: f.name,
                      meta: `Uploaded field proof • ${f.size}`,
                    })),
                  ].map((att, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="material-symbols-outlined text-secondary text-[20px] shrink-0">
                          {att.icon}
                        </span>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-md text-label-md text-primary font-bold truncate">
                            {att.title}
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">{att.meta}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadAttachment(att.title)}
                        className="text-primary hover:text-secondary p-1 shrink-0"
                        aria-label={`Download ${att.title}`}
                      >
                        <span className="material-symbols-outlined text-[18px]">download</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-space-sm rounded-lg bg-surface-container-high/40 flex items-center justify-between gap-space-sm">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">add_photo_alternate</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Supplementary Proofs (Field Auditor portal)
                  </span>
                </div>
                <label className="cursor-pointer font-label-sm text-label-sm text-primary font-bold px-3 py-1.5 rounded bg-surface-container-lowest hover:bg-surface-container shadow-sm transition-all">
                  Upload Files
                  <input type="file" onChange={handleProofUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* 6. Evidence Review Status & Auditor Sign-Off */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs pb-space-xs">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-secondary text-[22px]">policy</span>
              <h2 className="font-headline-sm text-headline-sm text-primary">
                Multi-Party Evidence Review &amp; Auditor Sign-Off
              </h2>
            </div>

            <div className="flex items-center bg-surface-container-low p-1 rounded-full font-label-sm text-label-sm">
              <span className="px-2.5 py-1 text-on-surface-variant font-medium">Review State:</span>
              {(['pending', 'accepted', 'rejected'] as ReviewState[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setReviewState(st);
                    onShowToast(`Audit review state switched to ${st.toUpperCase()}.`);
                  }}
                  className={`px-3 py-1 rounded-full transition-colors ${
                    reviewState === st
                      ? 'bg-primary-container text-on-primary font-bold shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {st === 'pending' ? 'Pending' : st === 'accepted' ? 'Accepted (Active)' : 'Rejected'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
            <div className="bg-surface-container-low p-space-md rounded-xl flex flex-col gap-space-xs">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                Reviewing Authority
              </span>
              <span className="font-label-md text-label-md text-primary font-bold">
                Gulmohar RWA Clean Air Audit Committee
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                In coordination with Ward 48 Municipal Sentry Board
              </span>
              <div className="mt-2 pt-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[18px]">verified_user</span>
                <span className="font-label-sm text-label-sm text-secondary font-bold">
                  Joint Multi-Stakeholder Quorum
                </span>
              </div>
            </div>

            <div className="bg-surface-container-low p-space-md rounded-xl flex flex-col gap-space-xs">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                Lead Certifying Officer
              </span>
              <div className="flex items-center gap-space-xs">
                <SafeImage
                  src={IMAGES.priyaAuditorAvatar}
                  alt="Priya Sharma, Civic Environmental Auditor"
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md text-primary font-bold">Priya Sharma</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Environmental Sentry (Tier 3)
                  </span>
                </div>
              </div>
              <span className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Review Timestamp: Nov 28, 2024 at 02:30 PM IST
              </span>
            </div>

            <div
              className={`p-space-md rounded-xl flex flex-col gap-space-xs ${
                reviewState === 'accepted'
                  ? 'bg-secondary-container/30'
                  : reviewState === 'pending'
                    ? 'bg-tertiary-fixed/40'
                    : 'bg-error-container/30'
              }`}
            >
              <span className="font-label-sm text-label-sm text-on-secondary-container uppercase font-bold">
                Determination Verdict
              </span>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[24px]">gavel</span>
                <span className="font-headline-sm text-headline-sm text-primary font-bold">
                  {reviewState === 'accepted'
                    ? 'EVIDENCE REVIEW: PROTOCOL COMPLIANT (PILOT DEMO)'
                    : reviewState === 'pending'
                      ? 'EVIDENCE REVIEW: PENDING VERIFIER SIGN-OFF'
                      : 'EVIDENCE REVIEW: REQUIRES PHOTO RE-UPLOAD'}
                </span>
              </div>
              <span className="font-body-sm text-body-sm text-on-surface-variant font-medium">
                {reviewState === 'accepted' ? (
                  <>
                    Physical execution verified per protocol.{' '}
                    <strong>Ambient Air Quality Impact Unverified</strong> (requires multi-station regional
                    monitoring).
                  </>
                ) : reviewState === 'pending' ? (
                  'Awaiting final Ward 48 Municipal Overseer physical site check.'
                ) : (
                  'Geotag EXIF mismatch flagged for supplemental verification.'
                )}
              </span>
            </div>
          </div>

          <div className="bg-surface-container-low p-space-md rounded-xl flex flex-col gap-space-xs">
            <span className="font-label-sm text-label-sm text-primary font-bold uppercase tracking-wider">
              Formal Evidence Review Finding
            </span>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              &ldquo;Field review confirms compliance with the physical misting protocol along the 900m unpaved
              corridor using non-potable treated STP water without surface ponding or runoff. This certification pertains
              strictly to physical operational execution and documentation. Ambient air quality impact remains unverified
              and is subject to broader meteorological and atmospheric factors.&rdquo;
            </p>
          </div>
        </div>

        {/* 7. Atmospheric Reality vs. Physical Action */}
        <div className="bg-surface-container p-space-lg rounded-xl shadow-md flex flex-col gap-space-md relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-space-xs">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-primary text-[24px]">science</span>
              <h2 className="font-headline-sm text-headline-sm text-primary font-bold">
                Atmospheric Reality vs. Physical Civic Action
              </h2>
            </div>
            <span className="bg-primary-container text-on-primary font-label-sm text-label-sm px-3 py-1 rounded-full font-bold uppercase tracking-wider">
              Scientific Transparency Standard
            </span>
          </div>

          <div className="bg-surface-container-lowest p-space-md rounded-lg shadow-sm border-l-4 border-secondary">
            <p className="font-headline-sm text-headline-sm text-primary font-semibold">
              Scientific Integrity &amp; Transparency Statement
            </p>
            <p className="font-body-md text-body-md text-primary font-medium mt-2 leading-relaxed bg-surface-container-low p-3 rounded-lg">
              &ldquo;Completing a physical dust-control action does not automatically establish an improvement in
              ambient air quality. Local readings may be affected by weather, wind conditions, thermal inversions and
              regional pollution sources. Comparable measurements and documented monitoring conditions are needed to
              assess impact.&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
            <div className="bg-surface-container-lowest p-space-md rounded-xl flex flex-col gap-space-xs">
              <div className="flex items-center gap-2 text-secondary">
                <span className="material-symbols-outlined text-[20px]">check_circle</span>
                <span className="font-label-md text-label-md font-bold uppercase">1. Physical Action Verified</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                <strong>100% Executed.</strong> The unpaved road shoulder was thoroughly saturated to minimize mechanical
                tire shear and silt resuspension during peak midday transit.
              </p>
            </div>
            <div className="bg-surface-container-lowest p-space-md rounded-xl flex flex-col gap-space-xs">
              <div className="flex items-center gap-2 text-tertiary-container">
                <span className="material-symbols-outlined text-[20px]">sensors</span>
                <span className="font-label-md text-label-md font-bold uppercase">2. Localized Micro-Impact</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Stationary sensor Node #BPL-048-A (55m away) recorded a -54 µg/m³ PM10 change. Regional ambient air at
                MPPCB Paryavaran Parisar stayed AQI 264 (Poor).{' '}
                <span className="block mt-1 font-label-sm text-label-sm text-tertiary-container font-semibold">
                  (Illustrative Pilot Demo Data — Not Independently Verified)
                </span>
              </p>
            </div>
            <div className="bg-surface-container-lowest p-space-md rounded-xl flex flex-col gap-space-xs">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined text-[20px]">groups</span>
                <span className="font-label-md text-label-md font-bold uppercase">3. Corridor Community Scope</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Potential community beneficiaries — impact not yet measured (midday pedestrian &amp; school traffic
                corridor). Interventions are evaluated honestly without conflating localized surface dampening with
                regional airshed cleansing.
              </p>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-space-md rounded-xl flex flex-col gap-space-sm">
            <div className="flex flex-wrap items-center justify-between gap-space-xs">
              <div className="flex flex-col">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-label-md text-label-md text-primary font-bold">
                    Micro-Corridor Sensor Reading vs. Regional Background AQI
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-2 py-0.5 rounded font-semibold">
                    Illustrative Pilot Demo Data — Not Independently Verified
                  </span>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Node #BPL-048-A (Arera E-5 Shoulder) vs MPPCB Paryavaran Parisar Benchmark
                </span>
              </div>
              <div className="flex items-center gap-space-md font-label-sm text-label-sm">
                <span className="flex items-center gap-1 text-secondary font-bold">
                  <span className="w-3 h-1 bg-secondary rounded-full inline-block" /> Local Corridor (PM10)
                </span>
                <span className="flex items-center gap-1 text-on-surface-variant font-bold">
                  <span className="w-3 h-1 bg-on-surface-variant/40 rounded-full inline-block" /> Regional Citywide
                  Background
                </span>
              </div>
            </div>
            <div className="w-full h-32 relative">
              <svg
                className="w-full h-full text-secondary"
                fill="none"
                preserveAspectRatio="none"
                viewBox="0 0 800 120"
                xmlns="http://www.w3.org/2000/svg"
              >
                <line stroke="currentColor" strokeDasharray="4 4" strokeOpacity="0.08" x1="0" x2="800" y1="20" y2="20" />
                <line stroke="currentColor" strokeDasharray="4 4" strokeOpacity="0.08" x1="0" x2="800" y1="60" y2="60" />
                <line
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  strokeOpacity="0.08"
                  x1="0"
                  x2="800"
                  y1="100"
                  y2="100"
                />
                <path
                  d="M0,45 Q200,42 400,44 T800,46"
                  fill="none"
                  opacity="0.6"
                  stroke="#717973"
                  strokeDasharray="6 4"
                  strokeWidth="2.5"
                />
                <path
                  d="M0,35 L180,38 L240,88 L340,95 L480,92 L580,78 L700,42 L800,39"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="3"
                />
                <path
                  d="M180,38 L240,88 L340,95 L480,92 L580,78 L700,42 L700,115 L180,115 Z"
                  fill="currentColor"
                  fillOpacity="0.08"
                />
                <circle cx="240" cy="88" fill="#006c48" r="5" />
                <circle cx="480" cy="92" fill="#006c48" r="5" />
              </svg>
            </div>
            <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm px-1">
              <span>11:00 AM (Pre-Misting Baseline)</span>
              <span className="text-secondary font-bold">12:15 PM (Target Suppression Active — Demo Data)</span>
              <span>02:30 PM (Solar Soil Dryout)</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs pt-space-xs">
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Data presented for demonstration purposes. Impact assessment requires structured monitoring campaigns.
            </span>
            <button
              type="button"
              onClick={() => onNavigate('impactproof')}
              className="inline-flex items-center gap-1 font-label-md text-label-md text-primary font-bold hover:text-secondary transition-colors"
            >
              <span>Explore Correlated Telemetry in ImpactProof Analytics</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* 8. Action Audit Log & Discussion Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          <div className="lg:col-span-7 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-secondary text-[20px]">assignment</span>
                <h2 className="font-headline-sm text-headline-sm text-primary">Field Execution Log</h2>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low px-2 py-0.5 rounded">
                Verified Operational Run
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm bg-surface-container-low p-space-md rounded-xl">
              <div className="flex flex-col gap-0.5">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                  Action Date &amp; Window
                </span>
                <span className="font-label-md text-label-md text-primary font-bold">
                  Nov 28, 2024 • 11:30 AM – 12:45 PM IST
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                  Operations Lead &amp; Equipment
                </span>
                <span className="font-label-md text-label-md text-primary font-bold">
                  Er. N. K. Mishra • BMC Tanker #04
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  6,000L Misting Tanker (Tertiary STP Water)
                </span>
              </div>
              <div className="flex flex-col gap-0.5 sm:col-span-2">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                  General Corridor &amp; Location
                </span>
                <span className="font-label-md text-label-md text-primary font-bold">
                  10 No. Market Outer Service Road, Sector E-5, Arera Colony
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Unpaved earthen road shoulder (approx. 900m length)
                </span>
              </div>
              <div className="flex flex-col gap-0.5 sm:col-span-2">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                  Operational Execution Notes
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Dampening crust target of 12–15 mm achieved across target span with fine-mist nozzles; zero pooling or
                  runoff into roadside stormwater drains.
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-space-sm pt-space-xs">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-bold tracking-wider">
                Operational Milestones
              </span>
              <div className="flex items-start gap-space-sm p-space-sm rounded-lg bg-surface-container-low">
                <span className="material-symbols-outlined text-secondary text-[18px] mt-0.5">verified</span>
                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-label-md text-label-md text-primary font-bold">
                      Physical Protocol Review Accepted
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">Nov 28, 02:30 PM</span>
                  </div>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Field auditor Priya Sharma confirmed completion of misting procedure according to municipal
                    specifications.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-space-sm p-space-sm rounded-lg bg-surface-container-low">
                <span className="material-symbols-outlined text-secondary text-[18px] mt-0.5">task_alt</span>
                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-label-md text-label-md text-primary font-bold">Field Evidence Lodged</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">Nov 28, 12:45 PM</span>
                  </div>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Photographic evidence and water facility delivery documentation submitted by BMC sanitation crew.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between gap-space-md">
            <div className="flex flex-col gap-space-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-secondary text-[20px]">forum</span>
                  <h2 className="font-headline-sm text-headline-sm text-primary">
                    Community Field Notes &amp; Observations
                  </h2>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low px-2 py-0.5 rounded">
                  Resident Logs
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-surface-container-high/60 flex items-start gap-2">
                <span className="material-symbols-outlined text-secondary text-[18px] mt-0.5">info</span>
                <p className="font-label-sm text-label-sm text-on-surface-variant">
                  <strong>Important Notice:</strong> Resident observations reflect visual surface dampness and drying
                  times only, and do not measure airborne particulate concentrations.
                </p>
              </div>
              <div className="flex flex-col gap-space-xs max-h-64 overflow-y-auto">
                {observations.map((obs) => (
                  <div key={obs.id} className="bg-surface-container-low p-space-sm rounded-lg flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="font-label-md text-label-md text-primary font-bold">{obs.author}</span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">{obs.role}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">&ldquo;{obs.text}&rdquo;</p>
                    <span className="font-label-sm text-label-sm text-outline">{obs.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-space-xs pt-space-xs">
              <label
                htmlFor="community-observation"
                className="font-label-sm text-label-sm text-primary font-bold uppercase"
              >
                Log Post-Action Field Observation
              </label>
              <div className="flex flex-col gap-2">
                <textarea
                  id="community-observation"
                  rows={2}
                  value={newObservation}
                  onChange={(e) => setNewObservation(e.target.value)}
                  placeholder="Report dust recurrence, dry spots, or driver observations..."
                  className="w-full bg-surface-container-low text-primary p-2.5 rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 placeholder:text-on-surface-variant/60"
                />
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">person</span>
                    Logged as Society Member
                  </span>
                  <button
                    type="button"
                    onClick={handlePostObservation}
                    className="bg-primary text-on-primary font-label-md text-label-md px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors shadow-sm font-semibold"
                  >
                    Post Observation
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

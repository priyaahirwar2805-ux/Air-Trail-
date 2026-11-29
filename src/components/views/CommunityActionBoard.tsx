import React, { useMemo, useState } from 'react';
import { IMAGES } from '../../data/mockBhopalData';
import { ActionSector, ActionStatus, CommunityActionItem } from '../../types/breathewise';
import { downloadTextFile } from '../../utils/exportUtils';
import { SafeImage } from '../SafeImage';

interface CommunityActionBoardProps {
  actions: CommunityActionItem[];
  selectedActionId: string;
  onSelectAction: (id: string) => void;
  onOpenActionDetails: (id: string) => void;
  onVoteProposal: (id: string) => void;
  onWitnessSignOff: (id: string) => void;
  onProposeAction: (payload: {
    title: string;
    sector: ActionSector;
    lead: string;
    specifics: string;
  }) => void;
  onShowToast: (msg: string) => void;
}

const SECTORS: ActionSector[] = [
  'Road Dust Suppression',
  'Green Barrier Planting',
  'Construction Netting Compliance',
  'Waste Burning Vigilance',
];

const STATUS_TABS: ('All' | ActionStatus)[] = [
  'All',
  'Pending Approval',
  'In Progress',
  'Under Review',
  'Verified',
];

export const CommunityActionBoard: React.FC<CommunityActionBoardProps> = ({
  actions,
  selectedActionId,
  onSelectAction,
  onOpenActionDetails,
  onVoteProposal,
  onWitnessSignOff,
  onProposeAction,
  onShowToast,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | ActionStatus>('All');
  const [sectorFilter, setSectorFilter] = useState<'All' | ActionSector>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showMapView, setShowMapView] = useState(false);
  const [showProposeModal, setShowProposeModal] = useState(false);

  // Proposal Modal form state
  const [propTitle, setPropTitle] = useState('');
  const [propSector, setPropSector] = useState<ActionSector>('Road Dust Suppression');
  const [propLead, setPropLead] = useState('Priya Sharma (Gulmohar RWA)');
  const [propSpecifics, setPropSpecifics] = useState('');

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: actions.length,
      'Pending Approval': 0,
      'In Progress': 0,
      'Under Review': 0,
      Verified: 0,
    };
    actions.forEach((a) => {
      counts[a.status] = (counts[a.status] || 0) + 1;
    });
    return counts;
  }, [actions]);

  const sectorCounts = useMemo(() => {
    const map: Record<ActionSector, number> = {
      'Road Dust Suppression': 0,
      'Green Barrier Planting': 0,
      'Construction Netting Compliance': 0,
      'Waste Burning Vigilance': 0,
    };
    actions.forEach((a) => {
      map[a.sector] = (map[a.sector] || 0) + 1;
    });
    return map;
  }, [actions]);

  const filteredActions = useMemo(() => {
    return actions.filter((item) => {
      const matchStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchSector = sectorFilter === 'All' || item.sector === sectorFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.lead.toLowerCase().includes(q) ||
        item.sector.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);
      return matchStatus && matchSector && matchSearch;
    });
  }, [actions, statusFilter, sectorFilter, searchQuery]);

  const selectedAction = useMemo(
    () => actions.find((a) => a.id === selectedActionId) || actions[0],
    [actions, selectedActionId]
  );

  const handleProposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propTitle.trim() || !propLead.trim() || !propSpecifics.trim()) return;
    onProposeAction({
      title: propTitle.trim(),
      sector: propSector,
      lead: propLead.trim(),
      specifics: propSpecifics.trim(),
    });
    setPropTitle('');
    setPropSpecifics('');
    setShowProposeModal(false);
  };

  const handleDownloadInspectorPdf = (item: CommunityActionItem) => {
    const content = [
      'BREATHEWISE BHOPAL — CIVIC ACTION AUDIT RECORD',
      `Record: ${item.inspectorSummary.recordId}`,
      `Title: ${item.title}`,
      `Status: ${item.statusBadge}`,
      `Sector: ${item.sector}`,
      `Corridor: ${item.inspectorSummary.corridor}`,
      `Lead: ${item.lead}`,
      '',
      'SIGN-OFF CONSENSUS LEDGER:',
      ...item.inspectorSummary.verifiers.map(
        (v) => `- ${v.name} (${v.role}): ${v.status === 'signed' ? v.date || 'Signed' : 'Pending'}`
      ),
      '',
      `TELEMETRY NOTE: ${item.inspectorSummary.telemetryNote}`,
      `PRE-INTERVENTION PM10: ${item.inspectorSummary.prePm10} ug/m3`,
    ].join('\n');
    downloadTextFile(`breathewise-${item.id.toLowerCase()}-audit.txt`, content);
    onShowToast(`Audit dossier downloaded for ${item.id}.`);
  };

  const signedCount = selectedAction.inspectorSummary.verifiers.filter((v) => v.status === 'signed').length;
  const totalVerifiers = selectedAction.inspectorSummary.verifiers.length;
  const allSigned = signedCount >= totalVerifiers;

  return (
    <div className="flex flex-col w-full">
      <div className="relative w-full overflow-hidden">
        <div className="absolute -top-24 right-1/4 w-96 h-96 bg-secondary-container/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 left-10 w-72 h-72 bg-surface-container-high/60 rounded-full blur-2xl pointer-events-none" />

        <div className="w-full max-w-[1280px] mx-auto px-gutter py-space-lg flex flex-col gap-space-lg relative z-10">
          {/* Header & Metric Overview Banner */}
          <section className="relative bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col xl:flex-row justify-between items-start xl:items-center gap-space-lg">
            <div className="flex flex-col gap-space-xs max-w-2xl">
              <div className="flex flex-wrap items-center gap-space-xs">
                <span className="inline-flex items-center gap-1 bg-primary text-on-primary px-space-xs py-0.5 rounded-full font-label-sm text-label-sm uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary-container inline-block" />
                  Pilot Sector E-5 to 10 No. Market
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-secondary">verified</span>
                  Citizen-Municipal Oversight
                </span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
                Gulmohar &amp; Arera Colony Clean Air Taskforce
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Society Cluster #14 transparent road dust mitigation pilot. Every action follows our rigorous{' '}
                <span className="text-primary font-semibold">
                  Problem → Approved Action → Completion Record → Evidence Verification
                </span>{' '}
                protocol.
              </p>
              <div className="flex flex-wrap items-center gap-space-md pt-space-xs">
                <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-primary">pin_drop</span>
                  Bhopal Ward 48 • Zone 10
                </span>
                <span className="text-outline-variant">•</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-secondary">schedule</span>
                  Next Taskforce Standup: Today 6:30 PM (E-5 Community Hall)
                </span>
              </div>
            </div>

            <div className="w-full xl:w-auto flex flex-col sm:flex-row xl:flex-col items-stretch sm:items-center xl:items-end justify-between gap-space-md bg-surface-container-low p-space-md rounded-xl">
              <div className="grid grid-cols-4 gap-space-md text-center">
                <div className="flex flex-col items-center">
                  <span className="font-headline-lg text-headline-lg text-secondary font-bold tabular-nums">
                    {17 + statusCounts['Verified']}
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Completed</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-headline-lg text-headline-lg text-primary font-bold tabular-nums">
                    {5 + statusCounts['In Progress']}
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">In Progress</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-headline-lg text-headline-lg text-tertiary-container font-bold tabular-nums">
                    {2 + statusCounts['Under Review']}
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Review</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-headline-lg text-headline-lg text-on-surface font-bold tabular-nums">142</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Families</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProposeModal(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-space-xs bg-primary hover:bg-primary-container text-on-primary px-space-lg py-2.5 rounded-full font-label-md text-label-md transition-all shadow-[0_2px_8px_rgba(27,67,50,0.15)] hover:scale-[1.01] active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-[18px]">add_task</span>
                + Propose / Report New Action
              </button>
            </div>
          </section>

          {/* Transparency Workflow Explanation Banner */}
          <section className="bg-surface-container-high rounded-xl p-space-md shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-sm">
                <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
                  <span className="material-symbols-outlined text-[18px]">rule</span>
                </div>
                <div>
                  <p className="font-label-md text-label-md text-primary font-bold">
                    The BreatheWise Civic Transparency Protocol
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    We separate tangible task completion (physical intervention) from verified atmospheric impact (air
                    sensor delta data).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto text-on-surface-variant font-label-sm text-label-sm py-1">
                <span className="px-2 py-1 bg-surface-container-lowest rounded-md text-primary font-medium shrink-0">
                  1. Problem Logged
                </span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                <span className="px-2 py-1 bg-surface-container-lowest rounded-md text-primary font-medium shrink-0">
                  2. Society Consensus
                </span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                <span className="px-2 py-1 bg-surface-container-lowest rounded-md text-primary font-medium shrink-0">
                  3. Field Execution
                </span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                <span className="px-2 py-1 bg-secondary-container text-on-secondary-container font-semibold rounded-md shrink-0">
                  4. Resident Evidence Sign-off
                </span>
              </div>
            </div>
          </section>

          {/* Filter Controls & Domain Selector */}
          <section className="flex flex-col gap-space-sm">
            <div className="flex flex-wrap items-center justify-between gap-space-sm">
              <div className="flex flex-wrap items-center gap-1.5 bg-surface-container-low p-1 rounded-full">
                {STATUS_TABS.map((tab) => {
                  const active = statusFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`px-space-md py-1.5 rounded-full font-label-md text-label-md transition-colors ${
                        active
                          ? 'bg-primary-container text-on-primary shadow-sm font-semibold'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                      }`}
                    >
                      {tab === 'All' ? 'All Actions' : tab} ({statusCounts[tab] || 0})
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-space-xs">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-[18px] text-outline">
                    search
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by road, lead, or sector..."
                    className="h-9 pl-9 pr-3 rounded-full bg-surface-container-lowest font-body-sm text-body-sm text-on-surface outline-none w-56 md:w-64 focus:ring-2 focus:ring-secondary/30 shadow-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowMapView((v) => !v)}
                  className={`h-9 px-space-sm rounded-full font-label-sm text-label-sm inline-flex items-center gap-1 shadow-sm transition-colors ${
                    showMapView
                      ? 'bg-primary-container text-on-primary font-semibold'
                      : 'bg-surface-container-lowest text-primary hover:bg-surface-container-high'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">map</span>
                  {showMapView ? 'List + Map' : 'Map View'}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-space-xs overflow-x-auto py-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider shrink-0 pr-1">
                Filter Sector:
              </span>
              <button
                type="button"
                onClick={() => setSectorFilter('All')}
                className={`px-space-sm py-1 rounded-full font-label-sm text-label-sm whitespace-nowrap transition-colors ${
                  sectorFilter === 'All'
                    ? 'bg-secondary-container/70 text-on-secondary-container font-semibold'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface shadow-sm'
                }`}
              >
                All Sectors ({actions.length})
              </button>
              {SECTORS.map((sector) => {
                const active = sectorFilter === sector;
                return (
                  <button
                    key={sector}
                    type="button"
                    onClick={() => setSectorFilter(active ? 'All' : sector)}
                    className={`px-space-sm py-1 rounded-full font-label-sm text-label-sm whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-secondary-container/70 text-on-secondary-container font-semibold'
                        : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface shadow-sm'
                    }`}
                  >
                    {sector} ({sectorCounts[sector] || 0})
                  </button>
                );
              })}
            </div>
          </section>

          {/* Optional Interactive Corridor Map Drawer */}
          {showMapView && (
            <section className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm border border-outline-variant/20 animate-fadeIn">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-primary">
                    Ward 48 Active Intervention Corridor Map
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Click any corridor pin to focus its inspection dossier on the right.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMapView(false)}
                  className="text-on-surface-variant hover:text-primary text-label-sm font-label-sm font-semibold"
                >
                  Hide Map
                </button>
              </div>
              <div className="relative h-56 rounded-xl overflow-hidden bg-surface-container">
                <SafeImage
                  src={IMAGES.airviewMap}
                  alt="South Bhopal Arera Colony & 10 No. Market Corridor Map"
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/40 via-transparent to-transparent" />
                {filteredActions.slice(0, 4).map((item, idx) => {
                  const positions = [
                    { top: '34%', left: '28%' },
                    { top: '52%', left: '54%' },
                    { top: '26%', left: '72%' },
                    { top: '65%', left: '38%' },
                  ];
                  const pos = positions[idx % positions.length];
                  const isFocused = selectedAction.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectAction(item.id)}
                      style={{ top: pos.top, left: pos.left }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full font-label-sm text-label-sm font-bold shadow-lg flex items-center gap-1 transition-transform ${
                        isFocused
                          ? 'bg-primary text-on-primary scale-110 ring-2 ring-secondary-container'
                          : 'bg-surface-container-lowest text-primary hover:scale-105'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-secondary inline-block" />
                      {item.id}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Main Layout: 2-Column Action Cards + Live Evidence Verification Drawer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* Left: Action Cards Feed (7 Cols) */}
            <div className="lg:col-span-7 flex flex-col gap-space-md">
              {filteredActions.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-xl p-space-xl text-center shadow-sm">
                  <span className="material-symbols-outlined text-[40px] text-outline mb-2">filter_list_off</span>
                  <p className="font-headline-sm text-headline-sm text-primary">No matching community actions</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    Try clearing your search filter or switching status tabs.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('All');
                      setSectorFilter('All');
                      setSearchQuery('');
                    }}
                    className="mt-4 px-4 py-2 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm font-semibold"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                filteredActions.map((item) => {
                  const isSelected = selectedAction.id === item.id;
                  const votePct =
                    item.voteCount !== undefined && item.voteTarget
                      ? Math.min(100, Math.round((item.voteCount / item.voteTarget) * 100))
                      : 0;

                  return (
                    <article
                      key={item.id}
                      onClick={() => onSelectAction(item.id)}
                      className={`bg-surface-container-lowest rounded-xl p-space-md shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col gap-space-sm cursor-pointer ${
                        isSelected ? 'ring-2 ring-secondary/50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-space-sm">
                        <div className="flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-space-xs">
                            {item.status === 'In Progress' && (
                              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                                {item.statusBadge}
                              </span>
                            )}
                            {item.status === 'Under Review' && (
                              <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-tertiary font-label-sm text-label-sm font-semibold flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">policy</span>
                                {item.statusBadge}
                              </span>
                            )}
                            {item.status === 'Verified' && (
                              <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                                {item.statusBadge}
                              </span>
                            )}
                            {item.status === 'Pending Approval' && (
                              <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm font-semibold flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">how_to_vote</span>
                                Needs Consensus ({item.voteCount || 0} of {item.voteTarget || 12} Society Votes)
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                              {item.categoryLabel}
                            </span>
                          </div>
                          <h2 className="font-headline-sm text-headline-sm text-primary font-bold">{item.title}</h2>
                        </div>
                        <span className="material-symbols-outlined text-outline text-[20px] shrink-0">
                          {item.icon}
                        </span>
                      </div>

                      {item.description ? (
                        <p className="font-body-sm text-body-sm text-on-surface-variant">{item.description}</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-xs text-body-sm font-body-sm text-on-surface-variant bg-surface-container-low p-space-sm rounded-lg">
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[18px] text-secondary">person</span>
                            <span>
                              <strong>Lead:</strong> {item.lead}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[18px] text-secondary">schedule</span>
                            <span>
                              <strong>Cadence:</strong> {item.cadenceOrExecution}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[18px] text-secondary">group</span>
                            <span>{item.participantsOrMaterial}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[18px] text-secondary">photo_camera</span>
                            <span>{item.evidenceSummary}</span>
                          </div>
                        </div>
                      )}

                      {item.progressPercent !== undefined && (
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center font-label-sm text-label-sm text-on-surface-variant">
                            <span>Sprinkling Milestone Timeline</span>
                            <span className="font-semibold text-primary">{item.progressLabel}</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                            <div
                              className="h-full bg-secondary rounded-full"
                              style={{ width: `${item.progressPercent}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {item.beforeAfter && (
                        <div className="grid grid-cols-2 gap-space-xs">
                          <div className="relative rounded-lg overflow-hidden bg-surface-container-high h-28">
                            <SafeImage
                              src={item.beforeAfter.beforeUrl}
                              alt="Before road shoulder dust"
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-1.5 left-1.5 bg-inverse-surface/80 text-inverse-on-surface font-label-sm text-label-sm px-1.5 py-0.5 rounded">
                              {item.beforeAfter.beforeLabel}
                            </span>
                          </div>
                          <div className="relative rounded-lg overflow-hidden bg-surface-container-high h-28">
                            <SafeImage
                              src={item.beforeAfter.afterUrl}
                              alt="After gravel and bio-mulch stabilization"
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-1.5 left-1.5 bg-secondary text-on-secondary font-label-sm text-label-sm px-1.5 py-0.5 rounded font-semibold">
                              {item.beforeAfter.afterLabel}
                            </span>
                          </div>
                        </div>
                      )}

                      {item.sensorDelta && (
                        <div className="flex flex-wrap items-center justify-between gap-space-sm bg-secondary-container/20 p-space-sm rounded-lg font-label-sm text-label-sm">
                          <div className="flex items-center gap-2 text-primary font-medium">
                            <span className="material-symbols-outlined text-[16px] text-secondary">trending_down</span>
                            <span>
                              Immediate Sensor Delta: <strong>{item.sensorDelta}</strong> at Gate 3 Station
                            </span>
                          </div>
                          <span className="text-on-secondary-container font-semibold">{item.closedDate}</span>
                        </div>
                      )}

                      {item.status === 'Pending Approval' && item.voteCount !== undefined && (
                        <div className="flex items-center justify-between pt-space-xs gap-space-sm">
                          <div className="w-1/2 flex items-center gap-2">
                            <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                              <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${votePct}%` }} />
                            </div>
                            <span className="font-label-sm text-label-sm text-primary font-semibold whitespace-nowrap">
                              {votePct}% agreed
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onVoteProposal(item.id);
                            }}
                            className={`font-label-sm text-label-sm px-space-md py-1.5 rounded-full font-semibold transition-colors ${
                              item.hasVoted
                                ? 'bg-secondary text-on-secondary'
                                : 'bg-primary-container text-on-primary hover:bg-primary'
                            }`}
                          >
                            {item.hasVoted ? 'Voted ✓' : 'Vote in Favor (1-click)'}
                          </button>
                        </div>
                      )}

                      {item.status !== 'Pending Approval' && (
                        <div className="flex items-center justify-between pt-space-xs">
                          {item.photos ? (
                            <div className="flex items-center gap-space-xs">
                              {item.photos.map((p, idx) => (
                                <div
                                  key={idx}
                                  className="w-12 h-10 rounded-md overflow-hidden bg-surface-container-high relative"
                                >
                                  <SafeImage src={p.url} alt={p.label || 'Evidence thumb'} className="w-full h-full object-cover" />
                                </div>
                              ))}
                              <span className="font-label-sm text-label-sm text-on-surface-variant pl-1">+30 more logs</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-on-surface-variant font-label-sm text-label-sm">
                              {item.status === 'Under Review' ? (
                                <>
                                  <span className="material-symbols-outlined text-[16px] text-tertiary-container">info</span>
                                  <span>Requires 1 final independent resident verify to seal fund release</span>
                                </>
                              ) : (
                                <span>{item.evidenceSummary}</span>
                              )}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectAction(item.id);
                              if (item.status === 'Verified') {
                                onOpenActionDetails(item.id);
                              }
                            }}
                            className={
                              item.status === 'Under Review'
                                ? 'bg-tertiary text-on-tertiary px-space-md py-1.5 rounded-full font-label-sm text-label-sm font-semibold hover:opacity-90 shadow-sm shrink-0'
                                : 'inline-flex items-center gap-1 font-label-sm text-label-sm text-primary hover:text-secondary font-bold py-1 px-2 rounded-md hover:bg-surface-container-low transition-colors shrink-0'
                            }
                          >
                            {item.status === 'Under Review'
                              ? 'Review & Sign Off'
                              : item.status === 'Verified'
                                ? 'View Full Protocol Audit'
                                : 'Audit Logs & Sensor Delta'}
                            {item.status !== 'Under Review' && (
                              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                            )}
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>

            {/* Right: Action Evidence Detail Panel / Inspector (5 Cols) */}
            <aside className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-space-md shadow-sm lg:sticky lg:top-24 flex flex-col gap-space-md">
              <div className="flex items-center justify-between pb-1">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[22px]">fact_check</span>
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-primary font-bold">Evidence Verification</h3>
                    <p className="font-label-sm text-label-sm text-on-surface-variant">
                      {selectedAction.inspectorSummary.recordId}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-bold ${
                    selectedAction.status === 'Verified'
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'bg-tertiary-fixed text-tertiary'
                  }`}
                >
                  {selectedAction.status === 'Verified' ? 'Verified' : 'Active Review'}
                </span>
              </div>

              <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col gap-space-xs">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                  Verification Framework
                </span>
                <div className="grid grid-cols-2 gap-space-xs">
                  <div className="p-2 rounded bg-surface-container-lowest flex flex-col gap-0.5">
                    <div className="flex items-center gap-1 text-secondary font-label-sm text-label-sm font-bold">
                      <span className="material-symbols-outlined text-[14px]">task_alt</span>
                      1. Action Verified
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface leading-tight">
                      Confirmed field work done (gravel, water, netting).
                    </span>
                  </div>
                  <div className="p-2 rounded bg-surface-container-lowest flex flex-col gap-0.5">
                    <div className="flex items-center gap-1 text-primary font-label-sm text-label-sm font-bold">
                      <span className="material-symbols-outlined text-[14px]">query_stats</span>
                      2. Impact Measured
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface leading-tight">
                      Baseline vs 7-day post sensor readings.
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-space-xs">
                <span className="font-label-md text-label-md text-primary font-semibold">
                  {selectedAction.inspectorSummary.title}
                </span>
                <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm">
                  <span className="material-symbols-outlined text-[16px] text-secondary">location_on</span>
                  <div className="flex flex-col">
                    <span className="text-primary font-medium">{selectedAction.inspectorSummary.corridor}</span>
                    <span className="text-[11px] text-on-surface-variant italic">
                      Location generalized for community privacy.
                    </span>
                  </div>
                </div>
                <div className="relative w-full rounded-xl overflow-hidden bg-surface-container-high h-48 mt-1">
                  <SafeImage
                    src={selectedAction.inspectorSummary.photoUrl}
                    alt={selectedAction.inspectorSummary.photoCaption}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 right-2 bg-inverse-surface/85 backdrop-blur text-inverse-on-surface p-2 rounded-lg text-label-sm font-label-sm flex items-center justify-between">
                    <span>{selectedAction.inspectorSummary.photoCaption}</span>
                    <span className="font-mono text-[11px]">{selectedAction.inspectorSummary.photoStamp}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-space-xs">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                  Sign-off Consensus Ledger ({signedCount}/{totalVerifiers} Signed)
                </span>
                <div className="space-y-2">
                  {selectedAction.inspectorSummary.verifiers.map((v, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-between p-2 rounded-lg ${
                        v.status === 'signed' ? 'bg-surface-container-low' : 'bg-surface-container-high/60'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`material-symbols-outlined text-[20px] ${
                            v.status === 'signed' ? 'text-secondary' : 'text-tertiary-container'
                          }`}
                        >
                          {v.status === 'signed' ? 'check_circle' : 'hourglass_top'}
                        </span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md text-primary font-semibold">{v.name}</span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">{v.role}</span>
                        </div>
                      </div>
                      <span
                        className={`font-label-sm text-label-sm font-semibold ${
                          v.status === 'signed' ? 'text-secondary' : 'text-tertiary-container'
                        }`}
                      >
                        {v.status === 'signed' ? v.date || 'Signed' : 'Awaiting Visit'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col gap-1">
                <div className="flex justify-between items-center font-label-sm text-label-sm text-primary font-semibold">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-secondary">analytics</span>
                    Air Quality Correlation Telemetry
                  </span>
                  <span className="text-secondary font-bold">Active Tracking</span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {selectedAction.inspectorSummary.telemetryNote}
                </p>
              </div>

              <div className="flex items-center gap-space-xs pt-1">
                <button
                  type="button"
                  disabled={allSigned}
                  onClick={() => onWitnessSignOff(selectedAction.id)}
                  className={`flex-1 py-2.5 rounded-full font-label-md text-label-md font-semibold text-center transition-all shadow-sm flex items-center justify-center gap-1.5 ${
                    allSigned
                      ? 'bg-secondary text-on-secondary cursor-default'
                      : 'bg-primary hover:bg-primary-container text-on-primary'
                  }`}
                >
                  {allSigned && <span className="material-symbols-outlined text-[18px]">verified</span>}
                  {allSigned ? 'Signed as Resident Witness' : 'Confirm Resident Witness'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadInspectorPdf(selectedAction)}
                  title="Download Audit PDF"
                  className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">download</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenActionDetails(selectedAction.id)}
                className="w-full py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-1 transition-colors"
              >
                <span>Open Full Protocol Audit &amp; Evidence Ledger</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </aside>
          </div>
        </div>
      </div>

      {/* Propose Road Dust Action Modal */}
      {showProposeModal && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn">
          <div className="bg-surface-container-lowest rounded-xl max-w-xl w-full p-space-lg shadow-xl flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container">
                  <span className="material-symbols-outlined text-[18px]">add_circle</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-primary font-bold">Propose Road Dust Action</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowProposeModal(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Submit a concrete local intervention for Sector E-5 to 10 Number Market. Actions must name a responsible
              volunteer or society contact and detail a clear physical suppression method.
            </p>
            <form onSubmit={handleProposeSubmit} className="flex flex-col gap-space-sm">
              <div className="flex flex-col gap-1">
                <label className="font-label-sm text-label-sm text-primary font-semibold">
                  Action Title &amp; Exact Location
                </label>
                <input
                  type="text"
                  required
                  value={propTitle}
                  onChange={(e) => setPropTitle(e.target.value)}
                  placeholder="e.g., Water Sprinkling near Kali Bari Corner / Gravel on unpaved verge"
                  className="w-full h-11 px-3 rounded-lg bg-surface-container-low font-body-sm text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm text-label-sm text-primary font-semibold">Primary Category</label>
                  <select
                    value={propSector}
                    onChange={(e) => setPropSector(e.target.value as ActionSector)}
                    className="w-full h-11 px-3 rounded-lg bg-surface-container-low font-body-sm text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40"
                  >
                    {SECTORS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm text-label-sm text-primary font-semibold">
                    Responsible Lead Person
                  </label>
                  <input
                    type="text"
                    required
                    value={propLead}
                    onChange={(e) => setPropLead(e.target.value)}
                    placeholder="Your Name / RWA Lead"
                    className="w-full h-11 px-3 rounded-lg bg-surface-container-low font-body-sm text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-sm text-label-sm text-primary font-semibold">
                  Intervention Specifics &amp; Water/Material Source
                </label>
                <textarea
                  rows={3}
                  required
                  value={propSpecifics}
                  onChange={(e) => setPropSpecifics(e.target.value)}
                  placeholder="Specify execution cadence (e.g. daily at 8am), source of non-potable water, gravel vendor, or participating building units..."
                  className="w-full p-3 rounded-lg bg-surface-container-low font-body-sm text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40 resize-none"
                />
              </div>
              <div className="flex items-center gap-space-xs pt-space-xs">
                <button
                  type="submit"
                  className="flex-1 bg-primary hover:bg-primary-container text-on-primary py-2.5 rounded-full font-label-md text-label-md font-semibold transition-all shadow-sm"
                >
                  Submit for 12-Resident Consensus
                </button>
                <button
                  type="button"
                  onClick={() => setShowProposeModal(false)}
                  className="px-space-md py-2.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ActionDetailsEvidence } from './components/views/ActionDetailsEvidence';
import { AirViewDashboard } from './components/views/AirViewDashboard';
import { BreathePlanAI } from './components/views/BreathePlanAI';
import { CommunityActionBoard } from './components/views/CommunityActionBoard';
import { FamilyPreferences } from './components/views/FamilyPreferences';
import { GreenRecognition } from './components/views/GreenRecognition';
import { ImpactProofAnalytics } from './components/views/ImpactProofAnalytics';
import { ProfileSettings } from './components/views/ProfileSettings';
import { ReportIssue } from './components/views/ReportIssue';
import {
  IMAGES,
  INITIAL_COMMUNITY_ACTIONS,
  INITIAL_FAMILY_MEMBERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OBSERVATIONS,
  INITIAL_TIME_BLOCKS,
} from './data/mockBhopalData';
import {
  ActionSector,
  CommunityActionItem,
  DailyTimeBlock,
  FamilyMember,
  FieldObservation,
  Language,
  NotificationItem,
  ViewId,
} from './types/breathewise';

export const DEFAULT_VIEW: ViewId = 'airview';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewId>(DEFAULT_VIEW);
  const [language, setLanguage] = useState<Language>('en');
  const [actions, setActions] = useState<CommunityActionItem[]>(INITIAL_COMMUNITY_ACTIONS);
  const [selectedActionId, setSelectedActionId] = useState<string>('ACT-049');
  const [observations, setObservations] = useState<FieldObservation[]>(INITIAL_OBSERVATIONS);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(INITIAL_FAMILY_MEMBERS);
  const [timeBlocks, setTimeBlocks] = useState<DailyTimeBlock[]>(INITIAL_TIME_BLOCKS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Always start and refresh on the default AirView Dashboard screen
  useEffect(() => {
    setCurrentView(DEFAULT_VIEW);
    try {
      if (window.location.pathname !== '/' || window.location.hash) {
        window.history.replaceState(null, '', `/${window.location.search}`);
      }
    } catch {
      // Ignore history restrictions in sandboxed iframes
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleNavigate = (view: ViewId) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('All Ward 48 notifications marked as read.');
  };

  const handleQuickDustSubmit = (payload: { location: string; sourceType: string; description: string }) => {
    const nextNum = 53 + actions.length;
    const newId = `ACT-0${nextNum}`;
    const sector: ActionSector =
      payload.sourceType === 'construction'
        ? 'Construction Netting Compliance'
        : payload.sourceType === 'waste_burning'
          ? 'Waste Burning Vigilance'
          : 'Road Dust Suppression';

    const newItem: CommunityActionItem = {
      id: newId,
      taskCode: `Task #${newId} Proposal`,
      key: newId.toLowerCase(),
      title: `${payload.location} — Quick Hazard Dispatch`,
      status: 'Pending Approval',
      statusBadge: 'Needs Consensus',
      categoryLabel: sector,
      sector,
      icon: 'air',
      lead: 'Priya Sharma (Society Lead)',
      cadenceOrExecution: 'Logged just now',
      participantsOrMaterial: payload.description || 'Water misting / BMC ward team triage',
      evidenceSummary: 'Consensus quorum: 12 residents',
      voteCount: 1,
      voteTarget: 12,
      hasVoted: true,
      inspectorSummary: {
        recordId: `Task #${newId} Proposal`,
        title: payload.location,
        corridor: `${payload.location} (250m² Generalized Corridor)`,
        photoUrl: IMAGES.reportIssuePhoto,
        photoCaption: 'Quick Ward 46/48 Hotspot Alert',
        photoStamp: `MP-BPL-2024-${nextNum}`,
        verifiers: [
          { name: 'Priya Sharma', role: 'Citizen Reporter', status: 'signed', date: 'Logged Today' },
          { name: 'Society Quorum', role: 'Resident Consensus Needed', status: 'pending' },
        ],
        telemetryNote: payload.description || 'Triggered via AirView Ward Pulse quick report.',
        prePm10: 210,
      },
    };

    setActions((prev) => [newItem, ...prev]);
    setSelectedActionId(newId);
    showToast(`Dust hotspot logged as ${newId} on Community Action Board!`);
  };

  const handleFullReportSubmit = (report: {
    title: string;
    category: string;
    sector: ActionSector;
    landmark: string;
    notes: string;
    transcript: string;
    photoUrl: string;
    privacyGeneralized: boolean;
  }) => {
    const nextNum = 53 + actions.length;
    const newId = `ACT-0${nextNum}`;
    const newItem: CommunityActionItem = {
      id: newId,
      taskCode: `Task #${newId} Proposal`,
      key: newId.toLowerCase(),
      title: report.title,
      status: 'Pending Approval',
      statusBadge: 'Needs Consensus',
      categoryLabel: report.category,
      sector: report.sector,
      icon: 'campaign',
      lead: 'Priya Sharma (Society Lead)',
      cadenceOrExecution: 'Submitted via Report Issue',
      participantsOrMaterial: report.notes || 'Water Sprinkling / Ward 48 Remediation',
      evidenceSummary: 'Consensus quorum: 12 residents',
      voteCount: 1,
      voteTarget: 12,
      hasVoted: true,
      inspectorSummary: {
        recordId: `Task #${newId} Proposal`,
        title: report.title,
        corridor: report.privacyGeneralized
          ? `${report.landmark} (Privacy Generalized 250m²)`
          : report.landmark,
        photoUrl: report.photoUrl || IMAGES.reportIssuePhoto,
        photoCaption: `Citizen Evidence ${newId}`,
        photoStamp: `MP-BPL-2024-${nextNum}`,
        verifiers: [
          { name: 'Priya Sharma', role: 'Resident Reporter', status: 'signed', date: 'Logged Today' },
          { name: 'Ward 48 Taskforce', role: '11 Votes Remaining', status: 'pending' },
        ],
        telemetryNote: `Voice Memo: "${report.transcript}"`,
        prePm10: 232,
      },
    };

    setActions((prev) => [newItem, ...prev]);
    setSelectedActionId(newId);
    showToast(`Issue #${newId} published to Community Action Board!`);
    handleNavigate('community');
  };

  const handleProposeAction = (payload: {
    title: string;
    sector: ActionSector;
    lead: string;
    specifics: string;
  }) => {
    const nextNum = 53 + actions.length;
    const newId = `ACT-0${nextNum}`;
    const newItem: CommunityActionItem = {
      id: newId,
      taskCode: `Task #${newId} Proposal`,
      key: newId.toLowerCase(),
      title: payload.title,
      status: 'Pending Approval',
      statusBadge: 'Needs Consensus',
      categoryLabel: payload.sector,
      sector: payload.sector,
      icon: 'add_task',
      lead: payload.lead,
      cadenceOrExecution: 'Awaiting Society Quorum',
      participantsOrMaterial: payload.specifics,
      evidenceSummary: 'Consensus quorum: 12 residents',
      voteCount: 1,
      voteTarget: 12,
      hasVoted: true,
      inspectorSummary: {
        recordId: `Task #${newId} Proposal`,
        title: payload.title,
        corridor: 'Sector E-5 to 10 No. Market Corridor, Bhopal',
        photoUrl: IMAGES.sprinklingThumb1,
        photoCaption: 'Proposed Task Baseline',
        photoStamp: `MP-BPL-2024-${nextNum}`,
        verifiers: [
          { name: payload.lead, role: 'Proposer', status: 'signed', date: 'Proposed Today' },
          { name: 'Society General Body', role: '11 More Votes Needed', status: 'pending' },
        ],
        telemetryNote: payload.specifics,
        prePm10: 196,
      },
    };
    setActions((prev) => [newItem, ...prev]);
    setSelectedActionId(newId);
    showToast(`Action proposal ${newId} submitted for 12-resident consensus.`);
  };

  const handleVoteProposal = (id: string) => {
    setActions((prev) =>
      prev.map((a) => {
        if (a.id !== id || a.hasVoted) return a;
        const nextVotes = (a.voteCount || 0) + 1;
        const target = a.voteTarget || 12;
        const reached = nextVotes >= target;
        return {
          ...a,
          voteCount: nextVotes,
          hasVoted: true,
          status: reached ? 'In Progress' : a.status,
          statusBadge: reached ? 'Approved • Day 1' : a.statusBadge,
        };
      })
    );
    showToast(`Consensus vote recorded for ${id}.`);
  };

  const handleWitnessSignOff = (id: string) => {
    setActions((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const updatedVerifiers = a.inspectorSummary.verifiers.map((v) =>
          v.status === 'pending' ? { ...v, status: 'signed' as const, date: 'Witnessed Today' } : v
        );
        return {
          ...a,
          status: 'Verified',
          statusBadge: 'Verified Completed • MPPCB Logged',
          evidenceSummary: 'Verified by all assigned witnesses',
          inspectorSummary: {
            ...a.inspectorSummary,
            verifiers: updatedVerifiers,
          },
        };
      })
    );
    showToast(`Signed as Resident Witness for ${id}. Audit ledger updated!`);
  };

  const handleOpenActionDetails = (id: string) => {
    setSelectedActionId(id);
    handleNavigate('action-details');
  };

  const handleAddObservation = (text: string) => {
    const newObs: FieldObservation = {
      id: `obs-${Date.now()}`,
      author: 'Priya Sharma',
      role: 'Society Lead • E-7',
      text,
      timestamp: 'Just now',
    };
    setObservations((prev) => [newObs, ...prev]);
  };

  const handleUpdateMember = (updated: FamilyMember) => {
    setFamilyMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  };

  const handleAddMember = (member: FamilyMember) => {
    setFamilyMembers((prev) => [...prev, member]);
  };

  const handleToggleTimeBlock = (id: string) => {
    setTimeBlocks((prev) => prev.map((tb) => (tb.id === id ? { ...tb, enabled: !tb.enabled } : tb)));
  };

  const handleResetFamilyDefaults = () => {
    setFamilyMembers(INITIAL_FAMILY_MEMBERS);
    setTimeBlocks(INITIAL_TIME_BLOCKS);
  };

  const selectedAction = actions.find((a) => a.id === selectedActionId) || actions[0];

  const renderActiveView = () => {
    switch (currentView) {
      case 'breatheplan':
        return (
          <BreathePlanAI
            language={language}
            familyMembers={familyMembers}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        );
      case 'report':
        return (
          <ReportIssue
            language={language}
            onNavigate={handleNavigate}
            onShowToast={showToast}
            onSubmitReport={handleFullReportSubmit}
          />
        );
      case 'community':
        return (
          <CommunityActionBoard
            actions={actions}
            selectedActionId={selectedActionId}
            onSelectAction={setSelectedActionId}
            onOpenActionDetails={handleOpenActionDetails}
            onVoteProposal={handleVoteProposal}
            onWitnessSignOff={handleWitnessSignOff}
            onProposeAction={handleProposeAction}
            onShowToast={showToast}
          />
        );
      case 'action-details':
        return (
          <ActionDetailsEvidence
            selectedAction={selectedAction}
            observations={observations}
            onAddObservation={handleAddObservation}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        );
      case 'impactproof':
        return <ImpactProofAnalytics onShowToast={showToast} />;
      case 'recognition':
        return <GreenRecognition onNavigate={handleNavigate} onShowToast={showToast} />;
      case 'family-profile':
        return (
          <FamilyPreferences
            familyMembers={familyMembers}
            onUpdateMember={handleUpdateMember}
            onAddMember={handleAddMember}
            timeBlocks={timeBlocks}
            onToggleTimeBlock={handleToggleTimeBlock}
            onResetDefaults={handleResetFamilyDefaults}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        );
      case 'settings':
        return (
          <ProfileSettings
            language={language}
            onLanguageChange={setLanguage}
            familyCount={familyMembers.length}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        );
      case 'airview':
      default:
        return (
          <AirViewDashboard
            language={language}
            onNavigate={handleNavigate}
            onShowToast={showToast}
            onQuickDustSubmit={handleQuickDustSubmit}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body-md">
      <Header
        currentView={currentView}
        onNavigate={handleNavigate}
        language={language}
        onLanguageChange={setLanguage}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
      />

      <main className="w-full pt-20 flex-1 bg-surface">{renderActiveView()}</main>

      <Footer onNavigate={handleNavigate} />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-primary text-on-primary px-space-md py-3 rounded-xl shadow-xl flex items-center gap-3 max-w-sm animate-fadeIn"
        >
          <span className="material-symbols-outlined text-secondary-container text-[20px] shrink-0">task_alt</span>
          <span className="font-label-md text-label-md font-semibold">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-on-primary/70 hover:text-on-primary ml-1"
            aria-label="Dismiss notification"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}
    </div>
  );
}

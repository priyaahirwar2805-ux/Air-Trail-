export type ViewId =
  | 'airview'
  | 'breatheplan'
  | 'report'
  | 'community'
  | 'action-details'
  | 'impactproof'
  | 'recognition'
  | 'family-profile'
  | 'settings';

export type Language = 'en' | 'hi';

export type ActionStatus =
  | 'In Progress'
  | 'Under Review'
  | 'Verified'
  | 'Pending Approval';

export type ActionSector =
  | 'Road Dust Suppression'
  | 'Green Barrier Planting'
  | 'Construction Netting Compliance'
  | 'Waste Burning Vigilance';

export interface VerifierSignoff {
  name: string;
  role: string;
  status: 'signed' | 'pending';
  date?: string;
}

export interface CommunityActionItem {
  id: string;
  taskCode: string;
  key: string;
  title: string;
  status: ActionStatus;
  statusBadge: string;
  categoryLabel: string;
  sector: ActionSector;
  icon: string;
  lead: string;
  cadenceOrExecution: string;
  participantsOrMaterial: string;
  evidenceSummary: string;
  progressPercent?: number;
  progressLabel?: string;
  description?: string;
  sensorDelta?: string;
  closedDate?: string;
  photos?: { url: string; label?: string }[];
  beforeAfter?: {
    beforeUrl: string;
    beforeLabel: string;
    afterUrl: string;
    afterLabel: string;
  };
  voteCount?: number;
  voteTarget?: number;
  hasVoted?: boolean;
  inspectorSummary: {
    recordId: string;
    title: string;
    corridor: string;
    photoUrl: string;
    photoCaption: string;
    photoStamp: string;
    verifiers: VerifierSignoff[];
    telemetryNote: string;
    prePm10: number;
  };
}

export interface FamilyMember {
  id: string;
  name: string;
  age: number;
  roleLabel: string;
  condition: string;
  avatarUrl: string;
  riskIndicator: 'high' | 'moderate' | 'low';
  triggers: string[];
  commuteOrHabitTitle: string;
  commuteOrHabitIcon: string;
  commuteOrHabitMeta: string;
  commuteOrHabitSub: string;
  protocolTitle: string;
  protocolIcon: string;
  protocolDesc: string;
  badgeText: string;
}

export interface DailyTimeBlock {
  id: string;
  timeRange: string;
  title: string;
  icon: string;
  iconBgClass: string;
  alertTitle: string;
  alertDotColor: string;
  alertSub: string;
  pills: { text: string; icon?: string; style: 'primary' | 'secondary' | 'neutral' }[];
  enabled: boolean;
  isHighlight?: boolean;
}

export interface FieldObservation {
  id: string;
  author: string;
  role: string;
  text: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  type: 'advisory' | 'action' | 'sensor';
  unread: boolean;
}

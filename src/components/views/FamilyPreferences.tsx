import React, { useState } from 'react';
import { IMAGES } from '../../data/mockBhopalData';
import { DailyTimeBlock, FamilyMember, ViewId } from '../../types/breathewise';
import { downloadTextFile } from '../../utils/exportUtils';
import { SafeImage } from '../SafeImage';

interface FamilyPreferencesProps {
  familyMembers: FamilyMember[];
  onUpdateMember: (member: FamilyMember) => void;
  onAddMember: (member: FamilyMember) => void;
  timeBlocks: DailyTimeBlock[];
  onToggleTimeBlock: (id: string) => void;
  onResetDefaults: () => void;
  onNavigate: (view: ViewId) => void;
  onShowToast: (msg: string) => void;
}

export const FamilyPreferences: React.FC<FamilyPreferencesProps> = ({
  familyMembers,
  onUpdateMember,
  onAddMember,
  timeBlocks,
  onToggleTimeBlock,
  onResetDefaults,
  onNavigate,
  onShowToast,
}) => {
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  // Add member draft
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState(34);
  const [newCondition, setNewCondition] = useState('Allergic Rhinitis');
  const [newTriggersText, setNewTriggersText] = useState('Road Dust (PM10), Evening Smog');

  // Indoor source controls
  const [chimneyLead, setChimneyLead] = useState('3 minutes before frying (Recommended for Mustard Oil)');
  const [glassPartition, setGlassPartition] = useState(true);
  const [purifierBoost, setPurifierBoost] = useState(true);

  const [dhoopProtocol, setDhoopProtocol] = useState('Organic Cow-Dung Dhoop / Essential Oil Diffuser (Zero Benzene)');
  const [mandirExhaust, setMandirExhaust] = useState(true);
  const [havanAlert, setHavanAlert] = useState(true);

  const [cleaningProtocol, setCleaningProtocol] = useState('Strictly Wet Microfiber Mopping (Zero Dry Brooming)');
  const [neemMop, setNeemMop] = useState(true);
  const [balconyWashAlert, setBalconyWashAlert] = useState(true);

  // Transit preferences
  const [twoWheelerAlert, setTwoWheelerAlert] = useState(false);
  const [metroPriority, setMetroPriority] = useState(true);
  const [carpoolRecirc, setCarpoolRecirc] = useState(true);

  // Alert strictness & channels
  const [alertLevel, setAlertLevel] = useState<'conservative' | 'naqi' | 'emergency'>('conservative');
  const [waBriefing, setWaBriefing] = useState(true);
  const [smsUrgent, setSmsUrgent] = useState(true);
  const [audioChime, setAudioChime] = useState(true);

  // Privacy checkboxes
  const [anonAddress, setAnonAddress] = useState(true);
  const [academicDelta, setAcademicDelta] = useState(true);
  const [rwaSprinklingOptIn, setRwaSprinklingOptIn] = useState(true);

  const handleSaveAndSync = () => {
    onShowToast('Configuration synced to BreathePlan AI engine for Sharma Household.');
  };

  const handleExportJson = () => {
    const config = {
      household: 'Sharma Household',
      location: 'Sector E-7, Arera Colony, Bhopal',
      members: familyMembers.map((m) => ({
        name: m.name,
        age: m.age,
        condition: m.condition,
        triggers: m.triggers,
      })),
      indoorControls: { chimneyLead, dhoopProtocol, cleaningProtocol },
      alertStrictness: alertLevel,
      privacy: { anonAddress, academicDelta, rwaSprinklingOptIn },
    };
    downloadTextFile(
      'breathewise-family-profile-sharma.json',
      JSON.stringify(config, null, 2),
      'application/json;charset=utf-8'
    );
    onShowToast('Exported family health configuration JSON.');
  };

  const handleSaveEditedMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    onUpdateMember(editingMember);
    setEditingMember(null);
    onShowToast(`Updated profile for ${editingMember.name}.`);
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created: FamilyMember = {
      id: `member-${Date.now()}`,
      name: newName.trim(),
      age: Number(newAge) || 30,
      roleLabel: `Member • ${newCondition}`,
      condition: newCondition,
      avatarUrl: IMAGES.priyaLargePortrait,
      riskIndicator: newCondition.toLowerCase().includes('asthma') ? 'high' : 'moderate',
      triggers: newTriggersText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      commuteOrHabitTitle: 'Local Commute / Home',
      commuteOrHabitIcon: 'directions_walk',
      commuteOrHabitMeta: 'Arera Colony E-7',
      commuteOrHabitSub: 'Calibrated to Bhopal diurnal mixing cycle',
      protocolTitle: 'Clean-Air Window Advisory',
      protocolIcon: 'verified_user',
      protocolDesc: 'Receives alerts when Link Rd PM2.5 exceeds personalized threshold.',
      badgeText: 'Custom Profile Active',
    };
    onAddMember(created);
    setNewName('');
    setShowAddModal(false);
    onShowToast(`Added ${created.name} to Sharma Household.`);
  };

  return (
    <div className="flex flex-col w-full">
      <div className="relative w-full overflow-hidden">
        <div className="absolute -top-36 left-1/4 w-96 h-96 bg-secondary-container/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-20 right-10 w-80 h-80 bg-surface-container-high/60 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-[1360px] mx-auto px-gutter py-space-lg flex flex-col gap-space-xl relative z-10">
          {/* Header Action Toolbar */}
          <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
            <div className="flex flex-col gap-space-xs max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/40 text-on-secondary-container font-label-md text-label-md font-semibold tracking-wider uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                  Household Health Configuration • परिवार स्वास्थ्य प्रोफ़ाइल
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                  <span className="material-symbols-outlined text-[14px] text-secondary">verified</span>
                  Sync Status: Calibrated (Updated Today, 08:12 AM)
                </span>
              </div>
              <h1 className="font-headline-xl text-headline-xl text-primary font-bold tracking-tight mt-1">
                Family Health Profile &amp; Daily Preferences
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                Fine-tune your household’s respiratory vulnerability, daily chronobiological routines, home exposure
                factors, and notification sensitivity to calibrate daily BreathePlan AI recommendations.
              </p>
            </div>

            <div className="flex items-center gap-space-sm shrink-0 self-start lg:self-end">
              <button
                type="button"
                onClick={() => setShowDiscardConfirm(true)}
                className="px-space-md py-2.5 rounded-full font-label-lg text-label-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-all flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">restart_alt</span>
                Discard Changes
              </button>
              <button
                type="button"
                onClick={handleSaveAndSync}
                className="px-space-lg py-2.5 rounded-full bg-primary-container hover:bg-primary text-on-primary font-label-lg text-label-lg font-semibold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                Save &amp; Sync BreathePlan AI
              </button>
            </div>
          </section>

          {/* Household Core Snapshot Bento Card */}
          <section className="w-full bg-surface-container-lowest rounded-xl shadow-sm p-space-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-lg items-center">
              <div className="flex items-center gap-space-md">
                <div className="w-16 h-16 rounded-xl bg-surface-container-low flex items-center justify-center text-primary-container shrink-0 shadow-inner">
                  <span className="material-symbols-outlined text-[32px] text-secondary">cottage</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-headline-sm text-headline-sm text-primary font-bold truncate">
                      Sharma Household
                    </span>
                    <span className="material-symbols-outlined text-[18px] text-secondary">verified_user</span>
                  </div>
                  <span className="font-label-md text-label-md text-on-surface-variant">
                    Sector E-7, Arera Colony, Bhopal
                  </span>
                  <span className="font-label-sm text-label-sm text-outline">
                    3rd Floor • East-Facing Balcony • 1,850 sq ft
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1 p-space-sm rounded-lg bg-surface-container-low">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                  Active AI Guard Mode
                </span>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                  <span className="font-label-lg text-label-lg text-primary font-bold">
                    High Dust &amp; Inversion Shield
                  </span>
                </div>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Tuned for {familyMembers.length} active members
                </span>
              </div>

              <div className="flex flex-col gap-1 p-space-sm rounded-lg bg-surface-container-low">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                  Indoor Mitigation Kit
                </span>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-secondary">air_purifier_gen</span>
                  <span className="font-label-lg text-label-lg text-primary font-bold">2 HEPA Smart Purifiers</span>
                </div>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Living Room &amp; Aarav&apos;s Room • Filter Life 78%
                </span>
              </div>

              <div className="flex flex-col gap-1 p-space-sm rounded-lg bg-surface-container-high/40">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                  Ground Reference Sensor
                </span>
                <div className="flex items-center justify-between">
                  <span className="font-label-lg text-label-lg text-primary font-bold truncate">
                    MPPCB Paryavaran Parisar
                  </span>
                  <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-semibold">
                    1.4 km
                  </span>
                </div>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Continuous Beta Attenuation (BAM-1020)
                </span>
              </div>
            </div>
          </section>

          {/* Section 01: Member Vulnerability Roster Grid */}
          <section className="flex flex-col gap-space-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs">
              <div>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                  Section 01 // Household Roster
                </span>
                <h2 className="font-headline-lg text-headline-lg text-primary font-bold">
                  Family Members &amp; Respiratory Triggers
                </h2>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md">
                Individual sensitivities determine threshold tripwires for outdoor play, balcony visits, medication
                alerts, and school transit routes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md">
              {familyMembers.map((member, index) => (
                <div
                  key={member.id}
                  className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative"
                >
                  <div className="flex flex-col gap-space-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-container shrink-0">
                          <SafeImage
                            src={member.avatarUrl}
                            alt={member.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex flex-col pl-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-headline-sm text-headline-sm text-primary font-bold">
                              {member.name}
                            </span>
                            <span className="font-label-sm text-label-sm px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-medium">
                              Age {member.age}
                            </span>
                          </div>
                          <span className="font-label-sm text-label-sm text-secondary font-bold">
                            {member.roleLabel}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          member.riskIndicator === 'high'
                            ? 'bg-error animate-ping'
                            : member.riskIndicator === 'moderate'
                              ? 'bg-tertiary-fixed-dim'
                              : 'bg-secondary'
                        }`}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 pt-1">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-semibold">
                        Active Triggers
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {member.triggers.map((trig, i) => (
                          <span
                            key={trig}
                            className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm ${
                              i === 0 && member.riskIndicator !== 'low'
                                ? 'bg-error-container/60 text-on-error-container font-medium'
                                : 'bg-surface-container-high text-on-surface'
                            }`}
                          >
                            {trig}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 bg-surface-container-low p-2 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-secondary">
                            {member.commuteOrHabitIcon}
                          </span>{' '}
                          {member.commuteOrHabitTitle}
                        </span>
                        <span className="font-label-sm text-label-sm text-primary font-semibold">
                          {member.commuteOrHabitMeta}
                        </span>
                      </div>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        {member.commuteOrHabitSub}
                      </span>
                    </div>

                    {index === 3 ? (
                      <button
                        type="button"
                        onClick={() => setShowAddModal(true)}
                        className="w-full py-2.5 rounded-lg bg-surface-container-high/50 hover:bg-secondary-container/50 text-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-2 transition-all"
                      >
                        <span className="material-symbols-outlined text-[18px] text-secondary">person_add</span>
                        + Add Another Household Member
                      </button>
                    ) : (
                      <div className="p-2.5 rounded-lg bg-surface-container-high/60 flex flex-col gap-1">
                        <div className="flex items-center gap-1 text-primary">
                          <span className="material-symbols-outlined text-[16px] text-secondary">
                            {member.protocolIcon}
                          </span>
                          <span className="font-label-sm text-label-sm font-bold">{member.protocolTitle}</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant leading-tight">
                          {member.protocolDesc}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-space-sm pt-space-xs flex items-center justify-between">
                    <span
                      className={`font-label-sm text-label-sm px-2 py-0.5 rounded-full font-semibold ${
                        member.badgeText === 'Moderate Risk'
                          ? 'bg-surface-container-high text-on-surface-variant'
                          : 'bg-secondary-container text-on-secondary-container'
                      }`}
                    >
                      {member.badgeText}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingMember({ ...member })}
                      className="text-secondary hover:text-primary font-label-md text-label-md font-semibold flex items-center gap-0.5"
                    >
                      Edit <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 02: Family Daily Time-Blocks & Clean Air Windows */}
          <section className="w-full bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-lg">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-sm">
              <div>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                  Section 02 // Chronobiology &amp; Dispersion Dynamics
                </span>
                <h2 className="font-headline-lg text-headline-lg text-primary font-bold">
                  Family Daily Time-Blocks &amp; Clean Air Windows
                </h2>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-[16px] text-secondary">schedule</span>
                Synchronized with Bhopal Atmospheric Inversion Cycle
              </div>
            </div>

            <div className="flex flex-col gap-space-sm">
              {timeBlocks.map((tb) => (
                <div
                  key={tb.id}
                  className={`p-space-md rounded-xl transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-space-md ${
                    tb.isHighlight
                      ? 'bg-secondary-container/20 hover:bg-secondary-container/30'
                      : 'bg-surface-container-low hover:bg-surface-container'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-space-md min-w-[260px]">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${tb.iconBgClass}`}>
                      <span className="material-symbols-outlined text-[24px]">{tb.icon}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-lg text-label-lg text-primary font-bold">{tb.timeRange}</span>
                      <span
                        className={`font-label-sm text-label-sm ${
                          tb.isHighlight ? 'text-secondary font-bold' : 'text-on-surface-variant'
                        }`}
                      >
                        {tb.title}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container-lowest shadow-xs text-on-surface">
                    <span className={`w-2 h-2 rounded-full ${tb.alertDotColor}`} />
                    <span
                      className={`font-label-sm text-label-sm font-semibold ${
                        tb.isHighlight ? 'text-secondary' : ''
                      }`}
                    >
                      {tb.alertTitle}
                    </span>
                    <span className="text-outline-variant">•</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{tb.alertSub}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {tb.pills.map((p, idx) => (
                      <span
                        key={idx}
                        className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm font-semibold flex items-center gap-1 ${
                          p.style === 'primary'
                            ? 'bg-primary-container text-on-primary'
                            : p.style === 'secondary'
                              ? 'bg-secondary-container text-on-secondary-container'
                              : 'bg-surface-container-high text-primary'
                        }`}
                      >
                        {p.icon && <span className="material-symbols-outlined text-[14px]">{p.icon}</span>}
                        {p.text}
                      </span>
                    ))}
                    <label className="relative inline-flex items-center cursor-pointer ml-2">
                      <input
                        type="checkbox"
                        checked={tb.enabled}
                        onChange={() => onToggleTimeBlock(tb.id)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-secondary" />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 03: Home Mitigation & Indoor Source Controls */}
          <section className="flex flex-col gap-space-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs">
              <div>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                  Section 03 // Indoor Diagnostics
                </span>
                <h2 className="font-headline-lg text-headline-lg text-primary font-bold">
                  Home Mitigation &amp; Indoor Source Controls
                </h2>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md">
                Cooking oils, puja rituals, and sweeping methods can account for over 60% of indoor particulate
                exposure in Indian apartments.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-md">
              {/* Card 1 */}
              <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
                <div className="flex items-center gap-space-sm">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[22px]">skillet</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm text-primary font-bold">
                      Kitchen Venting &amp; Tadka
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Mustard oil &amp; frying exhaust logic
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-space-sm">
                  <div className="flex flex-col gap-1">
                    <label className="font-label-sm text-label-sm font-semibold text-primary">
                      Chimney Pre-Run Lead Time
                    </label>
                    <select
                      value={chimneyLead}
                      onChange={(e) => setChimneyLead(e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface font-body-sm text-body-sm px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary"
                    >
                      <option>3 minutes before frying (Recommended for Mustard Oil)</option>
                      <option>1 minute before cooking</option>
                      <option>Simultaneous with stove ignition</option>
                      <option>Manual operation</option>
                    </select>
                    <span className="font-label-sm text-label-sm text-outline">
                      Creates negative pressure curtain to isolate kitchen VOCs
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                    <div className="flex flex-col pr-2">
                      <span className="font-label-md text-label-md text-primary font-semibold">
                        Sliding Glass Partition
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Prompt to seal partition during meal prep
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={glassPartition}
                        onChange={() => setGlassPartition((v) => !v)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-secondary" />
                    </label>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                    <div className="flex flex-col pr-2">
                      <span className="font-label-md text-label-md text-primary font-semibold">
                        Air Purifier Boost Link
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Ramp living room purifier 15 mins post-cooking
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={purifierBoost}
                        onChange={() => setPurifierBoost((v) => !v)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-secondary" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
                <div className="flex items-center gap-space-sm">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[22px]">spa</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm text-primary font-bold">
                      Puja &amp; Spiritual Rituals
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Low-benzene ceremonial setup
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-space-sm">
                  <div className="flex flex-col gap-1">
                    <label className="font-label-sm text-label-sm font-semibold text-primary">
                      Incense / Dhoop Protocol
                    </label>
                    <select
                      value={dhoopProtocol}
                      onChange={(e) => setDhoopProtocol(e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface font-body-sm text-body-sm px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary"
                    >
                      <option>Organic Cow-Dung Dhoop / Essential Oil Diffuser (Zero Benzene)</option>
                      <option>Charcoal-Free Camphor (Brief Ventilation)</option>
                      <option>Standard Commercial Agarbatti (Exhaust Required)</option>
                      <option>Electric LED Aarti Lamp (Pure Clean Air)</option>
                    </select>
                    <span className="font-label-sm text-label-sm text-outline">
                      Protects Nirmala&apos;s bronchial hyper-reactivity
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                    <div className="flex flex-col pr-2">
                      <span className="font-label-md text-label-md text-primary font-semibold">
                        Mandir Window Exhaust
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Mandatory micro-exhaust fan trigger during puja
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={mandirExhaust}
                        onChange={() => setMandirExhaust((v) => !v)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-secondary" />
                    </label>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                    <div className="flex flex-col pr-2">
                      <span className="font-label-md text-label-md text-primary font-semibold">
                        Havan Smoke Diversion Alert
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Warn when society havan/bonfire is detected
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={havanAlert}
                        onChange={() => setHavanAlert((v) => !v)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-secondary" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
                <div className="flex items-center gap-space-sm">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[22px]">cleaning_services</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm text-primary font-bold">
                      Floor Dust Management
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Preventing fine silica resuspension
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-space-sm">
                  <div className="flex flex-col gap-1">
                    <label className="font-label-sm text-label-sm font-semibold text-primary">
                      Daily Cleaning Protocol
                    </label>
                    <select
                      value={cleaningProtocol}
                      onChange={(e) => setCleaningProtocol(e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface font-body-sm text-body-sm px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary"
                    >
                      <option>Strictly Wet Microfiber Mopping (Zero Dry Brooming)</option>
                      <option>HEPA Vacuum Cleaner + Damp Cloth</option>
                      <option>Standard Brooming (Purifiers temporarily shielded)</option>
                    </select>
                    <span className="font-label-sm text-label-sm text-outline">
                      Eliminates 92% of Aarav&apos;s morning coughing triggers
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                    <div className="flex flex-col pr-2">
                      <span className="font-label-md text-label-md text-primary font-semibold">
                        Neem / Bio-Enzyme Mopping Solution
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Avoid high-ammonia chemical scents
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={neemMop}
                        onChange={() => setNeemMop((v) => !v)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-secondary" />
                    </label>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                    <div className="flex flex-col pr-2">
                      <span className="font-label-md text-label-md text-primary font-semibold">
                        Balcony Wet Wash Alert
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Prompt washdown after high-dust dry winds
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={balconyWashAlert}
                        onChange={() => setBalconyWashAlert((v) => !v)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-secondary" />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 04: Commute & Transit Mode Preferences */}
          <section className="w-full bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs">
              <div>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                  Section 04 // Commute &amp; Exposure Calibration
                </span>
                <h2 className="font-headline-lg text-headline-lg text-primary font-bold">
                  Transit Modes: Arera Colony ↔ MP Nagar Corridor
                </h2>
              </div>
              <span className="font-label-sm text-label-sm px-3 py-1 rounded-full bg-secondary-container/40 text-on-secondary-container font-semibold">
                Estimated Inhalation Delta: Up to 74% Reduction
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md mt-2">
              <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between gap-space-md">
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between">
                    <span className="material-symbols-outlined text-[28px] text-on-surface-variant">two_wheeler</span>
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-semibold">
                      High Exposure
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-primary font-bold">Two-Wheeler / Scooter</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Direct exposure to brake-wear dust and vehicle exhaust at tailpipe level along Link Road #1.
                  </p>
                  <div className="mt-2 flex items-center justify-between p-2 rounded-lg bg-surface-container-lowest">
                    <span className="font-label-sm text-label-sm text-outline">Mean Trip Inhalation</span>
                    <span className="font-label-md text-label-md text-error font-bold">~110 µg PM2.5</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Enable Commute Alerts</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={twoWheelerAlert}
                      onChange={() => setTwoWheelerAlert((v) => !v)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-secondary" />
                  </label>
                </div>
              </div>

              <div className="p-space-md rounded-xl bg-secondary-container/20 flex flex-col justify-between gap-space-md shadow-sm">
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between">
                    <span className="material-symbols-outlined text-[28px] text-secondary">directions_subway</span>
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold uppercase tracking-wider">
                      AI Recommended
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-headline-sm text-headline-sm text-primary font-bold">
                      Metro &amp; AC Electric Bus
                    </h3>
                    <span className="material-symbols-outlined text-[16px] text-secondary">eco</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Route 204 AC &amp; Orange Line Metro cabin filtration isolates 85% of ambient fine particles.
                  </p>
                  <div className="mt-2 flex items-center justify-between p-2 rounded-lg bg-surface-container-lowest">
                    <span className="font-label-sm text-label-sm text-outline">Mean Trip Inhalation</span>
                    <span className="font-label-md text-label-md text-secondary font-bold">~28 µg (-74%)</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-label-sm text-label-sm text-primary font-semibold">
                    Prioritize Low-Emission Routes
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={metroPriority}
                      onChange={() => setMetroPriority((v) => !v)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-secondary" />
                  </label>
                </div>
              </div>

              <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between gap-space-md">
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between">
                    <span className="material-symbols-outlined text-[28px] text-on-surface-variant">directions_car</span>
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-semibold">
                      Filtered Cabin
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-primary font-bold">
                    Shared Carpool (HEPA Cabin)
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Car cabin air on internal recirculation with PM2.5 activated carbon cabin filter.
                  </p>
                  <div className="mt-2 flex items-center justify-between p-2 rounded-lg bg-surface-container-lowest">
                    <span className="font-label-sm text-label-sm text-outline">Mean Trip Inhalation</span>
                    <span className="font-label-md text-label-md text-primary font-bold">~42 µg (-61%)</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Pre-Trip Recirculation Reminders
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={carpoolRecirc}
                      onChange={() => setCarpoolRecirc((v) => !v)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-secondary" />
                  </label>
                </div>
              </div>
            </div>
          </section>

          {/* Section 05 & 06: Alert Thresholds & Civic Privacy */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-space-md">
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                  Section 05 // Alert Calibrator
                </span>
                <h2 className="font-headline-md text-headline-md text-primary font-bold">Alert Threshold Strictness</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Controls when BreathePlan AI pushes notifications to family phones and WhatsApp.
                </p>
              </div>

              <div className="flex flex-col gap-space-xs">
                {[
                  {
                    id: 'conservative' as const,
                    title: 'Conservative / High Sensitivity (Asthma Mode)',
                    desc: 'Triggers at AQI > 100 or PM2.5 > 60 µg/m³. Protects Aarav & Nirmala before symptoms develop.',
                  },
                  {
                    id: 'naqi' as const,
                    title: 'Standard Indian NAQI Thresholds',
                    desc: "Triggers alerts when air transitions to 'Poor' category (AQI > 200). Best for adult-only homes.",
                  },
                  {
                    id: 'emergency' as const,
                    title: 'Emergency Spikes Only',
                    desc: 'Triggers strictly during biomass burning spikes, industrial emissions, or severe dust storms (AQI > 350).',
                  },
                ].map((opt) => {
                  const active = alertLevel === opt.id;
                  return (
                    <label
                      key={opt.id}
                      onClick={() => setAlertLevel(opt.id)}
                      className={`p-3 rounded-xl flex items-start gap-space-sm cursor-pointer transition-colors ${
                        active ? 'bg-secondary-container/20' : 'bg-surface-container-low hover:bg-surface-container'
                      }`}
                    >
                      <input
                        type="radio"
                        name="threshold-level"
                        checked={active}
                        onChange={() => setAlertLevel(opt.id)}
                        className="mt-1 accent-secondary"
                      />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-label-md text-label-md font-bold text-primary">{opt.title}</span>
                          {active && (
                            <span className="px-1.5 py-0.5 rounded bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                              Active
                            </span>
                          )}
                        </div>
                        <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{opt.desc}</span>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="pt-space-xs flex flex-col gap-2">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-semibold">
                  Configured Dispatch Channels
                </span>
                {[
                  {
                    icon: 'chat',
                    title: 'WhatsApp Morning & Afternoon Briefing',
                    sub: 'Sent at 07:00 AM & 01:15 PM to Rajesh (+91 98260 •••••)',
                    checked: waBriefing,
                    toggle: () => setWaBriefing((v) => !v),
                  },
                  {
                    icon: 'sms',
                    title: 'SMS Urgent Road Dust Hazard Warnings',
                    sub: 'Instant push when unpaved road dust resuspension crosses 220 µg',
                    checked: smsUrgent,
                    toggle: () => setSmsUrgent((v) => !v),
                  },
                  {
                    icon: 'volume_up',
                    title: 'Audio Inversion Dispersal Chime',
                    sub: 'Gentle bell sound on living room smart hub when safe to open windows',
                    checked: audioChime,
                    toggle: () => setAudioChime((v) => !v),
                  },
                ].map((ch) => (
                  <div
                    key={ch.title}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low"
                  >
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[20px] text-secondary">{ch.icon}</span>
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-primary font-semibold">{ch.title}</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{ch.sub}</span>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={ch.checked} onChange={ch.toggle} className="sr-only peer" />
                      <div className="w-9 h-5 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-secondary" />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between gap-space-md">
              <div className="flex flex-col gap-space-sm">
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                    Section 06 // Privacy &amp; Civic Data
                  </span>
                  <h2 className="font-headline-md text-headline-md text-primary font-bold">
                    Civic Anonymization &amp; Research Sharing
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    BreatheWise operates with strict local encryption. You control how your household telemetry interacts
                    with Bhopal municipal authorities.
                  </p>
                </div>

                <div className="flex flex-col gap-space-sm pt-2">
                  <label className="p-space-sm rounded-xl bg-surface-container-low flex items-start gap-space-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={anonAddress}
                      onChange={() => setAnonAddress((v) => !v)}
                      className="mt-1 accent-secondary h-4 w-4"
                    />
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md font-bold text-primary">
                        Anonymize Precise Address on Community Action Board
                      </span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                        Your issue reports and dust mitigation requests are displayed strictly as{' '}
                        <span className="font-semibold text-primary">
                          &ldquo;Sector E-7 / 10 Number Market Corridor&rdquo;
                        </span>
                        . Your specific apartment and building number are never rendered publicly or shared with third
                        parties.
                      </p>
                    </div>
                  </label>

                  <label className="p-space-sm rounded-xl bg-surface-container-low flex items-start gap-space-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={academicDelta}
                      onChange={() => setAcademicDelta((v) => !v)}
                      className="mt-1 accent-secondary h-4 w-4"
                    />
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md font-bold text-primary">
                        Contribute Anonymous PM2.5 Delta to Bhopal Clean Air Academic Study
                      </span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                        Shares differential indoor-to-outdoor particulate efficiency data with MANIT Bhopal Clean Air
                        Research Cell to evaluate urban residential insulation against heavy road dust.
                      </p>
                    </div>
                  </label>

                  <label className="p-space-sm rounded-xl bg-surface-container-low flex items-start gap-space-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rwaSprinklingOptIn}
                      onChange={() => setRwaSprinklingOptIn((v) => !v)}
                      className="mt-1 accent-secondary h-4 w-4"
                    />
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md font-bold text-primary">
                        Emergency RWA Broadcast Opt-In
                      </span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                        Allow society water sprinkler coordinators to view aggregate residential sensitivity in Sector E-7
                        to schedule anti-smog spray trucks.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="p-space-md rounded-xl bg-primary-container text-on-primary flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[28px] text-secondary-fixed shrink-0">security</span>
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md font-bold">End-to-End Client Encrypted</span>
                  <span className="font-body-sm text-body-sm text-surface-container-high">
                    Family medical notes and routine time-blocks never leave your device unencrypted.
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Scientific Disclaimer & Export Banner */}
          <section className="w-full rounded-xl bg-surface-container-low p-space-md flex flex-col md:flex-row items-center justify-between gap-space-md">
            <div className="flex items-center gap-space-sm">
              <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
                <span className="material-symbols-outlined text-[20px]">science</span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-md text-label-md text-primary font-bold">
                  BAM-1020 Beta Attenuation Ground Truth Calibrated
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Telemetry synchronized with MPPCB Paryavaran Parisar Station (Bhopal). Zero commercial advertising, zero
                  behavioral data brokering.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-label-sm text-label-sm text-outline">Open Data Standard: CPCB NAQI 2024</span>
              <button
                type="button"
                onClick={handleExportJson}
                className="px-3 py-1.5 rounded-full bg-surface-container-lowest text-primary font-label-md text-label-md font-semibold shadow-xs hover:bg-surface-container transition-all flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">file_download</span> Export Health Config
                (JSON)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('breatheplan')}
                className="px-3 py-1.5 rounded-full bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-xs hover:bg-primary transition-all"
              >
                View BreathePlan AI
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn">
          <form
            onSubmit={handleSaveEditedMember}
            className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-space-lg shadow-xl flex flex-col gap-space-md"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-headline-md text-primary font-bold">
                Edit Member: {editingMember.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-primary font-semibold">Respiratory Condition</label>
              <input
                type="text"
                value={editingMember.condition}
                onChange={(e) => setEditingMember({ ...editingMember, condition: e.target.value })}
                className="h-10 px-3 rounded-lg bg-surface-container-low text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-primary font-semibold">
                Triggers (comma separated)
              </label>
              <input
                type="text"
                value={editingMember.triggers.join(', ')}
                onChange={(e) =>
                  setEditingMember({
                    ...editingMember,
                    triggers: e.target.value
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
                className="h-10 px-3 rounded-lg bg-surface-container-low text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-primary font-semibold">Protection Protocol Note</label>
              <textarea
                rows={2}
                value={editingMember.protocolDesc}
                onChange={(e) => setEditingMember({ ...editingMember, protocolDesc: e.target.value })}
                className="p-3 rounded-lg bg-surface-container-low text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40 resize-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md font-semibold"
              >
                Save Member
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Household Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn">
          <form
            onSubmit={handleCreateMember}
            className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-space-lg shadow-xl flex flex-col gap-space-md"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-headline-md text-primary font-bold">Add Household Member</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 flex flex-col gap-1">
                <label className="font-label-sm text-label-sm text-primary font-semibold">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Kavita Sharma"
                  className="h-10 px-3 rounded-lg bg-surface-container-low text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-sm text-label-sm text-primary font-semibold">Age</label>
                <input
                  type="number"
                  min={1}
                  max={110}
                  value={newAge}
                  onChange={(e) => setNewAge(Number(e.target.value))}
                  className="h-10 px-3 rounded-lg bg-surface-container-low text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-sm text-label-sm text-primary font-semibold">Health / Sensitivity Tag</label>
              <input
                type="text"
                value={newCondition}
                onChange={(e) => setNewCondition(e.target.value)}
                className="h-10 px-3 rounded-lg bg-surface-container-low text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-sm text-label-sm text-primary font-semibold">
                Triggers (comma separated)
              </label>
              <input
                type="text"
                value={newTriggersText}
                onChange={(e) => setNewTriggersText(e.target.value)}
                className="h-10 px-3 rounded-lg bg-surface-container-low text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md font-semibold"
              >
                Add Member
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Discard Confirmation Modal (replaces native confirm()) */}
      {showDiscardConfirm && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-gutter animate-fadeIn">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-space-lg shadow-xl flex flex-col gap-space-md">
            <h3 className="font-headline-md text-headline-md text-primary font-bold">
              Discard recent edits &amp; revert?
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              This will revert the Sharma Household roster, time-blocks, and alert sensitivity back to the Bhopal pilot
              baseline.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDiscardConfirm(false)}
                className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setShowDiscardConfirm(false);
                  onShowToast('Reverted to Sharma Household baseline.');
                }}
                className="px-4 py-2 rounded-full bg-error text-on-error font-label-md text-label-md font-semibold"
              >
                Confirm Revert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

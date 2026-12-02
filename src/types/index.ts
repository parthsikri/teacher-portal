export type UserRole = 'teacher' | 'admin' | 'pr_intern' | 'pr_head' | 'web_dev_manager' | 'web_developer' | 'sales' | 'hr';

export type HrTeamCategory = 'teacher' | 'pr' | 'sales' | 'web_dev';

export type PrTier = 'Silver' | 'Gold' | 'Premium';

export type AdminRoleTier = 'super_admin' | 'academic_admin' | 'hr_admin' | 'growth_admin' | 'tech_admin';

export type AdminPermissionKey = 
  | 'manage_faculty'
  | 'manage_syllabus'
  | 'manage_lectures'
  | 'manage_pr'
  | 'manage_webdev'
  | 'manage_sales'
  | 'manage_hr'
  | 'manage_credentials'
  | 'manage_leaves';

export type CustomFeatureKey = 
  | 'pr_portal'           // Full PR Team Suite (Leads, MoUs, PR Tasks, PR Earnings)
  | 'sales_crm'           // Sales CRM & Calling Desk
  | 'ppt_generator'       // PYQ Presentation Generator Studio
  | 'thumbnail_studio'    // 16:9 Thumbnail Studio
  | 'webdev_portal'       // Engineering Hub (Tasks & Bounties)
  | 'syllabus_manager'    // Academic Syllabus Curriculum Manager
  | 'time_wallet_grants'  // Time Wallet & Backlog Operations
  | 'academic_audits';    // Administrative Lecture Auditing

export interface User {
  id: string;
  teacherId: string;
  username?: string;
  password?: string;
  plainPassword?: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  subject: string;
  subjects?: string[];           // Optional multiple assigned subjects
  dailyTargetMinutes: number;    // Minimum required lecture recording time per day in minutes (e.g. 120 min)
  maxDailyMinutes?: number;      // Admin-configurable maximum daily recording limit (e.g. 240 min)
  dailyUploadCutoffTime?: string; // Standard fixed daily upload cutoff time (e.g. "20:00" / "08:00 PM") set once upon first login
  hasSetInitialCommitment?: boolean; // Set to true once the teacher sets their initial commitment time
  dailyLimit?: number;           // Backwards compatibility
  joiningDate?: string;          // Official faculty onboarding / joining date (YYYY-MM-DD) for backlog calculation origin
  firstLoginDate?: string;       // Date when faculty first logged in (YYYY-MM-DD)
  createdAt?: string;            // Account creation timestamp
  updatedAt?: string;            // Last profile/credential/commission update timestamp
  phone?: string;
  // Admin specific access & permissions
  adminTier?: AdminRoleTier;
  adminPermissions?: AdminPermissionKey[];
  // Super Admin Granular Cross-Role Feature Entitlements
  customFeatures?: CustomFeatureKey[];
  // Sales CRM specific fields
  hasCrmAccess?: boolean;        // Whether employee has visibility into the Sales CRM
  crmRole?: 'sales_rep' | 'sales_manager'; // Access level inside the CRM
  // PR Intern / Head specific fields
  prTier?: PrTier;
  prPoints?: number;
  prStars?: number;
  totalSponsorshipRevenue?: number;
  totalCommissionEarned?: number;
  prCustomTierPercentages?: Record<PrTier, number>; // Admin-configured custom tier % (e.g. { Silver: 4, Gold: 8, Premium: 14 })
  prCustomCommissionRate?: number; // Optional flat commission rate override
  // Web Development specific fields
  webDevTitle?: string;
  webDevLevel?: number;
  webDevXp?: number;
  skills?: string[];
  githubUsername?: string;
  avatarUrl?: string;
  mustChangePassword?: boolean; // When true, user is prompted to set personal password on login
  lastPasswordChangedAt?: string; // ISO timestamp of last password change
  // Employee Offboarding / Status Tracking
  isOffboarded?: boolean;        // True when employee has left, resigned, or completed tenure
  offboardedAt?: string;         // ISO timestamp of departure
  offboardReason?: string;       // Reason for departure (e.g. "Tenure Completed", "Resigned", "Contract Ended")
  offboardRemarks?: string;      // Optional administrative notes upon offboarding
  // Faculty Portal Metrics Cycle Refresh
  portalRefreshedAt?: string;    // ISO timestamp of latest portal metrics refresh (clean slate origin)
  portalRefreshHistory?: PortalRefreshRecord[]; // Audit trail of all cycle refreshes
  // HR Management & Team Allocation (Admin-Controlled)
  hrTitle?: string;              // Designation for HR (e.g. "HR Operations Manager", "Talent & Performance Lead")
  hrAssignedTeams?: HrTeamCategory[]; // Teams allotted by Admin to this HR ('teacher' | 'pr' | 'sales' | 'web_dev')
  hrAssignedMemberIds?: string[]; // Specific employee teacherIds allotted by Admin to this HR
  hrPoints?: number;             // Total HR points earned by an employee across HR tasks & spot awards
}

export interface PortalRefreshRecord {
  refreshedAt: string;        // ISO timestamp of refresh
  refreshedBy: string;        // Name or role of person who triggered it ('teacher' | 'admin' | string)
  reason?: string;            // Description e.g. "Monthly cycle reset", "Teacher requested clean slate"
  statsSnapshot?: {
    onTimePercentage: number;
    totalDeliveredMinutes: number;
    totalLectures: number;
    remainingBacklogMinutes: number;
    walletBalance: number;
  };
}

export interface DailyCommitment {
  id: string;
  teacherId: string;
  teacherName: string;
  date: string;            // YYYY-MM-DD
  promisedTime: string;    // e.g. "18:00" or "06:00 PM"
  note?: string;           // Optional note e.g. "Will record and upload by 8 PM"
  isDeliveryDay?: boolean; // Explicit daily work commitment; initial cutoff setup is not one
  targetMinutes?: number;  // Target snapshot when an explicit delivery day is created
  updatedAt: string;
}

export interface AdminRemark {
  id: string;
  lectureId: string;
  adminName: string;
  remarkText: string;
  createdAt: string;
  isAcknowledged?: boolean;         // true when teacher acknowledges this remark
  acknowledgedAt?: string;          // ISO timestamp when acknowledged
  acknowledgedByName?: string;      // Name of the teacher who acknowledged
  isNewAckForAdmin?: boolean;       // Notification badge flag for Admin
}

export type SubtopicApprovalState = 
  | 'pending_teacher_input'   // Topic assigned by Admin, waiting for Teacher to propose subtopics
  | 'pending_admin_approval'  // Teacher proposed subtopics, waiting for Admin approval
  | 'approved'                // Admin approved subtopics, ready for lecture delivery
  | 'revision_requested';     // Admin requested changes with feedback

export interface SubtopicItem {
  id: string;
  name: string;
  deadlineDate?: string;       // Optional legacy support
  status?: 'pending' | 'completed';
  isApproved?: boolean;        // True if approved by Admin
}

export interface SubjectReference {
  id: string;
  subjectName: string;
  department: string;
  title: string;              // e.g. "Master Course Syllabus & Standard Textbook PDF"
  referenceUrl: string;       // Google Drive folder/file or reference doc URL
  notes?: string;             // Course guidelines, textbook recommendations
  updatedAt: string;
  isNewFromAdmin?: boolean;   // Notification flag
  scope?: 'primary_subject' | 'assigned_topic' | 'departmental' | 'institutional';
  assignedTopicTitle?: string;
  assignedTeacherIds?: string[]; // Explicit teacherIds granted access by Admin
  resourceType?: 'pyq' | 'syllabus' | 'textbook' | 'drive_folder' | 'question_bank' | 'lab_manual' | 'notes';
}

export interface AssignedTopic {
  id: string;
  teacherId: string;
  subject: string;
  unitNumber?: string;                  // e.g. "UNIT 1", "UNIT 2", "UNIT 3"
  topicTitle: string;
  subtopics: string[];                  // Subtopic names list
  subtopicItems?: SubtopicItem[];       // Detailed subtopics with individual deadlines
  proposedSubtopics?: string[];         // Subtopics proposed by the teacher
  subtopicsApprovalState: SubtopicApprovalState;
  adminFeedback?: string;               // Admin revision remark
  adminApprovalComment?: string;        // Optional guidelines or remarks from Admin upon approving subtopics
  assignedBy: string;
  deadlineDate?: string;                 // Optional legacy module deadline
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'high' | 'medium' | 'normal';
  durationMinutes?: number;             // Estimated lecture recording duration in minutes (default 45 min)
  notes?: string;
  createdAt: string;
  updatedAt?: string;
  isNewFromAdmin?: boolean;             // Notification flag
  displayOrder?: number;                // Curriculum order within unit
}

export interface LectureVideoItem {
  id: string;
  partTitle: string;          // Clear title for this specific video (e.g. "Part 1: Theory & Concepts")
  linkType: 'youtube' | 'drive';
  url: string;
  notesUrl?: string;          // Compulsory Class Notes / PDF link for this specific video
  durationMinutes: number;    // Individual duration of this video in minutes
  coveredSubtopics?: string[];// Subtopics covered in this specific video
  description?: string;       // Accurate summary / notes for this video
}

export interface Lecture {
  id: string;
  teacherId: string;
  teacherName: string;
  department: string;
  subject: string;
  title: string;
  primaryTopic: string;
  subtopics: string[];
  durationMinutes: number;    // Lecture duration recorded in minutes (e.g. 45, 60, 90)
  targetMinutesAtSubmission?: number; // Immutable daily-target snapshot for historical calculations
  deadlineDate?: string;       // Optional legacy date
  status: 'on_time' | 'late' | 'overdue' | 'extended';
  youtubeUrl?: string;
  driveUrl?: string;
  videoParts?: LectureVideoItem[]; // Multiple video links with per-video metadata inside a topic
  notesUrl?: string;
  dppUrl?: string;
  localFileUrl?: string;
  fileName?: string;
  assignedTopicId?: string;
  unitNumber?: string;        // e.g. "UNIT 1", "UNIT 2", "UNIT 3"
  adminRemarks: AdminRemark[];
  createdAt: string;
  updatedAt?: string;         // ISO timestamp of last modification
  reuploadedAt?: string;      // ISO timestamp of latest video replacement
  reuploadReason?: string;    // Reason specified by teacher for reuploading
  reuploadCount?: number;     // Total number of times video was replaced (e.g. 1 for v2)
  previousVideoUrl?: string;  // Preserved previous link for audit/reference
  previousVideoType?: 'youtube' | 'drive';
}

export interface DayOffGrant {
  id: string;
  teacherId: string;
  teacherName: string;
  date: string;               // YYYY-MM-DD
  endDate?: string;           // Optional multi-day leave end YYYY-MM-DD
  reason: string;             // e.g. "Medical Leave", "Official Conference Duty", "Approved Personal Day"
  grantedBy: string;          // Admin name
  grantedAt: string;          // ISO timestamp
  notes?: string;
}

export type PptRequestStatus = 'pending' | 'in_progress' | 'completed' | 'rejected';

export interface PptRequest {
  id: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  unitNumber: string;         // e.g. "UNIT 1", "UNIT 2"
  topicTitle: string;         // e.g. "Dynamic Programming on Trees"
  targetExam?: string;        // e.g. "University End-Term", "GATE", "Semester Exams"
  yearRange?: string;         // e.g. "2019-2024 (Last 5 Years)"
  lectureDate: string;        // Scheduled lecture recording date (YYYY-MM-DD)
  estimatedQuestions?: number;
  referenceUrl?: string;      // Drive link, question sheet, syllabus link
  specialInstructions?: string; // Notes for the slide design team
  status: PptRequestStatus;
  completedPptUrl?: string;   // Link to finalized .pptx
  completedPdfUrl?: string;   // Link to finalized .pdf
  adminRemarks?: string;      // Note from design team
  isNewForTeacher?: boolean;  // Notification badge indicator
  createdAt: string;
  updatedAt: string;
}

export interface LectureExtension {
  id: string;
  teacherId: string;
  assignedTopicIds: string[];  // Late/missed topics allowed for this extension
  startWindow: string;        // ISO start time, e.g. "2026-08-25T10:00:00.000Z"
  endWindow: string;          // ISO end time, e.g. "2026-08-25T22:00:00.000Z"
  allowedMinutes: number;     // Additional allowed minutes for this extension
  usedMinutes: number;        // Track extension usage separately
  notes?: string;             // Admin reason/notes
  createdAt: string;
  updatedAt: string;
}

export type WalletTransactionType = 'deposit_surplus' | 'apply_to_backlog' | 'manual_adjustment';

export interface WalletTransaction {
  id: string;
  teacherId: string;
  type: WalletTransactionType;
  amount: number;             // Minutes deposited or withdrawn (positive number)
  date: string;               // YYYY-MM-DD
  referenceLectureId?: string;// Optional lecture ID that earned the surplus
  referenceDate?: string;     // Date of the backlog/surplus
  note?: string;              // Reason or description e.g. "Transferred 15m to offset Aug 22 shortfall"
  appliedBy?: string;         // Teacher name or 'Admin'
  createdAt: string;          // ISO timestamp
}

export interface TimeWalletInfo {
  balance: number;                  // Current available banked surplus minutes
  totalSurplusEarned: number;       // Lifetime surplus earned from recording beyond daily targets
  totalAppliedToBacklog: number;    // Lifetime wallet minutes explicitly applied to offset backlog
  transactions: WalletTransaction[]; // Audit history
}

export type DailyLogStatus = 'surplus' | 'completed' | 'shortfall' | 'leave' | 'in_progress';

export interface DailyBacklogLog {
  date: string;                   // YYYY-MM-DD
  dayOfWeek: string;              // e.g. "Monday", "Tuesday"
  formattedDate: string;          // e.g. "Aug 31, 2026"
  isToday: boolean;
  isYesterday: boolean;
  dailyTarget: number;            // Quota in minutes (0 if approved leave)
  recordedMinutes: number;        // Total minutes recorded from lectures on this date
  shortfall: number;              // Raw deficit for this date Math.max(0, dailyTarget - recordedMinutes)
  surplus: number;                // Surplus earned Math.max(0, recordedMinutes - dailyTarget)
  isDayOff: boolean;              // True if official approved leave
  dayOffReason?: string;          // Reason e.g. "Medical Leave"
  status: DailyLogStatus;         // surplus | completed | shortfall | leave | in_progress
  lectures: Lecture[];            // Complete list of lectures uploaded on this date
  lectureCount: number;
  walletAppliedMinutes?: number;  // If wallet minutes were applied to offset
  notes?: string;
}

export interface TeacherDailyLogsInfo {
  teacherId: string;
  totalHistoricalShortfall: number;
  totalSurplusEarned: number;
  walletMinutesApplied: number;
  remainingBacklogMinutes: number;
  totalDaysLogged: number;
  shortfallDaysCount: number;
  surplusDaysCount: number;
  completedDaysCount: number;
  leaveDaysCount: number;
  joiningDate?: string;            // Faculty joining date / tracking origin (YYYY-MM-DD)
  effectiveStartDate?: string;      // Effective date backlog calculations start from
  logs: DailyBacklogLog[];         // Sorted newest to oldest
}

export interface EmailConfig {
  provider: 'smtp' | 'resend';
  smtpUser?: string;
  smtpPass?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  senderName?: string;
  resendApiKey?: string;
  fromEmail?: string;
  lastTestedAt?: string;
  updatedAt?: string;
}

export interface EmailLogItem {
  id: string;
  to: string | string[];
  type: string;
  subject: string;
  status: 'delivered' | 'failed' | 'simulated';
  provider?: 'smtp' | 'resend' | 'simulated';
  messageId?: string;
  errorMessage?: string;
  timestamp: string;
  dataSummary?: string;
}

// ─── PR INTERNS DOMAIN TYPES ────────────────────────────────────────────────

export type PrTaskStatus = 'pending' | 'submitted' | 'approved' | 'revision_requested' | 'completed';
export type PrTaskPriority = 'urgent' | 'high' | 'medium' | 'normal';
export type PrTaskCategory = 
  | 'hackathon_sponsor_outreach'
  | 'college_session_booking'
  | 'campus_ambassador_drive'
  | 'pr_social_outreach'
  | 'custom_task'
  | 'college_sponsorship'
  | 'fest_mou'
  | 'influencer_collab'
  | 'campus_ambassador'
  | 'content_promo';

export interface PrTask {
  id: string;
  /** Stable link for tasks created from the guided PR career pathway. */
  pathwayMissionId?: string;
  title: string;
  description: string;
  category?: PrTaskCategory;
  assignedToInternId: string;
  assignedToInternName: string;
  assignedByAdminName?: string;
  deadline: string;
  pointsReward: number;     // e.g. 25 points
  starsReward: number;      // e.g. 2 stars
  priority: PrTaskPriority;
  status: PrTaskStatus;
  submissionNotes?: string;
  submissionProofUrl?: string; // e.g. Drive doc, event link, social post link
  submittedAt?: string;
  reviewedAt?: string;
  adminRemarks?: string;
  awardedPoints?: number;
  awardedStars?: number;
  createdAt: string;
  updatedAt?: string;
}

export type PrLeadStage = 
  | 'lead' 
  | 'contacted' 
  | 'pitch_deck_sent' 
  | 'negotiation' 
  | 'mou_drafted' 
  | 'closed_won' 
  | 'closed_lost';

export type PrLeadCategory = 'hackathon_sponsor' | 'college_society' | 'custom_partnership';

export type PrLeadType = 
  | 'hackathon_sponsor'           // Flagship Hackathon Sponsor
  | 'college_society'             // College Society / Technical Club Partner
  | 'custom_partnership'          // Custom Strategic Partner
  | 'corporate_brand_sponsor'     // Corporate Tech & SaaS Brands
  | 'tech_event_sponsor'          // TechFest & Hackathon Sponsors
  | 'recruitment_partner_sponsor' // Talent & Hiring Sponsors
  | 'fmcg_lifestyle_sponsor'      // Energy Drinks, Food, Lifestyle Brands
  | 'developer_tools_sponsor'     // Cloud, DevTools, API Platforms
  | 'college_sponsorship'         // Legacy support
  | 'event_partner'               // Legacy support
  | 'brand_sponsor'               // Legacy support
  | 'campus_ambassador_lead';     // Legacy support

export type HackathonSponsorTier = 
  | 'title_partner'          // ₹1,50,000+ (Exclusive Title Partner)
  | 'powered_by'             // ₹75,000 - ₹1,00,000 (Powered By Partner)
  | 'track_challenge'        // ₹30,000 - ₹50,000 (Track / Problem Statement Sponsor)
  | 'swag_beverage_perks'    // In-Kind / Cloud / Swag / Food
  | 'custom_tier';           // Custom Brand Tier

export type CollegeSessionTopic = 
  | 'fullstack_web_dev'
  | 'ai_ml_agents'
  | 'dsa_problem_solving'
  | 'gate_placements_roadmap'
  | 'hackathon_orientation'
  | 'custom_topic';

export type CollegeSessionMode = 'offline_campus' | 'virtual_webinar' | 'hybrid';

export type PrSponsorshipPackage = 
  | 'title_sponsor'          // ₹1,50,000+ (Exclusive Title Partner)
  | 'powered_by'             // ₹80,000 - ₹1,50,000 (Powered By Partner)
  | 'associate_sponsor'      // ₹40,000 - ₹80,000 (Associate / Category Partner)
  | 'hackathon_track'        // ₹25,000 - ₹50,000 (Track / Problem Statement Sponsor)
  | 'talent_recruitment'     // ₹20,000 - ₹40,000 (Hiring & Resume Access Partner)
  | 'swag_merchandise'       // ₹15,000+ (Swag & Merchandise Partner)
  | 'custom_sponsorship';

export interface PrLead {
  id: string;
  internId: string;
  internName: string;
  type: PrLeadType;
  leadCategory?: PrLeadCategory;
  category?: string; // Compatibility alias
  organizationName: string; // Sponsoring Company or College Name
  companyIndustry?: string; // SaaS / Cloud, FinTech, FMCG, Hardware, EdTech, DevTools, Gaming, Other
  contactPerson: string;    // POC Name
  designation: string;      // POC Designation
  email: string;
  phone: string;
  sponsorshipPackage?: PrSponsorshipPackage;
  expectedSponsorshipAmount: number; // Sponsorship consideration payable BY Company TO AEW (₹)
  closedAmount?: number;             // Closed sponsorship consideration received from company (₹)
  deliverablesPromised?: string[];   // Promised branding deliverables
  stage: PrLeadStage;
  internTierAtClosure?: PrTier;
  commissionRate?: number; // % earned by PR rep
  commissionEarned?: number; // ₹ commission earned by PR rep
  notes?: string;
  createdAt: string;
  updatedAt: string;

  // Hackathon Sponsorship Lead fields:
  hackathonTier?: HackathonSponsorTier;
  sponsorTier?: string; // Compatibility alias
  customTierName?: string;
  customPackageName?: string;

  // College Society Workshop fields:
  collegeName?: string;
  societyName?: string;
  facultyMentor?: string;
  sessionTopic?: CollegeSessionTopic;
  customTopicName?: string;
  sessionMode?: CollegeSessionMode;
  targetSessionDate?: string;
  expectedAudience?: number;
  expectedStudentAttendance?: number; // Compatibility alias
  confirmedAudience?: number;

  // Custom Lead fields:
  customLeadDetails?: string;
}

export type PrMouStatus = 'draft' | 'pending_admin_approval' | 'approved' | 'signed' | 'rejected';

export type PrMouCategory = 
  | 'hackathon_sponsorship' 
  | 'college_society_session' 
  | 'custom_agreement';

export interface PrMouRequest {
  id: string;
  mouNumber: string; // e.g. "AEW/MOU/2026/018"
  internId: string;
  internName: string;
  partnerOrganization: string;
  partnerSignatory: string;
  partnerDesignation: string;
  partnerAddress: string;
  purpose: string;
  terms: string[];
  sponsorshipAmount?: number;
  startDate: string;
  endDate: string;
  status: PrMouStatus;
  adminFeedback?: string;
  generatedAt: string;
  approvedAt?: string;
  signedAt?: string;

  // Revamped Domain Category:
  mouCategory?: PrMouCategory;
  category?: string; // Compatibility alias
  sponsorTier?: string; // Compatibility alias

  // Hackathon Brand Sponsorship fields:
  hackathonName?: string;
  hackathonTier?: HackathonSponsorTier;
  customTierName?: string;
  deliverables?: string[];
  boothRequired?: boolean;
  keynoteSlot?: boolean;
  judgeMentorSlot?: boolean;
  resumeAccess?: boolean;

  // College Society Workshop & Session fields:
  collegeName?: string;
  societyName?: string;
  facultyAdvisorName?: string;
  sessionTopic?: CollegeSessionTopic;
  customSessionTopic?: string;
  customTopicName?: string;
  sessionMode?: CollegeSessionMode;
  sessionDate?: string;
  sessionTime?: string;
  guaranteedAudience?: number;
  expectedStudentAttendance?: number;
  venueOrPlatform?: string;

  // Custom Agreement fields:
  customAgreementTitle?: string;
  customPartnerType?: string;
  customScopeOfWork?: string;
  customAgreementScope?: string;
}

export interface PrCollege {
  id: string;
  name: string;
  university?: string;
  state: string;
  city: string;
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  contactPerson: string;
  designation: string;
  phone: string;
  email: string;
  status: 'lead' | 'contacted' | 'meeting_scheduled' | 'partner' | 'inactive';
  studentCount?: number;
  notes?: string;
  assignedInternId?: string;
  assignedInternName?: string;
  lastContactedDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PrDailyWorklog {
  id: string;
  internId: string;
  internName: string;
  date: string; // YYYY-MM-DD
  callsMade: number;
  emailsSent: number;
  collegesContacted: number;
  leadsGenerated: number;
  tasksCompleted: string;
  keyBlockers?: string;
  planForTomorrow?: string;
  createdAt: string;
  reviewedByAdmin?: boolean;
}

// ─── WEB DEVELOPMENT MANAGEMENT & RECOGNITION MODULE ─────────────────────────

export type WebDevProjectStatus = 'planning' | 'active' | 'in_progress' | 'at_risk' | 'paused' | 'completed' | 'archived';
export type WebDevProjectHealth = 'healthy' | 'at_risk' | 'critical' | 'completed';

export interface WebDevProject {
  id: string;
  key?: string;
  name?: string;
  title?: string;
  description: string;
  repositoryUrl?: string;
  liveUrl?: string;
  liveDeploymentUrl?: string;
  techStack: string[];
  status: WebDevProjectStatus | string;
  health?: WebDevProjectHealth;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  managerId: string;
  managerName: string;
  leadDeveloperId?: string;
  leadDeveloperName?: string;
  developerIds?: string[];
  progressPercentage?: number;
  progress?: number; // 0 - 100%
  startDate: string;
  targetDate?: string;
  deadline?: string;
  milestones?: WebDevMilestone[];
  createdAt: string;
  updatedAt: string;
}

export type WebDevMilestoneStatus = 'pending' | 'in_progress' | 'completed';

export interface WebDevMilestone {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  targetDate?: string;
  deadline?: string;
  dueDate?: string;
  deliverables?: string[];
  tasksTotal?: number;
  tasksCompleted?: number;
  order?: number;
  orderIndex?: number;
  status: WebDevMilestoneStatus | string;
  progress?: number;
  progressPercentage?: number;
  createdAt: string;
  updatedAt?: string;
}

export type WebDevTaskType = 
  | 'development'
  | 'feature'
  | 'bugfix'
  | 'bug_fix'
  | 'ui_ux'
  | 'optimization'
  | 'maintenance'
  | 'refactoring'
  | 'refactor'
  | 'performance'
  | 'devops'
  | 'testing'
  | 'documentation'
  | 'critical_production_issue';

export type WebDevTaskPriority = 'low' | 'medium' | 'high' | 'critical';

export type WebDevTaskStatus = 
  | 'todo'
  | 'not_started'
  | 'in_progress'
  | 'submitted'
  | 'under_review'
  | 'review_requested'
  | 'changes_requested'
  | 'completed'
  | 'blocked'
  | 'approved'
  | 'not_done';

export type WebDevDeadlineCategory = 'on_track' | 'due_soon' | 'at_risk' | 'overdue';

export type WebDevBlockerReason = 
  | 'waiting_for_design'
  | 'waiting_for_api'
  | 'waiting_for_approval'
  | 'technical_issue'
  | 'external_dependency'
  | 'other'
  | string;

export interface WebDevSubtask {
  id: string;
  taskId: string;
  title: string;
  completed?: boolean;
  isCompleted?: boolean;
  completedAt?: string;
  completedBy?: string;
}

export interface WebDevSubmission {
  id: string;
  taskId: string;
  developerId: string;
  developerName: string;
  summary?: string;
  notes?: string;
  githubPrUrl?: string;
  pullRequestUrl?: string;
  liveUrl?: string;
  liveDeploymentUrl?: string;
  repositoryUrl?: string;
  screenshots?: string[];
  submittedAt: string;
  status?: 'pending' | 'approved' | 'changes_requested' | 'rejected' | string;
  reviewStatus?: 'pending' | 'approved' | 'changes_requested' | 'rejected' | string;
  managerFeedback?: string;
  reviewNotes?: string;
  bonusXpAwarded?: number;
  reviewedBy?: string;
  reviewedByManagerId?: string;
  reviewedByManagerName?: string;
  reviewedAt?: string;
  reviewCycle?: number;
}

export interface WebDevTask {
  id: string;
  title: string;
  description: string;
  projectId: string;
  projectName?: string;
  milestoneId?: string;
  milestoneTitle?: string;
  assigneeId?: string;
  assigneeName?: string;
  assigneeRole?: UserRole;
  assignedDeveloperId?: string;
  assignedDeveloperName?: string;
  assignedDeveloperAvatar?: string;
  reviewerId?: string;
  reviewerName?: string;
  createdByManagerId?: string;
  createdByManagerName?: string;
  assignedByRole?: UserRole;
  assignedByName?: string;
  assignedById?: string;
  type?: WebDevTaskType | string;
  taskType?: WebDevTaskType | string;
  priority: WebDevTaskPriority;
  status: WebDevTaskStatus | string;
  progress?: number;
  estimatedHours?: number;
  actualHours?: number;
  estimatedEffort?: string;
  xpReward?: number;
  points?: number;
  bountyPoints?: number;
  isBlocked: boolean;
  blockerReason?: WebDevBlockerReason;
  blockerNote?: string;
  tags?: string[];
  subtasks?: WebDevSubtask[];
  githubBranch?: string;
  githubPrUrl?: string;
  liveDemoUrl?: string;
  dueDate?: string;
  deadline?: string;
  completedAt?: string;
  completionStatus?: 'on_time' | 'late' | 'not_done' | 'pending';
  timeMarkedBy?: string;
  timeMarkedByName?: string;
  timeMarkedAt?: string;
  timeMarkedNote?: string;
  actualXpAwarded?: number;
  submission?: WebDevSubmission;
  currentSubmission?: WebDevSubmission;
  comments?: WebDevComment[];
  attachments?: { name: string; url: string; size?: string }[];
  links?: { title: string; url: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface WebDevComment {
  id: string;
  taskId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorAvatar?: string;
  content: string;
  createdAt: string;
}

export type WebDevBountyType = 'assigned' | 'open';
export type WebDevBountyStatus = 'open' | 'assigned' | 'claimed' | 'submitted' | 'under_review' | 'approved' | 'completed' | 'cancelled';

export interface WebDevBounty {
  id: string;
  title: string;
  description: string;
  type?: WebDevBountyType;
  projectId?: string;
  projectName?: string;
  assignedDeveloperId?: string;
  assignedDeveloperName?: string;
  xpReward?: number;
  rewardXp?: number;
  difficulty?: 'easy' | 'medium' | 'hard' | string;
  status: WebDevBountyStatus | string;
  category?: 'feature' | 'bugfix' | 'optimization' | 'security' | 'testing' | string;
  claimedById?: string;
  claimedByName?: string;
  claimedByDeveloperId?: string;
  claimedByDeveloperName?: string;
  claimedAt?: string;
  submissionUrl?: string;
  submittedAt?: string;
  submission?: WebDevSubmission;
  reviewedById?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  feedback?: string;
  expiresAt?: string;
  deadline?: string;
  requirements?: string[];
  eligibilityLevel?: number;
  createdByManagerName?: string;
  createdAt: string;
}

export type WebDevXPSource = 
  | 'task_approved'
  | 'bounty_approved'
  | 'achievement_unlocked'
  | 'manager_bonus'
  | 'kudos_received'
  | 'team_challenge'
  | 'challenge_completed'
  | 'admin_adjustment'
  | string;

export interface WebDevXPTransaction {
  id: string;
  userId?: string;
  userName?: string;
  developerId?: string;
  developerName?: string;
  amount?: number;
  points?: number;
  type?: WebDevXPSource;
  source?: WebDevXPSource;
  sourceId?: string;
  referenceId?: string;
  referenceTitle?: string;
  description?: string;
  reason?: string;
  awardedById?: string;
  awardedByName?: string;
  awardedBy?: string;
  createdAt?: string;
  timestamp?: string;
}

export interface WebDevAchievement {
  id: string;
  key?: string;
  code?: string;
  title?: string;
  name?: string;
  description: string;
  icon?: string;
  iconName?: string;
  badgeColor?: string;
  category?: string;
  xpBonus?: number;
  rewardXpBonus?: number;
  criteriaDescription?: string;
  criteriaType?: 'tasks_count' | 'speed_ahead_of_deadline' | 'consecutive_days' | 'bugs_fixed' | 'bounties_won' | 'perfect_week' | 'top_rank' | string;
  criteriaThreshold?: number;
  isCustom?: boolean;
}

export interface WebDevUserAchievement {
  id: string;
  userId?: string;
  developerId?: string;
  achievementId: string;
  achievementName?: string;
  achievementCode?: string;
  unlockedAt: string;
  progress?: number;
  isCompleted?: boolean;
}

export type WebDevRewardType = 
  | 'certificate'
  | 'digital_badge'
  | 'linkedin_mention'
  | 'linkedin_shoutout'
  | 'merchandise'
  | 'mentorship'
  | 'developer_of_month'
  | 'developer_of_quarter'
  | 'special_recognition'
  | 'internal_award'
  | 'team_recognition'
  | string;

export type WebDevFulfillmentStatus = 
  | 'locked'
  | 'eligible'
  | 'pending'
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'fulfillment_pending'
  | 'fulfilled'
  | string;

export interface WebDevReward {
  id: string;
  title: string;
  description: string;
  type?: WebDevRewardType;
  rewardType?: WebDevRewardType;
  xpThreshold: number;
  icon?: string;
  badgeIcon?: string;
  certificateTemplateId?: string;
  approvalRequired?: boolean;
  isActive?: boolean;
  status?: 'active' | 'inactive' | string;
  category?: 'certificate' | 'swag' | 'perk' | 'cash_bonus' | 'title' | string;
  iconName?: string;
  perkSummary?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface WebDevRewardFulfillment {
  id: string;
  rewardId: string;
  rewardTitle?: string;
  rewardType?: WebDevRewardType;
  userId?: string;
  userName?: string;
  userEmail?: string;
  userTitle?: string;
  developerId?: string;
  developerName?: string;
  developerEmail?: string;
  xpAtUnlock?: number;
  status: WebDevFulfillmentStatus;
  requestedAt?: string;
  unlockedAt?: string;
  fulfilledAt?: string;
  fulfilledBy?: string;
  approvedByManagerId?: string;
  approvedByManagerName?: string;
  approvedAt?: string;
  certificateId?: string;
  verificationCode?: string;
  issueDate?: string;
  publicUrl?: string;
  linkedInPostUrl?: string;
  fulfillmentNotes?: string;
  rejectionReason?: string;
  rejectedAt?: string;
  rejectedBy?: string;
}

export interface WebDevTeamChallenge {
  id: string;
  title: string;
  description: string;
  goalXp?: number;
  currentXp?: number;
  targetCount?: number;
  currentCount?: number;
  bonusXp?: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'completed' | 'expired';
  rewardDescription?: string;
  contributors?: { developerId: string; developerName: string; count: number }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface WebDevKudos {
  id: string;
  fromUserId?: string;
  fromUserName?: string;
  toUserId?: string;
  toUserName?: string;
  developerId?: string;
  developerName?: string;
  fromManagerId?: string;
  fromManagerName?: string;
  message: string;
  xpAmount?: number;
  badge?: string;
  createdAt: string;
}

export interface WebDevAuditLog {
  id: string;
  action: string;
  details: string;
  actorId?: string;
  actorName?: string;
  actorRole?: UserRole;
  performedByUserId?: string;
  performedByUserName?: string;
  entityType: 'task' | 'project' | 'bounty' | 'reward' | 'user' | 'xp' | string;
  entityId?: string;
  timestamp: string;
}

export interface WebDevNotification {
  id: string;
  userId?: string;
  recipientId?: string;
  title: string;
  message: string;
  type: 
    | 'task_assigned'
    | 'task_submitted'
    | 'task_approved'
    | 'changes_requested'
    | 'bounty_available'
    | 'xp_awarded'
    | 'reward_unlocked'
    | 'achievement_unlocked'
    | 'blocker_alert'
    | 'info'
    | 'success'
    | 'warning'
    | 'error'
    | string;
  read?: boolean;
  isRead?: boolean;
  link?: string;
  actionUrl?: string;
  createdAt: string;
}

export interface WebDevLeaderboardEntry {
  userId: string;
  userName: string;
  userTitle: string;
  userLevel: number;
  avatarUrl?: string;
  role: UserRole | string;
  department: string;
  departmentRank?: number;
  totalXp: number;
  tasksCompleted?: number;
  bountiesCompleted?: number;
  highlights?: string;
  rank: number;
}

// ─── SALES CRM & LEADS MANAGEMENT ───────────────────────────────────────────
export type SalesLeadStatus = 
  | 'new' 
  | 'contacted' 
  | 'follow_up_scheduled' 
  | 'demo_scheduled' 
  | 'proposal_sent' 
  | 'negotiation' 
  | 'closed_won' 
  | 'closed_lost';

export type SalesLeadPriority = 'low' | 'medium' | 'high' | 'urgent';

export type CallDisposition = 
  | 'picked_interested' 
  | 'picked_followup_requested' 
  | 'picked_not_interested' 
  | 'not_picked' 
  | 'busy' 
  | 'switched_off' 
  | 'wrong_number';

export interface SalesActivityLog {
  id: string;
  leadId: string;
  authorId: string;
  authorName: string;
  authorRole?: string;
  callPicked?: boolean;            // true = call answered, false = not picked/busy
  disposition?: CallDisposition | string; // e.g. "picked_interested", "not_picked", etc.
  feedback: string;               // Conversation remarks & notes
  wantToCallAgain?: boolean;       // If salesperson wants to follow-up again
  callbackDate?: string;          // Target callback date (YYYY-MM-DD)
  callbackTime?: string;          // Target callback time (e.g. "15:30" / "03:30 PM")
  stageBefore?: SalesLeadStatus;
  stageAfter?: SalesLeadStatus;
  timestamp: string;              // ISO timestamp
}

export interface SalesLead {
  id: string;
  name: string;
  phoneNumber: string;
  altPhoneNumber?: string;
  email?: string;
  organization?: string;          // College, School, Company, or Coaching Center
  designation?: string;           // Student, Parent, Dean, HOD, Training Head, etc.
  programOfInterest?: string;     // Subject / Course / Examination (e.g. "GATE CS 2025", "B.Tech OS")
  city?: string;
  state?: string;
  status: SalesLeadStatus;
  priority: SalesLeadPriority;
  dealValue?: number;             // Estimated course fee or deal value in INR
  assignedToEmployeeId?: string;  // User id or teacherId of assigned staff
  assignedToEmployeeName?: string;// Name of the assigned employee
  source?: string;                // "Direct Admin Entry", "Website", "Campus Seminar", "WhatsApp Inbound", "Referral"
  tags?: string[];
  notes?: string;                 // Initial intake remarks
  createdAt: string;
  updatedAt: string;
  lastContactedAt?: string;
  lastCallPicked?: boolean;
  lastDisposition?: string;
  lastFeedback?: string;
  nextFollowUpDate?: string;      // YYYY-MM-DD
  nextFollowUpTime?: string;      // e.g. "14:00"
  activityLogs: SalesActivityLog[];
}

// ─── HR TASK ALLOCATION, SUBMISSIONS & POINTS MANAGEMENT ────────────────────
export type HrTaskStatus = 'pending' | 'submitted' | 'approved' | 'revision_requested';

export type HrTaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface HrTask {
  id: string;
  title: string;
  description: string;
  teamCategory: HrTeamCategory;
  assignedToId: string;           // Employee teacherId (e.g. "AEW-T-101", "AEW-PR-01")
  assignedToName: string;
  assignedToRole: UserRole;
  assignedByHrId: string;         // HR or Admin teacherId who allotted the task
  assignedByHrName: string;
  priority: HrTaskPriority;
  deadlineDate: string;           // YYYY-MM-DD
  maxPoints: number;              // Base / maximum points for completing the task
  awardedPoints?: number;         // Points awarded by HR upon approval
  status: HrTaskStatus;
  submissionUrl?: string;         // Proof link / Google Drive / GitHub / Document URL submitted by employee
  submissionNotes?: string;       // Employee notes / summary of work done
  submittedAt?: string;           // ISO timestamp when employee submitted
  hrFeedback?: string;            // HR review remarks or revision instructions
  reviewedByHrId?: string;
  reviewedByHrName?: string;
  reviewedAt?: string;            // ISO timestamp when HR reviewed
  createdAt: string;
  updatedAt: string;
}

export interface HrPointLog {
  id: string;
  employeeId: string;             // Employee teacherId
  employeeName: string;
  employeeRole: UserRole;
  teamCategory: HrTeamCategory;
  points: number;                 // Positive (or adjustment) points awarded
  reason: string;                 // Task title or bonus recognition reason
  taskId?: string;                // Optional linked HrTask ID
  awardedByHrId: string;
  awardedByHrName: string;
  createdAt: string;
}



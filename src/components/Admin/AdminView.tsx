import React, { useState, useMemo, useEffect } from 'react';
import type { User, Lecture, AssignedTopic, SubjectReference, SubtopicItem, PptRequest, PptRequestStatus, AdminPermissionKey } from '../../types';
import { StorageService } from '../../services/storage';
import { notificationService } from '../../services/notificationService';
import { VideoModal } from '../Common/VideoModal';
import { DatabaseSettingsModal } from '../Common/DatabaseSettingsModal';
import { EmailSettingsModal } from '../Common/EmailSettingsModal';
import { DailyBacklogLogsView } from '../Teacher/DailyBacklogLogsView';
import { PortalRefreshModal } from '../Teacher/PortalRefreshModal';
import { PrManagementSection } from './PrManagementSection';
import { AdminWebDevSection } from '../WebDev/Admin/AdminWebDevSection';
import { AdminSalesCrmSection } from './AdminSalesCrmSection';
import { HrPortalView } from '../Hr/HrPortalView';
import { OnboardEmployeeModal, ALL_ADMIN_PERMISSIONS } from './OnboardEmployeeModal';
import { 
  Calendar, Search, UserPlus, Trash2, Video, FileText, ShieldCheck, 
  Eye, MessageCircle, Clock, X, 
  Key, Lock, User as UserIcon, EyeOff, CheckCircle2, 
  Edit3, Link2, Layers, BookMarked, FolderPlus,
  Users, FileSpreadsheet, Database, Folder,
  ChevronDown, ChevronUp, Image as ImageIcon, MessageSquare,
  ArrowUp, ArrowDown, ArrowLeft, Sparkles, BookOpen, Grid, ChevronRight, Wallet, Mail,
  Shield, Check, Copy, Award, Code2, PhoneCall, GraduationCap, Loader2,
  Crown, UserX, Percent, AlertTriangle, CheckCheck, ExternalLink, ShieldAlert,
  Plus, RotateCcw
} from 'lucide-react';

interface AdminViewProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  onRefreshData?: () => void;
  refreshTrigger?: number;
  currentUser?: User;
}

export const AdminView: React.FC<AdminViewProps> = ({ 
  currentPage, 
  onPageChange, 
  onRefreshData,
  refreshTrigger,
  currentUser
}) => {
  const activeAdminUser = currentUser || StorageService.getCurrentUser() || ({
    id: 'u-admin',
    teacherId: 'ADMIN-01',
    username: 'admin',
    name: 'Academic Operations Admin',
    role: 'admin',
  } as User);
  const [teachers, setTeachers] = useState<User[]>(StorageService.getTeachers());
  const [allEmployees, setAllEmployees] = useState<User[]>(() => StorageService.getUsers());
  const [employeeRoleFilter, setEmployeeRoleFilter] = useState<'all' | 'teacher' | 'pr_module' | 'pr_head' | 'pr_intern' | 'web_developer' | 'sales' | 'hr' | 'admin' | 'offboarded'>('all');
  const [showAllPasswords, setShowAllPasswords] = useState<boolean>(true);
  const [expandedDashboardModules, setExpandedDashboardModules] = useState<Record<string, boolean>>({
    teacher_mod: true,
    pr_mod: false,
    sales_mod: false,
    webdev_mod: false,
    admin_mod: false,
  });
  const [expandedEmployeeCardIds, setExpandedEmployeeCardIds] = useState<Record<string, boolean>>({});
  const [expandAllEmployeeCards, setExpandAllEmployeeCards] = useState<boolean>(false);
  const [expandedEditSections, setExpandedEditSections] = useState<Record<string, boolean>>({
    credentials: true,
    profile: true,
    moduleSpecific: true,
  });
  const [showOnboardModal, setShowOnboardModal] = useState(false);
  const [onboardInitialData, setOnboardInitialData] = useState<Partial<User> | undefined>(undefined);

  // Employee Offboard / Delete Modal State
  const [employeeToOffboardOrDelete, setEmployeeToOffboardOrDelete] = useState<User | null>(null);
  const [offboardReason, setOffboardReason] = useState('Resigned / End of Tenure');
  const [offboardRemarks, setOffboardRemarks] = useState('');
  const [offboardActionType, setOffboardActionType] = useState<'offboard' | 'delete'>('delete');

  // PR Commission Settings Modal State
  const [adjustingPrUser, setAdjustingPrUser] = useState<User | null>(null);
  const [customActiveTier, setCustomActiveTier] = useState<'Silver' | 'Gold' | 'Premium'>('Silver');
  const [customSilverRate, setCustomSilverRate] = useState(3.3);
  const [customGoldRate, setCustomGoldRate] = useState(7.0);
  const [customPremiumRate, setCustomPremiumRate] = useState(12.0);
  const [customFlatOverride, setCustomFlatOverride] = useState<string>('');

  // Administrative Tier & Permissions Route Guard Checker
  const checkHasAdminPermission = (requiredPermission: AdminPermissionKey): boolean => {
    if (!activeAdminUser.adminTier || activeAdminUser.adminTier === 'super_admin') {
      return true;
    }
    if (Array.isArray(activeAdminUser.adminPermissions)) {
      return activeAdminUser.adminPermissions.includes(requiredPermission);
    }
    return true;
  };

  // High-Security Guard Component for Restricted Administrative Modules
  const AdminPermissionRestrictedCard: React.FC<{
    moduleName: string;
    requiredPermission: AdminPermissionKey;
  }> = ({ moduleName, requiredPermission }) => {
    const permMeta = ALL_ADMIN_PERMISSIONS.find((p) => p.key === requiredPermission);
    const tierName =
      activeAdminUser.adminTier === 'academic_admin' ? 'Academic Ops Admin' :
      activeAdminUser.adminTier === 'hr_admin' ? 'HR & Talent Admin' :
      activeAdminUser.adminTier === 'growth_admin' ? 'PR & Growth Admin' :
      activeAdminUser.adminTier === 'tech_admin' ? 'Tech Ops Admin' :
      'Restricted Administrator';

    return (
      <div className="min-h-[55vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center space-y-4 animate-in fade-in duration-150">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto shadow-inner">
            <Shield className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-mono text-[10px] font-bold uppercase tracking-wider">
              Access Restricted
            </div>
            <h3 className="text-lg font-black text-slate-100">
              {moduleName}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your assigned administrative tier (<strong className="text-slate-200">{tierName}</strong>) does not have authorization to view or edit this operational module.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl text-[11px] text-left space-y-1.5">
            <div className="text-slate-400 font-semibold">Required Privilege:</div>
            <div className="font-mono font-bold text-indigo-300 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
              {permMeta?.label || requiredPermission}
            </div>
            {permMeta?.desc && (
              <div className="text-[10px] text-slate-500">{permMeta.desc}</div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => onPageChange('admin_dashboard')}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-colors cursor-pointer"
            >
              Return to Dashboard
            </button>
            <button
              type="button"
              onClick={() => setShowAdminAccessGuide(true)}
              className="px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-bold rounded-xl border border-indigo-500/30 transition-colors cursor-pointer"
            >
              Permissions Matrix
            </button>
          </div>
        </div>
      </div>
    );
  };
  const [showAdminAccessGuide, setShowAdminAccessGuide] = useState(false);
  const [copiedEmployeeId, setCopiedEmployeeId] = useState<string | null>(null);
  const [revealedPasswordId, setRevealedPasswordId] = useState<string | null>(null);
  const [sendingWelcomeEmailId, setSendingWelcomeEmailId] = useState<string | null>(null);
  const [welcomeEmailToast, setWelcomeEmailToast] = useState<{ id: string; status: 'delivered' | 'simulated' | 'failed'; message: string } | null>(null);
  const [lectures, setLectures] = useState<Lecture[]>(StorageService.getLectures());
  const [assignedTopics, setAssignedTopics] = useState<AssignedTopic[]>(StorageService.getAssignedTopics());
  const [subjectReferences, setSubjectReferences] = useState<SubjectReference[]>(StorageService.getSubjectReferences());
  const [pptRequests, setPptRequests] = useState<PptRequest[]>(StorageService.getPptRequests());

  // PPT Request Fulfillment Modal State
  const [fulfillingRequest, setFulfillingRequest] = useState<PptRequest | null>(null);
  const [fulfillStatus, setFulfillStatus] = useState<PptRequestStatus>('completed');
  const [fulfillPptUrl, setFulfillPptUrl] = useState('');
  const [fulfillPdfUrl, setFulfillPdfUrl] = useState('');
  const [fulfillRemarks, setFulfillRemarks] = useState('');
  
  const [selectedLectureForPreview, setSelectedLectureForPreview] = useState<Lecture | null>(null);
  const [remarkingLectureId, setRemarkingLectureId] = useState<string | null>(null);
  const [remarkInput, setRemarkInput] = useState('');
  const [searchTeacherQuery, setSearchTeacherQuery] = useState('');
  const [searchLectureQuery, setSearchLectureQuery] = useState('');
  const [searchTopicQuery, setSearchTopicQuery] = useState('');
  const [adminInspectDailyLogsTeacherId, setAdminInspectDailyLogsTeacherId] = useState<string | null>(null);

  // Step-by-Step Subject & Unit Square Card Selection State for Admin Syllabus
  const [selectedSubjectAdminSyllabus, setSelectedSubjectAdminSyllabus] = useState<string | null>(null);
  const [selectedUnitAdminSyllabus, setSelectedUnitAdminSyllabus] = useState<string | null>(null);
  const [adminSyllabusViewMode, setAdminSyllabusViewMode] = useState<'cards' | 'flat'>('cards');
  const [adminTopicFilterTab, setAdminTopicFilterTab] = useState<'all' | 'pending_approval' | 'revision_requested' | 'approved' | 'completed'>('all');
  const [selectedTeacherAdminSyllabus, setSelectedTeacherAdminSyllabus] = useState<string>('all');

  // Unit-wise and Teacher-wise Lecture Organization filters
  const [selectedTeacherLectureFilter, setSelectedTeacherLectureFilter] = useState<string>('all');
  const [selectedUnitLectureFilter, setSelectedUnitLectureFilter] = useState<string>('all');
  const [collapsedTeacherIds, setCollapsedTeacherIds] = useState<Set<string>>(new Set());

  const toggleCollapseTeacher = (teacherId: string) => {
    setCollapsedTeacherIds((prev) => {
      const next = new Set(prev);
      if (next.has(teacherId)) next.delete(teacherId);
      else next.add(teacherId);
      return next;
    });
  };

  // Academic Directives & Teacher Acknowledgments Tracker State
  const [refreshCounter, setRefreshCounter] = useState(0);
  const [directiveFilter, setDirectiveFilter] = useState<'all' | 'acknowledged' | 'pending'>('all');
  const ackStats = useMemo(() => StorageService.getAdminRemarkAckStats(), [lectures, refreshCounter]);
  const allDirectives = useMemo(() => StorageService.getAllDirectivesWithLectures(), [lectures, refreshCounter]);
  
  const filteredDirectives = useMemo(() => {
    if (directiveFilter === 'acknowledged') return allDirectives.filter((d) => d.remark.isAcknowledged);
    if (directiveFilter === 'pending') return allDirectives.filter((d) => !d.remark.isAcknowledged);
    return allDirectives;
  }, [allDirectives, directiveFilter]);

  useEffect(() => {
    if (currentPage === 'admin_lectures' || currentPage === 'admin_dashboard') {
      StorageService.markAdminAcksAsRead();
    }
  }, [currentPage]);

  useEffect(() => {
    setTeachers(StorageService.getTeachers());
    setLectures(StorageService.getLectures());
    setAssignedTopics(StorageService.getAssignedTopics());
    setSubjectReferences(StorageService.getSubjectReferences());
    setPptRequests(StorageService.getPptRequests());
    setRefreshCounter((prev) => prev + 1);
  }, [refreshTrigger]);

  // Add Teacher Modal state with Credentials
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTeacherId, setNewTeacherId] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('teach123');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDept, setNewDept] = useState('Computer Science & Engg');
  const [newSubject, setNewSubject] = useState('Data Structures & Algorithms');
  const [newSubjects, setNewSubjects] = useState<string[]>(['Data Structures & Algorithms']);
  const [newCustomSubjectInput, setNewCustomSubjectInput] = useState('');
  const [newTargetMinutes, setNewTargetMinutes] = useState(120);
  const [newMaxDailyMinutes, setNewMaxDailyMinutes] = useState(240);
  const [newJoiningDate, setNewJoiningDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Edit Teacher Credentials Modal State
  const [editingTeacher, setEditingTeacher] = useState<User | null>(null);
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editSubjects, setEditSubjects] = useState<string[]>([]);
  const [editCustomSubjectInput, setEditCustomSubjectInput] = useState('');
  const [editTargetMinutes, setEditTargetMinutes] = useState(120);
  const [editMaxDailyMinutes, setEditMaxDailyMinutes] = useState(240);
  const [editJoiningDate, setEditJoiningDate] = useState('');
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [refreshingTeacher, setRefreshingTeacher] = useState<User | null>(null);

  // Subject helpers for Add Teacher Modal
  const handleAddNewSubject = (subjToAdd: string) => {
    const clean = subjToAdd.trim();
    if (!clean) return;
    if (!newSubjects.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      const updated = [...newSubjects, clean];
      setNewSubjects(updated);
      setNewSubject(updated[0]);
    }
    setNewCustomSubjectInput('');
  };

  const handleRemoveNewSubject = (subjToRemove: string) => {
    const updated = newSubjects.filter((s) => s.toLowerCase() !== subjToRemove.toLowerCase());
    setNewSubjects(updated);
    setNewSubject(updated[0] || '');
  };

  // Subject helpers for Edit Teacher Modal
  const handleAddEditSubject = (subjToAdd: string) => {
    const clean = subjToAdd.trim();
    if (!clean) return;
    if (!editSubjects.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      const updated = [...editSubjects, clean];
      setEditSubjects(updated);
      setEditSubject(updated[0]);
    }
    setEditCustomSubjectInput('');
  };

  const handleRemoveEditSubject = (subjToRemove: string) => {
    const updated = editSubjects.filter((s) => s.toLowerCase() !== subjToRemove.toLowerCase());
    setEditSubjects(updated);
    setEditSubject(updated[0] || '');
  };

  // Late Extensions Modal State
  const [showExtensionModal, setShowExtensionModal] = useState(false);
  

  // Day Off / Leave Modal State
  const [showDayOffModal, setShowDayOffModal] = useState(false);
  const [dayOffTeacherId, setDayOffTeacherId] = useState(teachers[0]?.teacherId || '');
  const [dayOffDate, setDayOffDate] = useState(new Date().toISOString().split('T')[0]);
  const [dayOffEndDate, setDayOffEndDate] = useState('');
  const [dayOffReason, setDayOffReason] = useState('Medical Leave');
  const [dayOffNotes, setDayOffNotes] = useState('');
  const [extTeacherId, setExtTeacherId] = useState('');
  const [extStartWindow, setExtStartWindow] = useState('');
  const [extEndWindow, setExtEndWindow] = useState('');
  const [extAllowedMinutes, setExtAllowedMinutes] = useState(60);
  const [extNotes, setExtNotes] = useState('');
  const [extTopicIds, setExtTopicIds] = useState<string[]>([]);

  const extBreakdown = useMemo(() => {
    if (!extTeacherId) return null;
    return StorageService.getTeacherExtensionBreakdown(extTeacherId);
  }, [extTeacherId, refreshCounter, refreshTrigger, lectures]);

  useEffect(() => {
    if (currentPage !== 'admin_extensions') return;
    if (teachers.length === 0) {
      alert('Please onboard faculty first.');
      onPageChange('admin_faculty');
      return;
    }
    const defaultTeacherId = extTeacherId || teachers[0].teacherId;
    const now = new Date();
    if (!extTeacherId) {
      setExtTeacherId(defaultTeacherId);
      const breakdown = StorageService.getTeacherExtensionBreakdown(defaultTeacherId);
      setExtAllowedMinutes(breakdown.suggestedExtensionMinutes);
      setExtTopicIds(breakdown.undeliveredTopics.map((t) => t.id));
    }
    if (!extStartWindow) {
      setExtStartWindow(new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
      setExtEndWindow(new Date(now.getTime() + 24 * 60 * 60 * 1000 - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
    }
    setShowExtensionModal(true);
  }, [currentPage, teachers]);

  // Standalone Assign Topic Modal State (Supports Comma Separated Topics)
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showReorderModal, setShowReorderModal] = useState(false);
  const [assignTeacherId, setAssignTeacherId] = useState(teachers[0]?.teacherId || '');
  const [assignSubject, setAssignSubject] = useState('');
  const [assignUnitNumber, setAssignUnitNumber] = useState('UNIT 1');
  const [assignTopicInput, setAssignTopicInput] = useState('');
  const [assignPriority, setAssignPriority] = useState<'high' | 'medium' | 'normal'>('high');
  const [assignNotes, setAssignNotes] = useState('');

  // Admin Credentials Modal State
  const [showAdminProfileModal, setShowAdminProfileModal] = useState(false);
  const [adminUsername, setAdminUsername] = useState('admin');
  const [adminPassword, setAdminPassword] = useState('admin123');
  const [adminName, setAdminName] = useState('Academic Operations Admin');
  const [adminEmail, setAdminEmail] = useState('admin@aew.com');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [showDbModal, setShowDbModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);

  // Subject Reference Modal State
  const [showSubjectRefModal, setShowSubjectRefModal] = useState(false);
  const [editingRefId, setEditingRefId] = useState<string | null>(null);
  const [refDepartment, setRefDepartment] = useState('Engineering');
  const [isCustomDept, setIsCustomDept] = useState(false);
  const [customDeptInput, setCustomDeptInput] = useState('');
  const [refSubjectName, setRefSubjectName] = useState('');
  const [isCustomSubject, setIsCustomSubject] = useState(false);
  const [customSubjectInput, setCustomSubjectInput] = useState('');
  const [refTitle, setRefTitle] = useState('Master Subject Syllabus & Standard Reference Notes');
  const [refUrl, setRefUrl] = useState('');
  const [refNotes, setRefNotes] = useState('');
  const [refResourceType, setRefResourceType] = useState<NonNullable<SubjectReference['resourceType']>>('pyq');
  const [refAssignedTeacherIds, setRefAssignedTeacherIds] = useState<string[]>([]);
  const [adminResourceDeptFilter, setAdminResourceDeptFilter] = useState<string>('all');

  // Canonical departments across the institution
  const canonicalDepartments = useMemo(() => {
    const depts = new Set<string>();
    teachers.forEach((t) => { if (t.department?.trim()) depts.add(t.department.trim()); });
    subjectReferences.forEach((r) => { if (r.department?.trim() && r.department.trim().toLowerCase() !== 'all' && r.department.trim().toLowerCase() !== 'general') depts.add(r.department.trim()); });
    if (depts.size === 0) {
      ['Computer Science & Engineering', 'Civil Engineering', 'Mechanical Engineering', 'Electronics & Communication', 'Applied Sciences', 'Management'].forEach((d) => depts.add(d));
    }
    return Array.from(depts).sort();
  }, [teachers, subjectReferences]);

  // Helper to get subjects specifically taught or referenced within a chosen department
  const getCanonicalSubjectsForDept = (dept: string): string[] => {
    const normDept = dept.trim().toLowerCase();
    const subjects = new Set<string>();
    teachers.forEach((t) => {
      if ((t.department || '').trim().toLowerCase() === normDept) {
        StorageService.getTeacherAssignedSubjects(t).forEach((s) => subjects.add(s));
      }
    });
    subjectReferences.forEach((r) => {
      if ((r.department || '').trim().toLowerCase() === normDept && r.subjectName?.trim()) {
        subjects.add(r.subjectName.trim());
      }
    });
    assignedTopics.forEach((top) => {
      const teacherMatch = teachers.find((t) => t.teacherId.toUpperCase() === top.teacherId.toUpperCase());
      if (teacherMatch && (teacherMatch.department || '').trim().toLowerCase() === normDept && top.subject?.trim()) {
        subjects.add(top.subject.trim());
      }
    });
    if (subjects.size === 0 || normDept === 'all' || normDept === 'general') {
      teachers.forEach((t) => {
        StorageService.getTeacherAssignedSubjects(t).forEach((s) => subjects.add(s));
      });
      subjectReferences.forEach((r) => { if (r.subjectName?.trim()) subjects.add(r.subjectName.trim()); });
    }
    return Array.from(subjects).sort();
  };

  // Master list of curriculum subjects available for multi-subject and custom selection
  const availableCurriculumSubjects = useMemo(() => {
    const set = new Set<string>();
    teachers.forEach((t) => {
      StorageService.getTeacherAssignedSubjects(t).forEach((s) => set.add(s));
    });
    subjectReferences.forEach((r) => {
      if (r.subjectName?.trim()) set.add(r.subjectName.trim());
    });
    assignedTopics.forEach((top) => {
      if (top.subject?.trim()) set.add(top.subject.trim());
    });
    [
      'Data Structures & Algorithms',
      'Operating Systems',
      'Database Management Systems',
      'Computer Networks',
      'Object Oriented Programming',
      'Artificial Intelligence & Machine Learning',
      'Software Engineering & System Design',
      'Theory of Computation & Automata',
      'Compiler Design',
      'Cloud Computing',
      'Web Development',
      'Cybersecurity & Cryptography',
      'Engineering Mathematics',
      'Thermodynamics & Heat Transfer',
      'Fluid Mechanics',
      'Strength of Materials & Solid Mechanics',
      'Structural Analysis',
      'Signals & Systems',
      'Digital Electronics & Microprocessors',
      'Electrical Machines & Power Systems',
      'Engineering Physics & Electromagnetics',
      'Engineering Chemistry & Materials',
      'Principles of Management',
    ].forEach((s) => set.add(s));
    return Array.from(set).sort();
  }, [teachers, subjectReferences, assignedTopics]);

  // Filtered Subject References by selected department in admin resources view
  const filteredAdminSubjectReferences = useMemo(() => {
    if (adminResourceDeptFilter === 'all') return subjectReferences;
    const normFilter = adminResourceDeptFilter.trim().toLowerCase();
    return subjectReferences.filter(
      (r) => (r.department || '').trim().toLowerCase() === normFilter
    );
  }, [subjectReferences, adminResourceDeptFilter]);

  // Subtopic Review & Approval Modal State
  const [reviewingTopic, setReviewingTopic] = useState<AssignedTopic | null>(null);
  const [reviewSubtopicItems, setReviewSubtopicItems] = useState<SubtopicItem[]>([]);
  const [reviewSubtopicInput, setReviewSubtopicInput] = useState('');
  const [revisionFeedback, setRevisionFeedback] = useState('');
  const [showRevisionInput, setShowRevisionInput] = useState(false);
  const [approvalComment, setApprovalComment] = useState('');
  const [reviewTopicTitleInput, setReviewTopicTitleInput] = useState('');

  // Parse comma-separated or newline-separated topics live for preview
  const parsedTopicList = useMemo(() => {
    return assignTopicInput
      .split(/,|\n/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
  }, [assignTopicInput]);




  const refreshState = () => {
    setTeachers(StorageService.getTeachers());
    setAllEmployees(StorageService.getUsers());
    setLectures(StorageService.getLectures());
    setAssignedTopics(StorageService.getAssignedTopics());
    setSubjectReferences(StorageService.getSubjectReferences());
    setPptRequests(StorageService.getPptRequests());
    if (onRefreshData) {
      onRefreshData();
    }
    setRefreshCounter((c) => c + 1);
  };

  useEffect(() => {
    refreshState();
  }, [refreshTrigger, currentPage]);

  useEffect(() => {
    const handleStorageChange = () => {
      refreshState();
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleStorageChange);
    window.addEventListener('aew_users_updated', handleStorageChange);
    window.addEventListener('aew_cloud_data_synced', handleStorageChange);
    window.addEventListener('aew_webdev_tasks_synced', handleStorageChange);
    const interval = setInterval(refreshState, 2500);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleStorageChange);
      window.removeEventListener('aew_users_updated', handleStorageChange);
      window.removeEventListener('aew_cloud_data_synced', handleStorageChange);
      window.removeEventListener('aew_webdev_tasks_synced', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const handleOpenFulfillModal = (req: PptRequest) => {
    setFulfillingRequest(req);
    setFulfillStatus(req.status);
    setFulfillPptUrl(req.completedPptUrl || '');
    setFulfillPdfUrl(req.completedPdfUrl || '');
    setFulfillRemarks(req.adminRemarks || 'Deck prepared and verified by AEW Content Studio in broadcast 16:9 widescreen format.');
  };

  const handleSaveFulfillment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fulfillingRequest) return;

    StorageService.updatePptRequest(fulfillingRequest.id, {
      status: fulfillStatus,
      completedPptUrl: fulfillPptUrl.trim() || undefined,
      completedPdfUrl: fulfillPdfUrl.trim() || undefined,
      adminRemarks: fulfillRemarks.trim() || undefined,
    });

    setFulfillingRequest(null);
    refreshState();
  };

  const handleUpdateTargetMinutes = (teacherId: string, deltaMinutes: number) => {
    const target = teachers.find((t) => t.teacherId === teacherId);
    if (!target) return;
    const current = target.dailyTargetMinutes || 120;
    const updatedMinutes = Math.max(15, current + deltaMinutes);
    StorageService.updateTeacherTargetMinutes(teacherId, updatedMinutes);
    refreshState();
  };

  // Onboard New Teacher + Credentials
  const handleAddTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newTeacherId.trim()) return;

    const generatedUsername = newUsername.trim().toLowerCase() || newTeacherId.trim().toLowerCase();
    const generatedPassword = newPassword.trim() || 'teach123';
    const destEmail = newEmail.trim() || `${newTeacherId.toLowerCase()}@aew.com`;

    const finalSubjects = newSubjects.length > 0 ? newSubjects : [newSubject.trim() || 'Engineering'];
    const primarySubject = finalSubjects[0];

    StorageService.addTeacher({
      teacherId: newTeacherId.trim().toUpperCase(),
      username: generatedUsername,
      password: generatedPassword,
      name: newName.trim(),
      email: destEmail,
      department: newDept.trim() || 'Engineering',
      subject: primarySubject,
      subjects: finalSubjects,
      dailyTargetMinutes: newTargetMinutes || 120,
      maxDailyMinutes: newMaxDailyMinutes || 240,
      joiningDate: newJoiningDate || new Date().toISOString().split('T')[0],
    });

    // Automatically send welcome mail with credentials
    notificationService.notifyEmployeeWelcome({
      employeeEmail: destEmail,
      employeeName: newName.trim(),
      employeeId: newTeacherId.trim().toUpperCase(),
      role: 'teacher',
      department: newDept.trim() || 'Engineering',
      subject: finalSubjects.join(', '),
      username: generatedUsername,
      password: generatedPassword,
      joiningDate: newJoiningDate || new Date().toISOString().split('T')[0],
    }).catch(console.warn);

    setShowAddModal(false);
    setNewName('');
    setNewUsername('');
    setNewPassword('teach123');
    setNewSubject('Data Structures & Algorithms');
    setNewSubjects(['Data Structures & Algorithms']);
    setNewCustomSubjectInput('');
    setNewTargetMinutes(120);
    setNewMaxDailyMinutes(240);
    setNewJoiningDate(new Date().toISOString().split('T')[0]);
    refreshState();
  };

  // Open Edit Credentials Modal for any employee / teacher
  const handleOpenEditTeacher = (t: User) => {
    setEditingTeacher(t);
    setEditUsername(t.username || t.teacherId.toLowerCase());
    setEditPassword(StorageService.getReadablePassword(t));
    setEditName(t.name);
    setEditEmail(t.email);
    setEditDept(t.department);
    const existingSubs = StorageService.getTeacherAssignedSubjects(t);
    const resolvedSubs = existingSubs.length > 0 ? existingSubs : (t.subject ? [t.subject] : []);
    setEditSubjects(resolvedSubs);
    setEditSubject(resolvedSubs[0] || t.subject || '');
    setEditCustomSubjectInput('');
    setEditTargetMinutes(t.dailyTargetMinutes || 120);
    setEditMaxDailyMinutes(t.maxDailyMinutes || (t.dailyTargetMinutes ? t.dailyTargetMinutes * 2 : 240));
    setEditJoiningDate(t.joiningDate || t.firstLoginDate || '2026-08-25');
    setShowEditPassword(true);
  };

  // Save Updated Credentials
  const handleSaveEditTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;

    const isTeacherRole = editingTeacher.role === 'teacher';
    const finalSubjects = isTeacherRole
      ? (editSubjects.length > 0 ? editSubjects : [editSubject.trim() || 'Engineering'])
      : [editSubject.trim() || editingTeacher.subject || 'General'];
    const primarySubject = finalSubjects[0];

    const updates: Partial<User> = {
      name: editName.trim(),
      username: editUsername.trim().toLowerCase(),
      email: editEmail.trim(),
      department: editDept.trim(),
      subject: primarySubject,
      ...(isTeacherRole ? {
        subjects: finalSubjects,
        dailyTargetMinutes: editTargetMinutes || 120,
        maxDailyMinutes: editMaxDailyMinutes || 240,
      } : {}),
      joiningDate: editJoiningDate || undefined,
    };
    if (editPassword.trim()) {
      updates.password = editPassword.trim();
      updates.plainPassword = editPassword.trim();
    }

    StorageService.updateUser(editingTeacher.id, updates);

    setEditingTeacher(null);
    refreshState();
  };

  // Open Admin Credentials Modal
  const handleOpenAdminProfileModal = () => {
    const adminUser = StorageService.getUsers().find((u) => u.role === 'admin') || StorageService.getCurrentUser();
    if (adminUser) {
      setAdminUsername(adminUser.username || 'admin');
      setAdminPassword(StorageService.getReadablePassword(adminUser));
      setAdminName(adminUser.name || 'Academic Operations Admin');
      setAdminEmail(adminUser.email || 'admin@aew.com');
    }
    setShowAdminPassword(true);
    setShowAdminProfileModal(true);
  };

  // Save Admin Credentials
  const handleSaveAdminProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUsername.trim()) {
      alert('Username cannot be empty.');
      return;
    }

    StorageService.updateAdminCredentials({
      username: adminUsername.trim(),
      password: adminPassword.trim() || undefined,
      name: adminName.trim(),
      email: adminEmail.trim(),
    });

    setShowAdminProfileModal(false);
    alert('✓ Admin login credentials updated successfully! You can now log in with these new credentials.');
    refreshState();
  };

  // Admin Assigns Topics (Supports Multiple Comma-Separated Topics)
  const handleAssignTopicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedTopicList.length === 0 || !assignTeacherId) return;

    const targetTeacher = teachers.find((t) => t.teacherId === assignTeacherId);
    if (!targetTeacher) {
      alert('Selected teacher does not exist in the faculty roster. Please select a valid teacher.');
      return;
    }

    const teacherSubjects = StorageService.getTeacherAssignedSubjects(targetTeacher);
    const chosenSubject = assignSubject.trim() || teacherSubjects[0] || targetTeacher.subject || 'Engineering';

    StorageService.addMultipleAssignedTopics(parsedTopicList, {
      teacherId: assignTeacherId,
      subject: chosenSubject,
      unitNumber: assignUnitNumber.trim() || 'UNIT 1',
      priority: assignPriority,
      notes: assignNotes.trim() || undefined,
    });

    setShowAssignModal(false);
    setAssignTopicInput('');
    setAssignNotes('');
    refreshState();
  };

  // Open Add / Edit Subject Reference Modal
  const handleOpenSubjectRefModal = (existingRef?: SubjectReference) => {
    if (existingRef) {
      setEditingRefId(existingRef.id);
      const isCustomD = existingRef.department ? !canonicalDepartments.includes(existingRef.department) && existingRef.department !== 'General' : false;
      setIsCustomDept(isCustomD);
      setCustomDeptInput(isCustomD ? (existingRef.department || '') : '');
      setRefDepartment(isCustomD ? 'custom' : (existingRef.department || 'General'));

      const deptSubjects = getCanonicalSubjectsForDept(existingRef.department || 'General');
      const isCustomS = !deptSubjects.includes(existingRef.subjectName);
      setIsCustomSubject(isCustomS);
      setCustomSubjectInput(isCustomS ? existingRef.subjectName : '');
      setRefSubjectName(isCustomS ? 'custom' : existingRef.subjectName);

      setRefTitle(existingRef.title);
      setRefUrl(existingRef.referenceUrl);
      setRefNotes(existingRef.notes || '');
      setRefResourceType(existingRef.resourceType || 'pyq');
      setRefAssignedTeacherIds(existingRef.assignedTeacherIds ? [...existingRef.assignedTeacherIds] : []);
    } else {
      setEditingRefId(null);
      const defaultDept = canonicalDepartments[0] || 'General';
      setRefDepartment(defaultDept);
      setIsCustomDept(false);
      setCustomDeptInput('');

      const deptSubjects = getCanonicalSubjectsForDept(defaultDept);
      const defaultSubj = deptSubjects[0] || '';
      setRefSubjectName(defaultSubj);
      setIsCustomSubject(false);
      setCustomSubjectInput('');

      setRefTitle('Previous Year Questions (PYQ) Bank');
      setRefUrl('');
      setRefNotes('');
      setRefResourceType('pyq');
      setRefAssignedTeacherIds([]);
    }
    setShowSubjectRefModal(true);
  };

  // Admin Adds/Updates Subject-Level Reference Material / PYQ with explicit teacher access
  const handleSubjectRefSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedDept = isCustomDept ? customDeptInput.trim() : (refDepartment === 'custom' ? customDeptInput.trim() : refDepartment.trim());
    const resolvedSubject = isCustomSubject ? customSubjectInput.trim() : (refSubjectName === 'custom' ? customSubjectInput.trim() : refSubjectName.trim());

    if (!resolvedSubject) {
      alert('Please provide a valid Subject Name.');
      return;
    }
    if (!refUrl.trim()) {
      alert('Please provide a Google Drive or document reference URL.');
      return;
    }

    StorageService.addOrUpdateSubjectReference({
      id: editingRefId || undefined,
      subjectName: resolvedSubject,
      department: resolvedDept || 'General',
      title: refTitle.trim() || 'PYQ & Reference Material',
      referenceUrl: refUrl.trim(),
      notes: refNotes.trim() || undefined,
      resourceType: refResourceType,
      assignedTeacherIds: refAssignedTeacherIds,
    });

    setShowSubjectRefModal(false);
    setEditingRefId(null);
    setRefSubjectName('');
    setRefUrl('');
    setRefNotes('');
    setRefAssignedTeacherIds([]);
    refreshState();
  };

  const handleRemoveSubjectRef = (id: string) => {
    if (window.confirm('Remove this subject reference material?')) {
      StorageService.removeSubjectReference(id);
      refreshState();
    }
  };

  // Open Review Subtopics Modal
  const handleOpenReviewModal = (topic: AssignedTopic) => {
    setReviewingTopic(topic);
    
    let items: SubtopicItem[] = [];
    if (topic.subtopicItems && topic.subtopicItems.length > 0) {
      items = topic.subtopicItems.map((item) => ({ ...item }));
    } else {
      const names = (topic.subtopicsApprovalState === 'approved' && topic.subtopics && topic.subtopics.length > 0)
        ? topic.subtopics
        : (topic.proposedSubtopics && topic.proposedSubtopics.length > 0)
        ? topic.proposedSubtopics
        : topic.subtopics || [];

      items = names.map((name, idx) => ({
        id: `sub-rev-${idx}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: name.trim(),
        status: 'pending',
      }));
    }

    setReviewSubtopicItems(items);
    setReviewSubtopicInput('');
    setRevisionFeedback('');
    setApprovalComment(topic.adminApprovalComment || '');
    setReviewTopicTitleInput(topic.topicTitle || '');
    setShowRevisionInput(false);
  };

  // Add tag in review modal
  const handleAddReviewItem = () => {
    const raw = reviewSubtopicInput.trim();
    if (!raw || !reviewingTopic) return;

    const names = raw.split(',').map((s) => s.trim()).filter((s) => s.length > 0);
    setReviewSubtopicItems((prev) => {
      const updated = [...prev];
      names.forEach((name, i) => {
        updated.push({
          id: `sub-rev-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 4)}`,
          name,
          status: 'pending',
        });
      });
      return updated;
    });

    setReviewSubtopicInput('');
  };

  const handleUpdateSubtopicName = (index: number, newName: string) => {
    setReviewSubtopicItems((prev) => {
      const updated = [...prev];
      if (updated[index]) {
        updated[index] = {
          ...updated[index],
          name: newName,
        };
      }
      return updated;
    });
  };

  const handleRemoveReviewItem = (index: number) => {
    setReviewSubtopicItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMoveSubtopicUp = (index: number) => {
    if (index <= 0) return;
    setReviewSubtopicItems((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
      return updated;
    });
  };

  const handleMoveSubtopicDown = (index: number) => {
    setReviewSubtopicItems((prev) => {
      if (index >= prev.length - 1) return prev;
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
      return updated;
    });
  };

  const handleJumpSubtopic = (currentIndex: number, newIndex: number) => {
    setReviewSubtopicItems((prev) => {
      const updated = [...prev];
      if (newIndex < 0 || newIndex >= updated.length || currentIndex === newIndex) return updated;
      const [item] = updated.splice(currentIndex, 1);
      updated.splice(newIndex, 0, item);
      return updated;
    });
  };

  const handleSaveClick = () => {
    if (!reviewingTopic) return;
    const itemsToSave = reviewSubtopicItems.filter((item) => item.name && item.name.trim().length > 0);
    const comment = approvalComment;
    const titleToSave = reviewTopicTitleInput;

    if (reviewingTopic.subtopicsApprovalState === 'approved') {
      const updatedTopic = StorageService.updateTopicAndSubtopics(
        reviewingTopic.id,
        titleToSave,
        itemsToSave,
        comment
      );
      if (updatedTopic) {
        setAssignedTopics((prev) => prev.map((t) => (t.id === reviewingTopic.id ? updatedTopic : t)));
      }
      setReviewingTopic(null);
      setApprovalComment('');
      refreshState();
    } else {
      handleDirectApprove(reviewingTopic.id, reviewSubtopicItems, approvalComment);
    }
  };

  // Direct 1-Click Approve Subtopics (with optional comment/guidelines)
  const handleDirectApprove = (topicId: string, customItems?: SubtopicItem[], customComment?: string, customTopicTitle?: string) => {
    const itemsToSave = (customItems !== undefined ? customItems : reviewSubtopicItems).filter((item) => item.name && item.name.trim().length > 0);
    const names = itemsToSave.map((c) => c.name.trim());
    const comment = customComment !== undefined ? customComment : approvalComment;
    const titleToSave = customTopicTitle !== undefined ? customTopicTitle : reviewTopicTitleInput;
    
    const updatedTopic = StorageService.approveSubtopics(topicId, names, itemsToSave, comment, titleToSave);
    if (updatedTopic) {
      setAssignedTopics((prev) => prev.map((t) => (t.id === topicId ? updatedTopic : t)));
    }
    setReviewingTopic(null);
    setApprovalComment('');
    refreshState();
  };

  // Request Revision with Admin feedback
  const handleRequestRevisionSubmit = () => {
    if (!reviewingTopic || !revisionFeedback.trim()) {
      alert('Please enter feedback notes for the teacher explaining what to revise.');
      return;
    }
    StorageService.requestSubtopicsRevision(reviewingTopic.id, revisionFeedback.trim());
    setReviewingTopic(null);
    refreshState();
  };

  // Open Offboard or Delete modal
  const handleOpenOffboardOrDelete = (emp: User, defaultAction: 'offboard' | 'delete' = 'delete') => {
    setEmployeeToOffboardOrDelete(emp);
    setOffboardActionType(defaultAction);
    setOffboardReason(emp.offboardReason || 'Resigned / End of Tenure');
    setOffboardRemarks(emp.offboardRemarks || '');
  };

  // Confirm Offboard or Delete
  const handleConfirmOffboardOrDelete = () => {
    if (!employeeToOffboardOrDelete) return;
    const targetName = employeeToOffboardOrDelete.name;
    const targetTid = employeeToOffboardOrDelete.teacherId || employeeToOffboardOrDelete.id;

    if (offboardActionType === 'offboard') {
      const res = StorageService.offboardEmployee(
        targetTid,
        offboardReason,
        offboardRemarks
      );
      if (!res.success) {
        alert(res.error || 'Failed to offboard employee.');
        return;
      }
      setEmployeeToOffboardOrDelete(null);
      refreshState();
    } else {
      // Permanent Delete
      const res = StorageService.deleteEmployee(targetTid);
      if (!res.success) {
        alert(res.error || `Failed to delete ${targetName}.`);
        return;
      }
      setEmployeeToOffboardOrDelete(null);
      refreshState();
    }
  };

  // Reactivate an offboarded employee
  const handleReactivateEmployee = (emp: User) => {
    if (window.confirm(`Reactivate employee ${emp.name} (${emp.teacherId})? This will restore portal login access.`)) {
      const res = StorageService.reactivateEmployee(emp.teacherId);
      if (!res.success) {
        alert(res.error || 'Failed to reactivate employee.');
        return;
      }
      refreshState();
      alert(`✓ ${emp.name} (${emp.teacherId}) has been reactivated successfully.`);
    }
  };

  // Open PR Tier Commission modal
  const handleOpenAdjustPrCommission = (emp: User) => {
    setAdjustingPrUser(emp);
    setCustomActiveTier(emp.prTier || 'Silver');
    setCustomSilverRate(emp.prCustomTierPercentages?.Silver ?? 3.3);
    setCustomGoldRate(emp.prCustomTierPercentages?.Gold ?? 7.0);
    setCustomPremiumRate(emp.prCustomTierPercentages?.Premium ?? 12.0);
    setCustomFlatOverride(emp.prCustomCommissionRate !== undefined ? String(emp.prCustomCommissionRate) : '');
  };

  // Save PR Tier Commission Settings
  const handleSavePrCommissionSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingPrUser) return;

    const flatVal = customFlatOverride.trim() ? parseFloat(customFlatOverride) : undefined;
    const settings = {
      prTier: customActiveTier,
      customTierPercentages: {
        Silver: !isNaN(Number(customSilverRate)) ? Math.max(0, Number(customSilverRate)) : 3.3,
        Gold: !isNaN(Number(customGoldRate)) ? Math.max(0, Number(customGoldRate)) : 7.0,
        Premium: !isNaN(Number(customPremiumRate)) ? Math.max(0, Number(customPremiumRate)) : 12.0,
      },
      customCommissionRate: (flatVal !== undefined && !isNaN(flatVal) && flatVal > 0) ? flatVal : undefined,
    };

    StorageService.updatePrEmployeeCommissionSettings(adjustingPrUser.teacherId, settings);
    setAdjustingPrUser(null);
    refreshState();
    alert(`✓ PR commission settings & tier updated for ${adjustingPrUser.name}!`);
  };


  const handleRemoveTopic = (topicId: string) => {
    if (window.confirm('Delete this assigned topic?')) {
      StorageService.removeAssignedTopic(topicId);
      refreshState();
    }
  };

  const handleSendAdminRemark = (lectureId: string) => {
    if (!remarkInput.trim()) return;
    StorageService.addAdminRemark(lectureId, remarkInput.trim());
    setRemarkingLectureId(null);
    setRemarkInput('');
    refreshState();
  };

  // Helper function to resolve unit name for any lecture
  const resolveLectureUnit = (lec: Lecture, topics: AssignedTopic[]): string => {
    if (lec.unitNumber && lec.unitNumber.trim()) {
      return lec.unitNumber.trim().toUpperCase();
    }
    if (lec.assignedTopicId) {
      const matchedTopic = topics.find((t) => t.id === lec.assignedTopicId);
      if (matchedTopic?.unitNumber && matchedTopic.unitNumber.trim()) {
        return matchedTopic.unitNumber.trim().toUpperCase();
      }
    }
    const matchedByTitle = topics.find(
      (t) =>
        t.teacherId.toUpperCase() === lec.teacherId.toUpperCase() &&
        t.topicTitle.toLowerCase() === lec.primaryTopic.toLowerCase()
    );
    if (matchedByTitle?.unitNumber && matchedByTitle.unitNumber.trim()) {
      return matchedByTitle.unitNumber.trim().toUpperCase();
    }

    const combined = `${lec.title} ${lec.primaryTopic}`;
    const match = combined.match(/\b(UNIT|MODULE)\s*([0-9IVX]+)/i);
    if (match) {
      return `UNIT ${match[2].toUpperCase()}`;
    }

    return 'UNASSIGNED';
  };

  // Distinct list of available units — scoped to the active teacher filter
  const allAvailableUnits = useMemo(() => {
    const unitSet = new Set<string>();
    const scopedLectures = selectedTeacherLectureFilter !== 'all'
      ? lectures.filter((l) => l.teacherId.toUpperCase() === selectedTeacherLectureFilter.toUpperCase())
      : lectures;
    scopedLectures.forEach((l) => {
      unitSet.add(resolveLectureUnit(l, assignedTopics));
    });
    // Only include syllabus units in "all teachers" view (keeps unit bar focused)
    if (selectedTeacherLectureFilter === 'all') {
      assignedTopics.forEach((t) => {
        if (t.unitNumber) unitSet.add(t.unitNumber.trim().toUpperCase());
      });
    } else {
      // Scope syllabus units to selected teacher
      assignedTopics.filter((t) => t.teacherId.toUpperCase() === selectedTeacherLectureFilter.toUpperCase()).forEach((t) => {
        if (t.unitNumber) unitSet.add(t.unitNumber.trim().toUpperCase());
      });
    }
    const arr = Array.from(unitSet);
    const num = (s: string) => parseInt(s.replace(/[^0-9]/g, ''), 10);
    return arr.sort((a, b) => {
      const na = num(a);
      const nb = num(b);
      if (!isNaN(na) && !isNaN(nb)) return na - nb;
      return a.localeCompare(b);
    });
  }, [lectures, assignedTopics, selectedTeacherLectureFilter]);

  // Hierarchically group lectures by Teacher -> then Unit-wise
  const teacherOrganizedLectures = useMemo(() => {
    const q = searchLectureQuery.toLowerCase().trim();

    // 1. First filter lectures by query
    let filtered = lectures;
    if (q) {
      filtered = filtered.filter((l) => {
        const u = resolveLectureUnit(l, assignedTopics).toLowerCase();
        return (
          (l.title || '').toLowerCase().includes(q) ||
          (l.teacherName || '').toLowerCase().includes(q) ||
          (l.teacherId || '').toLowerCase().includes(q) ||
          (l.subject || '').toLowerCase().includes(q) ||
          (l.primaryTopic || '').toLowerCase().includes(q) ||
          u.includes(q) ||
          (l.subtopics || []).some((st) => (st || '').toLowerCase().includes(q))
        );
      });
    }

    // 2. Filter by teacher if selected
    if (selectedTeacherLectureFilter !== 'all') {
      filtered = filtered.filter(
        (l) => l.teacherId.toUpperCase() === selectedTeacherLectureFilter.toUpperCase()
      );
    }

    // 3. Filter by unit if selected
    if (selectedUnitLectureFilter !== 'all') {
      filtered = filtered.filter(
        (l) => resolveLectureUnit(l, assignedTopics) === selectedUnitLectureFilter
      );
    }

    // 4. Group by Teacher
    const teacherMap = new Map<
      string,
      {
        teacherId: string;
        teacherName: string;
        department: string;
        subject: string;
        totalLectures: number;
        totalDuration: number;
        unitMap: Map<string, { unitName: string; lectures: Lecture[]; totalDuration: number }>;
      }
    >();

    // If teacher filter is set, seed matching teacher
    teachers.forEach((t) => {
      if (selectedTeacherLectureFilter === 'all' || selectedTeacherLectureFilter.toUpperCase() === t.teacherId.toUpperCase()) {
        teacherMap.set(t.teacherId.toUpperCase(), {
          teacherId: t.teacherId,
          teacherName: t.name,
          department: t.department,
          subject: t.subject,
          totalLectures: 0,
          totalDuration: 0,
          unitMap: new Map(),
        });
      }
    });

    // Populate with filtered lectures
    filtered.forEach((lec) => {
      const cleanTId = lec.teacherId.toUpperCase();
      if (!teacherMap.has(cleanTId)) {
        const teacherObj = teachers.find((t) => t.teacherId.toUpperCase() === cleanTId);
        teacherMap.set(cleanTId, {
          teacherId: lec.teacherId,
          teacherName: teacherObj?.name || lec.teacherName,
          department: teacherObj?.department || lec.department,
          subject: teacherObj?.subject || lec.subject,
          totalLectures: 0,
          totalDuration: 0,
          unitMap: new Map(),
        });
      }

      const tData = teacherMap.get(cleanTId)!;
      tData.totalLectures += 1;
      tData.totalDuration += (lec.durationMinutes || 45);

      const unitName = resolveLectureUnit(lec, assignedTopics);
      if (!tData.unitMap.has(unitName)) {
        tData.unitMap.set(unitName, {
          unitName,
          lectures: [],
          totalDuration: 0,
        });
      }

      const uData = tData.unitMap.get(unitName)!;
      uData.lectures.push(lec);
      uData.totalDuration += (lec.durationMinutes || 45);
    });

    // Natural sort helper for Units
    const sortUnits = (a: string, b: string) => {
      const numA = parseInt(a.replace(/[^0-9]/g, ''), 10);
      const numB = parseInt(b.replace(/[^0-9]/g, ''), 10);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.localeCompare(b);
    };

    // Convert map to array and filter
    return Array.from(teacherMap.values())
      .filter((t) => {
        if (selectedTeacherLectureFilter !== 'all') {
          return true; // Show specifically selected teacher
        }
        // In "All Faculty" view, only display teachers who have delivered lectures
        return t.totalLectures > 0;
      })
      .map((t) => {
        const unitsArray = Array.from(t.unitMap.values()).sort((a, b) => sortUnits(a.unitName, b.unitName));
        unitsArray.forEach((u) => {
          u.lectures.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        });
        return {
          teacherId: t.teacherId,
          teacherName: t.teacherName,
          department: t.department,
          subject: t.subject,
          totalLectures: t.totalLectures,
          totalDuration: t.totalDuration,
          units: unitsArray,
        };
      });
  }, [lectures, assignedTopics, teachers, searchLectureQuery, selectedTeacherLectureFilter, selectedUnitLectureFilter]);

  // Available Subjects for Admin Syllabus Square Cards
  const adminAvailableSubjects = useMemo(() => {
    const subjectsMap = new Map<string, {
      name: string;
      department: string;
      topics: AssignedTopic[];
      units: string[];
      teachers: Set<string>;
      pendingApprovalCount: number;
      revisionCount: number;
      approvedCount: number;
      completedCount: number;
    }>();

    // From subject references
    subjectReferences.forEach((ref) => {
      const sKey = ref.subjectName.trim().toUpperCase();
      if (!subjectsMap.has(sKey)) {
        subjectsMap.set(sKey, {
          name: ref.subjectName.trim(),
          department: ref.department || 'Academic Curriculum',
          topics: [],
          units: [],
          teachers: new Set(),
          pendingApprovalCount: 0,
          revisionCount: 0,
          approvedCount: 0,
          completedCount: 0,
        });
      }
    });

    // From teachers
    teachers.forEach((t) => {
      if (t.subject) {
        const sKey = t.subject.trim().toUpperCase();
        if (!subjectsMap.has(sKey)) {
          subjectsMap.set(sKey, {
            name: t.subject.trim(),
            department: t.department || 'Academic Curriculum',
            topics: [],
            units: [],
            teachers: new Set(),
            pendingApprovalCount: 0,
            revisionCount: 0,
            approvedCount: 0,
            completedCount: 0,
          });
        }
        subjectsMap.get(sKey)!.teachers.add(t.name);
      }
    });

    // From assigned topics
    assignedTopics.forEach((topic) => {
      const sName = topic.subject?.trim() || 'General';
      const sKey = sName.toUpperCase();
      const targetTeacher = teachers.find((t) => t.teacherId.toUpperCase() === topic.teacherId.toUpperCase());
      
      if (!subjectsMap.has(sKey)) {
        subjectsMap.set(sKey, {
          name: sName,
          department: targetTeacher?.department || 'Academic Curriculum',
          topics: [],
          units: [],
          teachers: new Set(),
          pendingApprovalCount: 0,
          revisionCount: 0,
          approvedCount: 0,
          completedCount: 0,
        });
      }

      const item = subjectsMap.get(sKey)!;
      item.topics.push(topic);
      if (targetTeacher?.name) item.teachers.add(targetTeacher.name);
      else if (topic.teacherId) item.teachers.add(topic.teacherId);
      
      const uName = (topic.unitNumber || 'UNIT 1').trim().toUpperCase();
      if (!item.units.includes(uName)) {
        item.units.push(uName);
      }

      const approvalState = topic.subtopicsApprovalState || 'pending_teacher_input';
      if (topic.status === 'completed') item.completedCount++;
      else if (approvalState === 'approved') item.approvedCount++;
      else if (approvalState === 'revision_requested') item.revisionCount++;
      else if (approvalState === 'pending_admin_approval') item.pendingApprovalCount++;
    });

    return Array.from(subjectsMap.values()).sort((a, b) => b.topics.length - a.topics.length);
  }, [assignedTopics, subjectReferences, teachers]);

  // Available Units for Selected Subject in Admin Syllabus
  const adminAvailableUnitsForSubject = useMemo(() => {
    let relevantTopics = assignedTopics;
    if (selectedSubjectAdminSyllabus && selectedSubjectAdminSyllabus !== 'all') {
      relevantTopics = assignedTopics.filter(
        (t) => (t.subject || '').trim().toUpperCase() === selectedSubjectAdminSyllabus.trim().toUpperCase()
      );
    }

    const unitsMap = new Map<string, {
      unitName: string;
      topics: AssignedTopic[];
      teachers: Set<string>;
      pendingApprovalCount: number;
      revisionCount: number;
      approvedCount: number;
      completedCount: number;
    }>();

    // Seed default units if empty
    if (relevantTopics.length === 0) {
      ['UNIT 1', 'UNIT 2', 'UNIT 3'].forEach((u) => {
        unitsMap.set(u, {
          unitName: u,
          topics: [],
          teachers: new Set(),
          pendingApprovalCount: 0,
          revisionCount: 0,
          approvedCount: 0,
          completedCount: 0,
        });
      });
    }

    relevantTopics.forEach((topic) => {
      const uName = (topic.unitNumber || 'UNIT 1').trim();
      const uKey = uName.toUpperCase();
      const targetTeacher = teachers.find((t) => t.teacherId.toUpperCase() === topic.teacherId.toUpperCase());
      
      if (!unitsMap.has(uKey)) {
        unitsMap.set(uKey, {
          unitName: uName,
          topics: [],
          teachers: new Set(),
          pendingApprovalCount: 0,
          revisionCount: 0,
          approvedCount: 0,
          completedCount: 0,
        });
      }

      const item = unitsMap.get(uKey)!;
      item.topics.push(topic);
      if (targetTeacher?.name) item.teachers.add(targetTeacher.name);
      else if (topic.teacherId) item.teachers.add(topic.teacherId);
      
      const approvalState = topic.subtopicsApprovalState || 'pending_teacher_input';
      if (topic.status === 'completed') item.completedCount++;
      else if (approvalState === 'approved') item.approvedCount++;
      else if (approvalState === 'revision_requested') item.revisionCount++;
      else if (approvalState === 'pending_admin_approval') item.pendingApprovalCount++;
    });

    const sortUnits = (a: string, b: string) => {
      const numA = parseInt(a.replace(/[^0-9]/g, ''), 10);
      const numB = parseInt(b.replace(/[^0-9]/g, ''), 10);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.localeCompare(b);
    };

    return Array.from(unitsMap.values()).sort((a, b) => sortUnits(a.unitName, b.unitName));
  }, [assignedTopics, selectedSubjectAdminSyllabus, teachers]);

  const filteredAssignedTopics = useMemo(() => {
    return assignedTopics.filter((topic) => {
      // Subject filter
      if (selectedSubjectAdminSyllabus && selectedSubjectAdminSyllabus !== 'all') {
        if ((topic.subject || '').trim().toUpperCase() !== selectedSubjectAdminSyllabus.trim().toUpperCase()) {
          return false;
        }
      }

      // Unit filter
      if (selectedUnitAdminSyllabus && selectedUnitAdminSyllabus !== 'all') {
        if ((topic.unitNumber || 'UNIT 1').trim().toUpperCase() !== selectedUnitAdminSyllabus.trim().toUpperCase()) {
          return false;
        }
      }

      // Teacher filter
      if (selectedTeacherAdminSyllabus && selectedTeacherAdminSyllabus !== 'all') {
        if ((topic.teacherId || '').trim().toUpperCase() !== selectedTeacherAdminSyllabus.trim().toUpperCase()) {
          return false;
        }
      }

      // Status filter
      const approvalState = topic.subtopicsApprovalState || 'pending_teacher_input';
      if (adminTopicFilterTab === 'pending_approval' && approvalState !== 'pending_admin_approval') return false;
      if (adminTopicFilterTab === 'revision_requested' && approvalState !== 'revision_requested') return false;
      if (adminTopicFilterTab === 'approved' && (approvalState !== 'approved' || topic.status === 'completed')) return false;
      if (adminTopicFilterTab === 'completed' && topic.status !== 'completed') return false;

      // Query filter
      const q = searchTopicQuery.toLowerCase().trim();
      if (!q) return true;

      const targetTeacher = teachers.find((t) => t.teacherId.toUpperCase() === topic.teacherId.toUpperCase());
      const matchesTitle = (topic.topicTitle || '').toLowerCase().includes(q);
      const matchesTeacher = (topic.teacherId || '').toLowerCase().includes(q) || (targetTeacher?.name || '').toLowerCase().includes(q);
      const matchesSubject = (topic.subject || '').toLowerCase().includes(q);
      const matchesUnit = (topic.unitNumber || '').toLowerCase().includes(q);
      const matchesSubtopics = topic.subtopics?.some((st) => (st || '').toLowerCase().includes(q)) ||
        topic.proposedSubtopics?.some((st) => (st || '').toLowerCase().includes(q));

      return matchesTitle || matchesTeacher || matchesSubject || matchesUnit || !!matchesSubtopics;
    });
  }, [assignedTopics, selectedSubjectAdminSyllabus, selectedUnitAdminSyllabus, adminTopicFilterTab, selectedTeacherAdminSyllabus, searchTopicQuery, teachers]);

  const pendingApprovalTopics = assignedTopics.filter(
    (t) => t.subtopicsApprovalState === 'pending_admin_approval'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-8 animate-in fade-in duration-200">
      
      {/* PAGE 1: 🏠 OVERVIEW DASHBOARD */}
      {(currentPage === 'admin_dashboard' || currentPage === 'admin_extensions' || !currentPage) && (
        <div className="space-y-8">
          {/* HERO BANNER */}
          <div className="bg-gradient-to-r from-slate-900 via-purple-950/50 to-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
            <div className="relative z-10 space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-400" /> Admin Operations
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300">
                  Operations & Faculty Management
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-100 tracking-tight">
                Academic Administration Center
              </h2>
              <p className="text-xs md:text-sm text-slate-400 font-medium max-w-xl">
                Manage syllabus topics, set individual subtopic submission deadlines, oversee whole-subject reference libraries, and audit delivered sessions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {(!activeAdminUser.adminTier || activeAdminUser.adminTier === 'super_admin' || activeAdminUser.teacherId.toUpperCase() === 'ADMIN-01' || activeAdminUser.teacherId.toUpperCase() === 'ADMIN') && (
                <button
                  onClick={() => onPageChange('super_admin_panel')}
                  className="px-4 py-3 rounded-2xl bg-gradient-to-r from-rose-600/30 via-rose-500/20 to-purple-600/30 hover:from-rose-600/40 hover:to-purple-600/40 border border-rose-500/50 text-rose-200 font-extrabold text-xs shadow-xl shadow-rose-950/40 transition-all flex items-center gap-2 shrink-0 hover:scale-[1.02] cursor-pointer"
                >
                  <Crown className="w-4 h-4 text-amber-400" /> Super Admin Console
                </button>
              )}
              <button
                onClick={() => onPageChange('thumbnail_generator')}
                className="px-4 py-3 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-extrabold text-xs shadow-lg transition-all flex items-center gap-2 shrink-0 hover:scale-[1.02]"
              >
                <ImageIcon className="w-4 h-4 text-amber-400" /> 16:9 Thumbnail Studio
              </button>
              <button
                onClick={() => onPageChange('ppt_generator')}
                className="px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-xl shadow-indigo-600/30 transition-all flex items-center gap-2 shrink-0 hover:scale-[1.02]"
              >
                <FileSpreadsheet className="w-4 h-4 text-amber-300" /> PYQ PPT Generator
              </button>
              <button
                onClick={() => setShowEmailModal(true)}
                className="px-4 py-3 rounded-2xl bg-indigo-950/40 hover:bg-indigo-900/40 border border-indigo-500/40 text-indigo-300 font-extrabold text-xs shadow-lg transition-all flex items-center gap-2 shrink-0 hover:scale-[1.02] cursor-pointer"
              >
                <Mail className="w-4 h-4 text-indigo-400" /> Email Notifications
              </button>
              <button
                onClick={() => setShowDbModal(true)}
                className="px-4 py-3 rounded-2xl bg-emerald-950/40 hover:bg-emerald-900/40 border border-emerald-500/40 text-emerald-300 font-extrabold text-xs shadow-lg transition-all flex items-center gap-2 shrink-0 hover:scale-[1.02] cursor-pointer"
              >
                <Database className="w-4 h-4 text-emerald-400" /> Database (Supabase)
              </button>
              <button
                onClick={handleOpenAdminProfileModal}
                className="px-4 py-3 rounded-2xl bg-slate-950/80 hover:bg-slate-800 border border-slate-700 text-slate-200 font-extrabold text-xs shadow-lg transition-all flex items-center gap-2 shrink-0 hover:scale-[1.02]"
              >
                <Key className="w-4 h-4 text-indigo-400" /> Admin ID & Password
              </button>
              <button
                onClick={() => {
                  if (teachers.length === 0) {
                    alert('Please onboard at least one faculty member first.');
                    return;
                  }
                  setAssignTeacherId(teachers[0]?.teacherId || '');
                  setShowAssignModal(true);
                }}
                className="px-4 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-xl shadow-amber-500/20 transition-all flex items-center gap-2 shrink-0 hover:scale-[1.02]"
              >
                📌 + Assign Topics
              </button>
              <button
                onClick={() => {
                  setOnboardInitialData(undefined);
                  setShowOnboardModal(true);
                }}
                className="px-4 py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-extrabold text-xs shadow-xl shadow-purple-600/30 transition-all flex items-center gap-2 shrink-0 hover:scale-[1.02] cursor-pointer"
                title="Onboard Faculty, PR Interns, Web Developers, Sales Reps, or Admins"
              >
                <UserPlus className="w-4 h-4" /> + Onboard Employee
              </button>
            </div>
          </div>

          {/* ─── BIFURCATED & COLLAPSIBLE DEPARTMENT MODULES COMMAND HUB ───────────────────────── */}
          {(() => {
            const activeStaffList = allEmployees.filter((u) => !u.isOffboarded);
            const modTeacherCount = activeStaffList.filter((u) => u.role === 'teacher').length;
            const modPrCount = activeStaffList.filter((u) => u.role === 'pr_intern' || u.role === 'pr_head').length;
            const modSalesCount = activeStaffList.filter((u) => u.role === 'sales').length;
            const modWebDevCount = activeStaffList.filter((u) => u.role === 'web_developer' || u.role === 'web_dev_manager').length;
            const modAdminCount = activeStaffList.filter((u) => u.role === 'admin').length;

            const allModsExpanded = ['teacher_mod', 'pr_mod', 'sales_mod', 'webdev_mod', 'admin_mod'].every(
              (k) => expandedDashboardModules[k]
            );

            const toggleDashMod = (modKey: string) => {
              setExpandedDashboardModules((prev) => ({
                ...prev,
                [modKey]: !prev[modKey],
              }));
            };

            return (
              <div className="bg-slate-900/95 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3.5">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-mono font-bold uppercase tracking-wider mb-1">
                      <Grid className="w-3 h-3" /> Collapsible Department Workspaces
                    </div>
                    <h3 className="text-base md:text-lg font-black text-slate-100 flex items-center gap-2">
                      Department Modules (Click Any Module to Expand / Collapse All Its Parts)
                    </h3>
                    <p className="text-xs text-slate-400">
                      Click any department module header below to reveal or collapse all tools, sub-sections, rosters, and onboarding actions inside that module.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => {
                        const nextVal = !allModsExpanded;
                        setExpandedDashboardModules({
                          teacher_mod: nextVal,
                          pr_mod: nextVal,
                          sales_mod: nextVal,
                          webdev_mod: nextVal,
                          admin_mod: nextVal,
                        });
                      }}
                      className="px-3 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      {allModsExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      <span>{allModsExpanded ? 'Collapse All Modules' : 'Expand All Modules'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmployeeRoleFilter('all');
                        onPageChange('admin_faculty');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5 text-indigo-400" /> Full Directory ({activeStaffList.length}) ➔
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5 items-start">
                  {/* 1. TEACHER / ACADEMIC MODULE (COLLAPSIBLE) */}
                  <div className="bg-slate-950/90 border border-purple-500/30 hover:border-purple-500/60 rounded-2xl overflow-hidden transition-all shadow-md">
                    <button
                      type="button"
                      onClick={() => toggleDashMod('teacher_mod')}
                      className="w-full p-4 flex items-center justify-between text-left hover:bg-purple-950/20 transition-colors cursor-pointer"
                    >
                      <div className="space-y-1">
                        <span className="px-2.5 py-1 rounded-lg bg-purple-500/15 border border-purple-500/30 text-purple-300 font-extrabold text-[11px] inline-flex items-center gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5 text-purple-400" /> 🎓 Teacher Module
                        </span>
                        <div className="text-[11px] text-slate-400 pl-0.5">
                          {modTeacherCount} SMEs • 8 Sub-Parts
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-purple-300 font-bold">
                          {expandedDashboardModules.teacher_mod ? 'Hide' : 'Open'}
                        </span>
                        {expandedDashboardModules.teacher_mod ? (
                          <ChevronUp className="w-4 h-4 text-purple-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {expandedDashboardModules.teacher_mod && (
                      <div className="px-4 pb-4 pt-2 border-t border-slate-800/80 space-y-3 animate-in fade-in duration-150">
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          All Teacher & Academic sub-modules:
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_syllabus')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-950/50 border border-slate-800 hover:border-purple-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            📚 Syllabus ({assignedTopics.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_lectures')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-950/50 border border-slate-800 hover:border-purple-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            🎬 Lectures ({lectures.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_resources')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-950/50 border border-slate-800 hover:border-purple-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            📖 Resources ({subjectReferences.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_wallet')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-950/50 border border-slate-800 hover:border-purple-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            🏦 Time Wallets
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_leaves')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-950/50 border border-slate-800 hover:border-purple-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            🏖️ Leaves & Offs
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_extensions')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-950/50 border border-slate-800 hover:border-purple-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            ⏱️ Extensions
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (teachers.length === 0) {
                                alert('Please onboard at least one faculty member first.');
                                return;
                              }
                              setAssignTeacherId(teachers[0]?.teacherId || '');
                              setShowAssignModal(true);
                            }}
                            className="col-span-2 px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-[10px] font-bold text-amber-300 cursor-pointer transition-colors text-center"
                          >
                            📌 + Assign Syllabus Topics
                          </button>
                        </div>
                        <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEmployeeRoleFilter('teacher');
                              onPageChange('admin_faculty');
                            }}
                            className="flex-1 py-1.5 px-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-200 font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            Faculty Roster
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOnboardInitialData({ role: 'teacher' });
                              setShowOnboardModal(true);
                            }}
                            className="py-1.5 px-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] transition-colors cursor-pointer shrink-0"
                          >
                            + Onboard
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2. PR & SPONSORSHIP MODULE (COLLAPSIBLE) */}
                  <div className="bg-slate-950/90 border border-amber-500/30 hover:border-amber-500/60 rounded-2xl overflow-hidden transition-all shadow-md">
                    <button
                      type="button"
                      onClick={() => toggleDashMod('pr_mod')}
                      className="w-full p-4 flex items-center justify-between text-left hover:bg-amber-950/20 transition-colors cursor-pointer"
                    >
                      <div className="space-y-1">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-extrabold text-[11px] inline-flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-amber-400" /> 🤝 PR Module
                        </span>
                        <div className="text-[11px] text-slate-400 pl-0.5">
                          {modPrCount} Members • 5 Sub-Parts
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-amber-300 font-bold">
                          {expandedDashboardModules.pr_mod ? 'Hide' : 'Open'}
                        </span>
                        {expandedDashboardModules.pr_mod ? (
                          <ChevronUp className="w-4 h-4 text-amber-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {expandedDashboardModules.pr_mod && (
                      <div className="px-4 pb-4 pt-2 border-t border-slate-800/80 space-y-3 animate-in fade-in duration-150">
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          All PR & Sponsorship sub-modules:
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_pr')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-amber-950/50 border border-slate-800 hover:border-amber-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            🚀 PR War Room
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_pr')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-amber-950/50 border border-slate-800 hover:border-amber-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            📜 College MoUs
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_pr')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-amber-950/50 border border-slate-800 hover:border-amber-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            ⭐ Tasks & Stars
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEmployeeRoleFilter('pr_module');
                              onPageChange('admin_faculty');
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-amber-950/50 border border-slate-800 hover:border-amber-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            💰 Commission %
                          </button>
                        </div>
                        <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEmployeeRoleFilter('pr_module');
                              onPageChange('admin_faculty');
                            }}
                            className="flex-1 py-1.5 px-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-200 font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            PR Roster
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOnboardInitialData({ role: 'pr_intern' });
                              setShowOnboardModal(true);
                            }}
                            className="py-1.5 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[11px] transition-colors cursor-pointer shrink-0"
                          >
                            + Onboard
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3. SALES & CRM MODULE (COLLAPSIBLE) */}
                  <div className="bg-slate-950/90 border border-blue-500/30 hover:border-blue-500/60 rounded-2xl overflow-hidden transition-all shadow-md">
                    <button
                      type="button"
                      onClick={() => toggleDashMod('sales_mod')}
                      className="w-full p-4 flex items-center justify-between text-left hover:bg-blue-950/20 transition-colors cursor-pointer"
                    >
                      <div className="space-y-1">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-300 font-extrabold text-[11px] inline-flex items-center gap-1.5">
                          <PhoneCall className="w-3.5 h-3.5 text-blue-400" /> 📞 Sales Module
                        </span>
                        <div className="text-[11px] text-slate-400 pl-0.5">
                          {modSalesCount} Reps • 4 Sub-Parts
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-blue-300 font-bold">
                          {expandedDashboardModules.sales_mod ? 'Hide' : 'Open'}
                        </span>
                        {expandedDashboardModules.sales_mod ? (
                          <ChevronUp className="w-4 h-4 text-blue-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {expandedDashboardModules.sales_mod && (
                      <div className="px-4 pb-4 pt-2 border-t border-slate-800/80 space-y-3 animate-in fade-in duration-150">
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          All Sales & Admissions CRM sub-modules:
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_sales_crm')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-blue-950/50 border border-slate-800 hover:border-blue-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            📊 Leads Pipeline
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_sales_crm')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-blue-950/50 border border-slate-800 hover:border-blue-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            📞 Call Logs
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_sales_crm')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-blue-950/50 border border-slate-800 hover:border-blue-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            📅 Follow-Ups
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEmployeeRoleFilter('sales');
                              onPageChange('admin_faculty');
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-blue-950/50 border border-slate-800 hover:border-blue-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            👥 Sales Team
                          </button>
                        </div>
                        <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_sales_crm')}
                            className="flex-1 py-1.5 px-2.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-200 font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            Open Sales CRM
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOnboardInitialData({ role: 'sales' });
                              setShowOnboardModal(true);
                            }}
                            className="py-1.5 px-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] transition-colors cursor-pointer shrink-0"
                          >
                            + Onboard
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 4. WEB DEV & ENGINEERING MODULE (COLLAPSIBLE) */}
                  <div className="bg-slate-950/90 border border-emerald-500/30 hover:border-emerald-500/60 rounded-2xl overflow-hidden transition-all shadow-md">
                    <button
                      type="button"
                      onClick={() => toggleDashMod('webdev_mod')}
                      className="w-full p-4 flex items-center justify-between text-left hover:bg-emerald-950/20 transition-colors cursor-pointer"
                    >
                      <div className="space-y-1">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-extrabold text-[11px] inline-flex items-center gap-1.5">
                          <Code2 className="w-3.5 h-3.5 text-emerald-400" /> 💻 Web Dev Module
                        </span>
                        <div className="text-[11px] text-slate-400 pl-0.5">
                          {modWebDevCount} Devs • 4 Sub-Parts
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-emerald-300 font-bold">
                          {expandedDashboardModules.webdev_mod ? 'Hide' : 'Open'}
                        </span>
                        {expandedDashboardModules.webdev_mod ? (
                          <ChevronUp className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {expandedDashboardModules.webdev_mod && (
                      <div className="px-4 pb-4 pt-2 border-t border-slate-800/80 space-y-3 animate-in fade-in duration-150">
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          All Web Dev & Engineering sub-modules:
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_web_dev')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-950/50 border border-slate-800 hover:border-emerald-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            ⚡ Dev War Room
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_web_dev')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-950/50 border border-slate-800 hover:border-emerald-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            🎯 Bounties Desk
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_web_dev')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-950/50 border border-slate-800 hover:border-emerald-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            🗺️ Roadmap
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEmployeeRoleFilter('web_developer');
                              onPageChange('admin_faculty');
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-950/50 border border-slate-800 hover:border-emerald-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            👨‍💻 Dev Squad
                          </button>
                        </div>
                        <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPageChange('admin_web_dev')}
                            className="flex-1 py-1.5 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-200 font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            Open Dev Hub
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOnboardInitialData({ role: 'web_developer' });
                              setShowOnboardModal(true);
                            }}
                            className="py-1.5 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition-colors cursor-pointer shrink-0"
                          >
                            + Onboard
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 5. ADMIN, STUDIOS & GOVERNANCE MODULE (COLLAPSIBLE) */}
                  <div className="bg-slate-950/90 border border-rose-500/30 hover:border-rose-500/60 rounded-2xl overflow-hidden transition-all shadow-md">
                    <button
                      type="button"
                      onClick={() => toggleDashMod('admin_mod')}
                      className="w-full p-4 flex items-center justify-between text-left hover:bg-rose-950/20 transition-colors cursor-pointer"
                    >
                      <div className="space-y-1">
                        <span className="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 font-extrabold text-[11px] inline-flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-rose-400" /> 🛡️ Admin & Studios
                        </span>
                        <div className="text-[11px] text-slate-400 pl-0.5">
                          {modAdminCount} Admins • 6 Sub-Parts
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-rose-300 font-bold">
                          {expandedDashboardModules.admin_mod ? 'Hide' : 'Open'}
                        </span>
                        {expandedDashboardModules.admin_mod ? (
                          <ChevronUp className="w-4 h-4 text-rose-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {expandedDashboardModules.admin_mod && (
                      <div className="px-4 pb-4 pt-2 border-t border-slate-800/80 space-y-3 animate-in fade-in duration-150">
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          All Admin, Studios & System sub-modules:
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPageChange('ppt_generator')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            📊 PPT Studio
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('thumbnail_generator')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            🖼️ Thumbnails
                          </button>
                          <button
                            type="button"
                            onClick={() => onPageChange('org_leaderboard')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            🏆 Leaderboard
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowAdminAccessGuide(true)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-500/40 text-[10px] font-bold text-slate-200 cursor-pointer transition-colors text-left"
                          >
                            🔐 Access Matrix
                          </button>
                        </div>
                        <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPageChange('super_admin_panel')}
                            className="flex-1 py-1.5 px-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-200 font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            Super Admin
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOnboardInitialData({ role: 'admin' });
                              setShowOnboardModal(true);
                            }}
                            className="py-1.5 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] transition-colors cursor-pointer shrink-0"
                          >
                            + Onboard
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* METRICS STATS OVERVIEW */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div 
              onClick={() => onPageChange('admin_faculty')}
              className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-1.5 shadow-lg cursor-pointer hover:border-indigo-500/40 transition-all"
            >
              <div className="text-xs text-slate-400 font-semibold flex items-center justify-between">
                <span>Faculty Members</span>
                <Users className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-3xl font-black text-slate-100">{teachers.length}</div>
              <div className="text-[11px] text-indigo-400 font-medium">Manage roster ➔</div>
            </div>

            <div 
              onClick={() => onPageChange('admin_syllabus')}
              className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-1.5 shadow-lg cursor-pointer hover:border-amber-500/40 transition-all"
            >
              <div className="text-xs text-slate-400 font-semibold flex items-center justify-between">
                <span>Assigned Topics</span>
                <Layers className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-3xl font-black text-amber-400">{assignedTopics.length}</div>
              <div className="text-[11px] text-amber-300/80 font-medium">Syllabus tracker ➔</div>
            </div>

            <div 
              onClick={() => onPageChange('admin_syllabus')}
              className="bg-slate-900/90 border border-purple-500/40 rounded-3xl p-5 space-y-1.5 shadow-lg cursor-pointer hover:border-purple-500/80 transition-all bg-purple-950/10"
            >
              <div className="text-xs text-purple-300 font-semibold flex items-center justify-between">
                <span>Subtopics Due</span>
                <Clock className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-3xl font-black text-purple-300">{pendingApprovalTopics.length}</div>
              <div className="text-[11px] text-purple-400 font-medium">Review inbox ➔</div>
            </div>

            <div 
              onClick={() => onPageChange('admin_lectures')}
              className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-1.5 shadow-lg cursor-pointer hover:border-emerald-500/40 transition-all"
            >
              <div className="text-xs text-slate-400 font-semibold flex items-center justify-between">
                <span>Delivered Lectures</span>
                <Video className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-black text-slate-100">{lectures.length}</div>
              <div className="text-[11px] text-emerald-400 font-medium">Audit sessions ➔</div>
            </div>

            <div 
              onClick={() => onPageChange('admin_lectures')}
              className="bg-slate-900/90 border border-indigo-500/40 rounded-3xl p-5 space-y-1.5 shadow-lg cursor-pointer hover:border-indigo-500/80 transition-all bg-indigo-950/15 relative overflow-hidden"
            >
              {ackStats.newAcks > 0 && (
                <div className="absolute top-2 right-2 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </div>
              )}
              <div className="text-xs text-indigo-300 font-semibold flex items-center justify-between">
                <span>Directives & Acks</span>
                <MessageCircle className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-3xl font-black text-indigo-300">
                {ackStats.acknowledged}/{ackStats.total}
              </div>
              <div className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                {ackStats.total > 0 ? Math.round((ackStats.acknowledged / ackStats.total) * 100) : 100}% Acknowledged
              </div>
            </div>
          </div>

          {/* PENDING APPROVAL ALERT BANNER */}
          {pendingApprovalTopics.length > 0 && (
            <div className="bg-gradient-to-r from-purple-950/40 via-indigo-950/30 to-purple-950/40 border-2 border-purple-500/50 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl animate-bounce">🔔</span>
                  <div>
                    <h3 className="text-base font-extrabold text-purple-200">
                      Subtopics Awaiting Your Approval ({pendingApprovalTopics.length})
                    </h3>
                    <p className="text-xs text-slate-400">Review teacher proposals & set individual subtopic submission deadlines</p>
                  </div>
                </div>
                <button
                  onClick={() => onPageChange('admin_syllabus')}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-md"
                >
                  Review All ➔
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {pendingApprovalTopics.slice(0, 2).map((topic) => {
                  const targetTeacher = teachers.find((t) => t.teacherId === topic.teacherId);
                  return (
                    <div key={topic.id} className="bg-slate-950/90 border border-purple-500/30 rounded-2xl p-4.5 space-y-3 shadow-md flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-amber-400">
                            👨‍🏫 {targetTeacher?.name || topic.teacherId}
                          </span>
                          <span className="text-[10px] font-mono bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded border border-purple-500/30 font-bold">
                            Pending Review
                          </span>
                        </div>
                        <h4 className="font-extrabold text-sm text-slate-100 mt-1">{topic.topicTitle}</h4>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-900">
                        <button
                          onClick={() => handleOpenReviewModal(topic)}
                          className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Review / Set Deadlines
                        </button>
                        <button
                          onClick={() => handleDirectApprove(topic.id)}
                          className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1 shadow-md"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve ✓
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ACADEMIC DIRECTIVES & FACULTY ACKNOWLEDGMENTS TRACKER */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                    <MessageCircle className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black text-slate-100">
                        Academic Directives & Teacher Acknowledgments Feed
                      </h3>
                      {ackStats.newAcks > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse">
                          🔔 {ackStats.newAcks} New Acknowledged
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      Live audit of instructions posted to faculty recordings and their verified acknowledgment receipts
                    </p>
                  </div>
                </div>
              </div>

              {/* STATS BADGES & FILTER TABS */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                  <button
                    onClick={() => setDirectiveFilter('all')}
                    className={`px-3 py-1 rounded-lg font-bold transition-all ${
                      directiveFilter === 'all'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    All ({allDirectives.length})
                  </button>
                  <button
                    onClick={() => setDirectiveFilter('acknowledged')}
                    className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                      directiveFilter === 'acknowledged'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-emerald-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Acknowledged ({ackStats.acknowledged})
                  </button>
                  <button
                    onClick={() => setDirectiveFilter('pending')}
                    className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                      directiveFilter === 'pending'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Pending ({ackStats.pending})
                  </button>
                </div>
              </div>
            </div>

            {/* DIRECTIVES LIST */}
            {filteredDirectives.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/60 border border-slate-800 rounded-2xl text-slate-400 text-xs space-y-3">
                <div className="text-3xl">{allDirectives.length === 0 ? '📋' : '🔍'}</div>
                <div>
                  <p className="font-semibold text-slate-300">
                    {allDirectives.length === 0 ? 'No Academic Directives Posted Yet' : 'No Directives Match This Filter'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {allDirectives.length === 0
                      ? 'Open Lecture Audits, inspect a faculty recording, and click "Write Directive" to post your first quality directive.'
                      : 'Try switching to All or a different filter tab to view other directives.'}
                  </p>
                </div>
                {allDirectives.length === 0 && (
                  <button
                    onClick={() => onPageChange('admin_lectures')}
                    className="px-4 py-2 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 font-bold rounded-xl text-xs transition-colors mx-auto"
                  >
                    Go to Lecture Audits →
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredDirectives.map((item) => {
                  const isAck = item.remark.isAcknowledged;

                  return (
                    <div
                      key={item.remark.id}
                      className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-3.5 shadow-md ${
                        isAck
                          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/20 border-emerald-500/40 hover:border-emerald-500/60'
                          : 'bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/20 border-amber-500/40 hover:border-amber-500/60'
                      }`}
                    >
                      {/* TOP: FACULTY & LECTURE INFO */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center font-bold text-xs text-indigo-300">
                              👨‍🏫
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-slate-100 leading-tight">
                                {item.teacherName}
                              </h4>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {item.teacherId} • {item.subject}
                              </span>
                            </div>
                          </div>

                          {/* ACKNOWLEDGMENT BADGE */}
                          {isAck ? (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 shadow-sm">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              Acknowledged
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1 animate-pulse">
                              <Clock className="w-3.5 h-3.5 text-amber-400" />
                              Pending Action
                            </span>
                          )}
                        </div>

                        {/* LECTURE TITLE */}
                        <div className="px-3 py-1.5 bg-slate-900/90 rounded-xl border border-slate-800 text-[11px] text-slate-300 flex items-center justify-between gap-2">
                          <span className="truncate font-semibold flex items-center gap-1.5">
                            <Video className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                            {item.lectureTitle}
                          </span>
                          {item.unitNumber && (
                            <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[9px] font-bold shrink-0">
                              {item.unitNumber}
                            </span>
                          )}
                        </div>

                        {/* DIRECTIVE TEXT */}
                        <div className="p-3 bg-purple-950/20 border border-purple-500/30 rounded-xl text-xs text-purple-200 italic leading-relaxed">
                          "{item.remark.remarkText}"
                        </div>
                      </div>

                      {/* BOTTOM: RECEIPT TIMESTAMP & ACTIONS */}
                      <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
                        {isAck ? (
                          <div className="text-emerald-400 text-[10px] font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>
                              Acknowledged by <strong>{item.remark.acknowledgedByName || item.teacherName}</strong>
                              {item.remark.acknowledgedAt && ` on ${new Date(item.remark.acknowledgedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`}
                            </span>
                          </div>
                        ) : (
                          <div className="text-amber-400/90 text-[10px] font-medium flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>Awaiting teacher to acknowledge on Teacher Portal</span>
                          </div>
                        )}

                        <button
                          onClick={() => {
                            setSelectedTeacherLectureFilter(item.teacherId);
                            onPageChange('admin_lectures');
                          }}
                          className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 self-end sm:self-auto cursor-pointer"
                        >
                          Audit Lecture ➔
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* TEACHER TOPIC PYQ DECK REQUESTS QUEUE */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-800 text-slate-300">
                  <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-100">
                      Faculty Topic PYQ Deck Requests Queue ({pptRequests.length})
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                      {pptRequests.filter((r) => r.status !== 'completed').length} In Queue
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Faculty request topic-wise PYQs 2 days in advance. Compile questions and deliver .pptx/.pdf download links.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onPageChange('ppt_generator')}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Open PPT Studio
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {pptRequests.map((req) => {
                const isDone = req.status === 'completed';
                const isInProg = req.status === 'in_progress';

                return (
                  <div
                    key={req.id}
                    className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 ${
                      isDone
                        ? 'bg-slate-950/70 border-emerald-500/30'
                        : isInProg
                        ? 'bg-slate-950/80 border-indigo-500/40'
                        : 'bg-slate-950/90 border-amber-500/30'
                    }`}
                  >
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-indigo-300">
                          {req.unitNumber}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isDone
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : isInProg
                            ? 'bg-indigo-500/15 text-indigo-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}>
                          {isDone ? '✓ Completed' : isInProg ? 'In Production' : 'Queued'}
                        </span>
                      </div>

                      <h4 className="font-bold text-sm text-slate-100 truncate">{req.topicTitle}</h4>
                      <p className="text-[11px] text-slate-400">
                        Faculty: <strong className="text-slate-200">{req.teacherName}</strong> • Target: <strong className="text-amber-300 font-mono">{req.lectureDate}</strong>
                      </p>

                      {req.specialInstructions && (
                        <p className="text-[10px] text-slate-400 bg-slate-900 p-2 rounded border border-slate-800 italic">
                          "{req.specialInstructions}"
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-900 flex items-center gap-2 text-xs">
                      <button
                        onClick={() => handleOpenFulfillModal(req)}
                        className={`flex-1 py-1.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-1 ${
                          isDone
                            ? 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
                        }`}
                      >
                        {isDone ? 'Edit Deck Links' : 'Fulfill & Deliver →'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TODAY'S FACULTY UPLOAD COMMITMENT SCHEDULES */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-sm text-slate-100">
                  Today's Faculty Upload Commitments
                </h3>
              </div>
              <button
                onClick={() => onPageChange('admin_faculty')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
              >
                View Faculty Roster →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {teachers.map((t) => {
                const commitment = StorageService.getDailyCommitment(t.teacherId);
                const backlog = StorageService.getPreviousDayBacklog(t.teacherId);
                const recordedMins = StorageService.getMinutesRecordedToday(t.teacherId);
                const targetMins = t.dailyTargetMinutes || 120;
                const isMet = recordedMins >= targetMins;
                const onTime = StorageService.getOnTimeSubmissionStats(t.teacherId);

                const formatTime = (time24?: string) => {
                  if (!time24) return '';
                  const [hours, minutes] = time24.split(':').map(Number);
                  const period = hours >= 12 ? 'PM' : 'AM';
                  const formattedHours = hours % 12 || 12;
                  const formattedMinutes = String(minutes).padStart(2, '0');
                  return `${formattedHours}:${formattedMinutes} ${period}`;
                };

                return (
                  <div key={t.id} className="p-3 bg-slate-950/70 border border-slate-800/70 rounded-xl space-y-2 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-200 truncate">{t.name}</span>
                        <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-1.5 py-0.2 rounded border border-indigo-500/20">
                          {t.teacherId}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {StorageService.getTeacherAssignedSubjects(t).join(', ') || t.subject}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/60 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Daily Cutoff:</span>
                        <span className={`font-mono font-bold ${
                          (t.dailyUploadCutoffTime || commitment) ? 'text-amber-400' : 'text-slate-500 italic'
                        }`}>
                          {t.dailyUploadCutoffTime 
                            ? formatTime(t.dailyUploadCutoffTime) 
                            : commitment 
                            ? formatTime(commitment.promisedTime) 
                            : 'Pending 1st Login'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Progress:</span>
                        <span className={isMet ? 'text-emerald-400 font-bold' : 'text-slate-300 font-medium'}>
                          {recordedMins} / {targetMins} min {isMet ? '✓' : ''}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Total Delivered:</span>
                        <span className="font-mono font-bold text-slate-200">
                          {onTime.totalDeliveredMinutes}m ({Math.floor(onTime.totalDeliveredMinutes / 60)}h {onTime.totalDeliveredMinutes % 60}m)
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">On-Time Rate:</span>
                        <span className={`font-mono font-bold ${
                          onTime.onTimePercentage >= 90
                            ? 'text-emerald-400'
                            : onTime.onTimePercentage >= 75
                            ? 'text-indigo-400'
                            : 'text-amber-400'
                        }`}>
                          {onTime.onTimePercentage}% ({onTime.onTimeMinutes}m on-time / {onTime.totalMinutes}m target)
                        </span>
                      </div>

                      {!backlog.isYesterdayFulfilled && (
                        <div className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          ⚠️ Yesterday incomplete ({backlog.yesterdayUnfulfilledMinutes}m)
                        </div>
                      )}

                      {commitment?.note && (
                        <p className="text-[10px] text-slate-400 italic bg-slate-900/60 p-1.5 rounded border border-slate-800/60 truncate">
                          "{commitment.note}"
                        </p>
                      )}

                      <div className="flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTeacherLectureFilter(t.teacherId);
                            onPageChange('admin_lectures');
                          }}
                          className="flex-1 py-1 px-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white font-bold text-[10px] transition-all text-center cursor-pointer"
                        >
                          Audits ➔
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTeacherAdminSyllabus(t.teacherId);
                            onPageChange('admin_syllabus');
                          }}
                          className="flex-1 py-1 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 font-bold text-[10px] transition-all text-center cursor-pointer"
                        >
                          Syllabus ➔
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExtTeacherId(t.teacherId);
                            const bk = StorageService.getTeacherExtensionBreakdown(t.teacherId);
                            setExtAllowedMinutes(bk.suggestedExtensionMinutes);
                            setExtTopicIds(bk.undeliveredTopics.map((top) => top.id));
                            setShowExtensionModal(true);
                          }}
                          className="py-1 px-2 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white font-bold text-[10px] transition-all text-center cursor-pointer"
                          title="Grant Extension"
                        >
                          ⏱️ Ext
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDayOffTeacherId(t.teacherId);
                            setShowDayOffModal(true);
                          }}
                          className="py-1 px-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white font-bold text-[10px] transition-all text-center cursor-pointer"
                          title="Grant Day Off / Leave"
                        >
                          🏖️ Leave
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PAGE 2: 📌 SYLLABUS TOPICS & SUBTOPIC DEADLINES HUB (SQUARE CARDS SELECTOR) */}
      {currentPage === 'admin_syllabus' && (
        !checkHasAdminPermission('manage_syllabus') ? (
          <AdminPermissionRestrictedCard moduleName="Syllabus & Approvals" requiredPermission="manage_syllabus" />
        ) : (
        <div className="space-y-6">
          {/* HEADER BANNER */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400">
                  <Layers className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight">
                    Syllabus & Subtopic Deadlines Center
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {adminSyllabusViewMode === 'cards' && !selectedSubjectAdminSyllabus
                      ? 'Step 1: Choose a subject module to review unit breakdowns and manage topic deadlines.'
                      : adminSyllabusViewMode === 'cards' && !selectedUnitAdminSyllabus
                      ? `Step 2: Choose a unit in ${selectedSubjectAdminSyllabus === 'all' ? 'all subjects' : selectedSubjectAdminSyllabus}`
                      : `Step 3: Review curriculum topics in ${selectedUnitAdminSyllabus === 'all' ? 'All Units' : selectedUnitAdminSyllabus}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* View Mode Toggle */}
              <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                <button
                  onClick={() => setAdminSyllabusViewMode('cards')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                    adminSyllabusViewMode === 'cards'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Card Navigation (Subject ➔ Unit ➔ Topics)"
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Module Cards</span>
                </button>
                <button
                  onClick={() => {
                    setAdminSyllabusViewMode('flat');
                    setSelectedSubjectAdminSyllabus('all');
                    setSelectedUnitAdminSyllabus('all');
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                    adminSyllabusViewMode === 'flat'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Direct Flat List of All Topics"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>All Topics</span>
                </button>
              </div>

              <button
                onClick={() => setShowReorderModal(true)}
                className="px-4 py-2 rounded-xl font-extrabold text-slate-200 text-xs bg-slate-900 border border-slate-700 hover:bg-slate-800 shadow-md transition-all flex items-center gap-1.5 shrink-0"
              >
                ⇅ Reorder
              </button>
              <button
                onClick={() => {
                  if (teachers.length === 0) {
                    alert('Please onboard faculty first.');
                    return;
                  }
                  setAssignTeacherId(teachers[0]?.teacherId || '');
                  setShowAssignModal(true);
                }}
                className="px-4.5 py-2 rounded-xl font-extrabold text-slate-950 text-xs bg-amber-500 hover:bg-amber-400 shadow-md transition-all flex items-center gap-1.5 shrink-0"
              >
                📌 + Assign Topics
              </button>
            </div>
          </div>

          {/* INTERACTIVE BREADCRUMB TRAIL */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-900/60 border border-slate-800/80 rounded-2xl text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => {
                  setSelectedSubjectAdminSyllabus(null);
                  setSelectedUnitAdminSyllabus(null);
                  setAdminSyllabusViewMode('cards');
                }}
                className={`font-semibold flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors ${
                  !selectedSubjectAdminSyllabus && adminSyllabusViewMode === 'cards'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-amber-400 hover:bg-slate-800 hover:text-amber-300'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>1. Subjects ({adminAvailableSubjects.length})</span>
              </button>

              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />

              <button
                disabled={!selectedSubjectAdminSyllabus}
                onClick={() => {
                  setSelectedUnitAdminSyllabus(null);
                  setAdminSyllabusViewMode('cards');
                }}
                className={`font-semibold flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors disabled:opacity-40 disabled:hover:bg-transparent ${
                  selectedSubjectAdminSyllabus && !selectedUnitAdminSyllabus && adminSyllabusViewMode === 'cards'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : selectedSubjectAdminSyllabus
                    ? 'text-amber-400 hover:bg-slate-800 hover:text-amber-300'
                    : 'text-slate-500'
                }`}
              >
                <Folder className="w-3.5 h-3.5" />
                <span>
                  2. {selectedSubjectAdminSyllabus ? (selectedSubjectAdminSyllabus === 'all' ? 'All Subjects' : selectedSubjectAdminSyllabus) : 'Select Unit'}
                </span>
              </button>

              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />

              <span
                className={`font-semibold flex items-center gap-1 px-2.5 py-1 rounded-lg ${
                  selectedUnitAdminSyllabus || adminSyllabusViewMode === 'flat'
                    ? 'bg-slate-800 text-amber-300 font-bold border border-slate-700'
                    : 'text-slate-500'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>
                  3. {selectedUnitAdminSyllabus ? (selectedUnitAdminSyllabus === 'all' ? 'All Units' : selectedUnitAdminSyllabus) : 'Topics'}
                </span>
              </span>
            </div>

            {/* Quick Back Shortcuts */}
            <div className="flex items-center gap-2">
              {selectedUnitAdminSyllabus && (
                <button
                  onClick={() => setSelectedUnitAdminSyllabus(null)}
                  className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <ArrowLeft className="w-3 h-3" /> Change Unit
                </button>
              )}
              {selectedSubjectAdminSyllabus && (
                <button
                  onClick={() => {
                    setSelectedSubjectAdminSyllabus(null);
                    setSelectedUnitAdminSyllabus(null);
                  }}
                  className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <ArrowLeft className="w-3 h-3" /> Change Subject
                </button>
              )}
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* STEP 1: CHOOSE SUBJECT (SQUARE CARDS UI)                        */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          {adminSyllabusViewMode === 'cards' && !selectedSubjectAdminSyllabus && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <span>📚 Step 1: Select Subject</span>
                  </h3>
                  <p className="text-xs text-slate-400">Click a subject module card to explore units and topics</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* "All Subjects Overview" Square Card */}
                <div
                  onClick={() => {
                    setSelectedSubjectAdminSyllabus('all');
                    setSelectedUnitAdminSyllabus('all');
                  }}
                  className="group relative rounded-3xl p-5 bg-gradient-to-br from-amber-950/40 via-slate-900/90 to-purple-950/40 border-2 border-amber-500/40 hover:border-amber-400 hover:scale-[1.02] cursor-pointer transition-all shadow-xl flex flex-col justify-between aspect-square min-h-[220px]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center font-bold">
                        <Sparkles className="w-5 h-5 text-amber-400" />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Overview
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-black text-slate-100 group-hover:text-amber-300 transition-colors">
                        All Subjects
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">
                        View and manage topics across all academic subjects at once.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                      <span>📌 {assignedTopics.length} Topics</span>
                      <span>👨‍🏫 {teachers.length} Faculty</span>
                    </div>
                    <div className="text-[11px] font-bold text-amber-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                      Manage All Topics →
                    </div>
                  </div>
                </div>

                {/* Individual Subject Square Cards */}
                {adminAvailableSubjects.map((subj) => (
                  <div
                    key={subj.name}
                    onClick={() => setSelectedSubjectAdminSyllabus(subj.name)}
                    className="group relative rounded-3xl p-5 bg-gradient-to-br from-slate-900/90 via-slate-900/80 to-slate-950 border border-slate-800 hover:border-amber-500/60 hover:scale-[1.02] cursor-pointer transition-all shadow-lg hover:shadow-amber-950/40 flex flex-col justify-between aspect-square min-h-[220px]"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-10 h-10 rounded-2xl bg-slate-800/80 border border-slate-700 text-amber-300 flex items-center justify-center font-bold shadow-inner">
                          <BookOpen className="w-5 h-5 text-amber-400" />
                        </div>

                        {subj.pendingApprovalCount > 0 ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-purple-600 text-white animate-pulse shadow-sm shadow-purple-600/30">
                            🔔 {subj.pendingApprovalCount} Needs Review
                          </span>
                        ) : subj.revisionCount > 0 ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-rose-600 text-white shadow-sm">
                            ⚠️ {subj.revisionCount} Revision
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-medium bg-slate-800 text-slate-400 border border-slate-700">
                            {subj.department}
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-base font-black text-slate-100 group-hover:text-amber-300 transition-colors line-clamp-2">
                          {subj.name}
                        </h4>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {subj.department}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-slate-800/80">
                      <div className="grid grid-cols-2 gap-1 text-[11px] font-semibold text-slate-300">
                        <span className="truncate">📦 {subj.units.length || 1} Units</span>
                        <span className="truncate text-right">📌 {subj.topics.length} Topics</span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-bold text-amber-400 pt-0.5">
                        <span className="text-slate-400 font-normal">
                          👨‍🏫 {subj.teachers.size} Faculty
                        </span>
                        <span className="group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                          Select Units ➔
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* STEP 2: CHOOSE UNIT (SQUARE CARDS UI)                           */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          {adminSyllabusViewMode === 'cards' && selectedSubjectAdminSyllabus && !selectedUnitAdminSyllabus && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <span>📦 Step 2: Choose Unit / Module</span>
                    <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {selectedSubjectAdminSyllabus === 'all' ? 'All Subjects' : selectedSubjectAdminSyllabus}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">Click a unit card to open and manage its curriculum topics</p>
                </div>

                <button
                  onClick={() => setSelectedSubjectAdminSyllabus(null)}
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Subjects
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* "All Units in this Subject" Square Card */}
                <div
                  onClick={() => setSelectedUnitAdminSyllabus('all')}
                  className="group relative rounded-3xl p-5 bg-gradient-to-br from-amber-950/40 via-slate-900/90 to-purple-950/40 border-2 border-amber-500/40 hover:border-amber-400 hover:scale-[1.02] cursor-pointer transition-all shadow-xl flex flex-col justify-between aspect-square min-h-[220px]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center font-bold">
                        <Folder className="w-5 h-5 text-amber-400" />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Full Subject
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-black text-slate-100 group-hover:text-amber-300 transition-colors">
                        All Units Combined
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">
                        View and manage topics across all units in {selectedSubjectAdminSyllabus === 'all' ? 'the curriculum' : selectedSubjectAdminSyllabus}.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-800/80">
                    <div className="text-xs font-semibold text-slate-300">
                      📌 {adminAvailableUnitsForSubject.reduce((sum, u) => sum + u.topics.length, 0)} Topics in Total
                    </div>
                    <div className="text-[11px] font-bold text-amber-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                      Open All Units →
                    </div>
                  </div>
                </div>

                {/* Individual Unit Square Cards */}
                {adminAvailableUnitsForSubject.map((unit) => (
                  <div
                    key={unit.unitName}
                    onClick={() => setSelectedUnitAdminSyllabus(unit.unitName)}
                    className="group relative rounded-3xl p-5 bg-gradient-to-br from-slate-900/90 via-slate-900/80 to-slate-950 border border-slate-800 hover:border-amber-500/60 hover:scale-[1.02] cursor-pointer transition-all shadow-lg hover:shadow-amber-950/30 flex flex-col justify-between aspect-square min-h-[220px]"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="px-3 py-1 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-mono font-black text-xs flex items-center gap-1.5 shadow-sm">
                          <Folder className="w-3.5 h-3.5 text-indigo-400" />
                          {unit.unitName}
                        </div>

                        {unit.pendingApprovalCount > 0 ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-purple-600 text-white animate-pulse shadow-sm">
                            🔔 {unit.pendingApprovalCount} Review
                          </span>
                        ) : unit.revisionCount > 0 ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            ⚠️ {unit.revisionCount}
                          </span>
                        ) : null}
                      </div>

                      <div className="pt-1">
                        <h4 className="text-base font-black text-slate-100 group-hover:text-amber-300 transition-colors">
                          {unit.unitName} Module
                        </h4>
                        <span className="text-xs text-slate-400 block mt-0.5 font-medium">
                          {unit.topics.length} Assigned Topic{unit.topics.length === 1 ? '' : 's'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-slate-800/80">
                      <div className="text-[11px] text-slate-400 truncate">
                        👨‍🏫 {Array.from(unit.teachers).join(', ') || 'No Faculty Assigned'}
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-bold text-amber-400 pt-0.5">
                        <span className="text-emerald-400">{unit.approvedCount} Approved</span>
                        <span className="group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                          Open Unit Topics ➔
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* STEP 3: TOPICS LIST FOR SELECTED UNIT / SUBJECT                */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          {(adminSyllabusViewMode === 'flat' || (selectedSubjectAdminSyllabus && selectedUnitAdminSyllabus)) && (
            <div className="space-y-5">
              {/* Faculty Filter Bar in Syllabus */}
              <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-900/60 border border-slate-800 rounded-2xl">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-400" /> Filter by Faculty:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedTeacherAdminSyllabus('all')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${selectedTeacherAdminSyllabus === 'all' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'}`}
                >
                  🌟 All Faculty ({assignedTopics.length})
                </button>
                {teachers.map((t) => {
                  const isSelected = selectedTeacherAdminSyllabus.toUpperCase() === t.teacherId.toUpperCase();
                  const count = assignedTopics.filter((top) => top.teacherId.toUpperCase() === t.teacherId.toUpperCase()).length;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTeacherAdminSyllabus(isSelected ? 'all' : t.teacherId)}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${isSelected ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20 border border-amber-400' : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700'}`}
                    >
                      <span>👨‍🏫 {t.name}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${isSelected ? 'bg-slate-950 text-amber-300' : 'bg-slate-800 text-slate-400'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Filter Tabs & Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <button
                    onClick={() => setAdminTopicFilterTab('all')}
                    className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
                      adminTopicFilterTab === 'all' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    All ({filteredAssignedTopics.length})
                  </button>

                  <button
                    onClick={() => setAdminTopicFilterTab('pending_approval')}
                    className={`px-3 py-1.5 rounded-lg transition-all font-bold flex items-center gap-1.5 ${
                      adminTopicFilterTab === 'pending_approval'
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                        : 'bg-purple-500/15 text-purple-300 border border-purple-500/30 hover:bg-purple-500/25'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                    🔔 Awaiting Approval ({pendingApprovalTopics.length})
                  </button>

                  <button
                    onClick={() => setAdminTopicFilterTab('revision_requested')}
                    className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
                      adminTopicFilterTab === 'revision_requested' ? 'bg-slate-800 text-rose-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    ⚠️ Revision ({assignedTopics.filter((t) => t.subtopicsApprovalState === 'revision_requested').length})
                  </button>

                  <button
                    onClick={() => setAdminTopicFilterTab('approved')}
                    className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
                      adminTopicFilterTab === 'approved' ? 'bg-slate-800 text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    ✓ Approved ({assignedTopics.filter((t) => t.subtopicsApprovalState === 'approved' && t.status !== 'completed').length})
                  </button>

                  <button
                    onClick={() => setAdminTopicFilterTab('completed')}
                    className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
                      adminTopicFilterTab === 'completed' ? 'bg-slate-800 text-slate-200 font-bold' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    ✓ Delivered ({assignedTopics.filter((t) => t.status === 'completed').length})
                  </button>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search topics by title, teacher..."
                    value={searchTopicQuery}
                    onChange={(e) => setSearchTopicQuery(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500 shadow-inner"
                  />
                </div>
              </div>

              {/* Topics Grid */}
              {filteredAssignedTopics.length === 0 ? (
                <div className="p-16 text-center bg-slate-900 rounded-3xl border border-slate-800 space-y-3">
                  <div className="text-4xl">📌</div>
                  <div className="font-bold text-slate-200 text-base">No Assigned Topics Found in this Selection</div>
                  <p className="text-xs text-slate-400">Click "📌 + Assign Topics" to add curriculum topics or choose another unit/subject.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredAssignedTopics.map((topic) => {
                    const targetTeacher = teachers.find((t) => t.teacherId === topic.teacherId);
                    const isCompleted = topic.status === 'completed';
                    const approvalState = topic.subtopicsApprovalState || 'pending_teacher_input';
                    const isApproved = approvalState === 'approved';
                    const isUnderReview = approvalState === 'pending_admin_approval';
                    const isRevision = approvalState === 'revision_requested';

                    return (
                      <div
                        key={topic.id}
                        className={`bg-slate-900 border rounded-3xl p-5 space-y-3.5 relative shadow-md flex flex-col justify-between ${
                          isCompleted
                            ? 'border-emerald-500/30'
                            : isUnderReview
                            ? 'border-purple-500/50 bg-purple-950/10'
                            : isApproved
                            ? 'border-emerald-500/30'
                            : 'border-slate-800'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="truncate flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded font-mono font-bold text-[9px] bg-slate-800 text-amber-400 border border-slate-700">
                                  {topic.unitNumber || 'UNIT 1'}
                                </span>
                                <span className="text-[10px] font-mono font-bold text-slate-400">{topic.teacherId}</span>
                              </div>
                              <h4 className="font-bold text-sm text-slate-100 mt-1 truncate">{topic.topicTitle}</h4>
                              <p className="text-[11px] text-slate-400">{targetTeacher?.name || topic.teacherId} • {topic.subject}</p>
                            </div>
                            <button
                              onClick={() => handleRemoveTopic(topic.id)}
                              className="text-slate-500 hover:text-red-400 text-xs p-1"
                              title="Delete Assigned Topic"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Status Badge */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {isCompleted ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                ✓ Delivered On-Time
                              </span>
                            ) : isApproved ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" /> Subtopics Approved
                              </span>
                            ) : isUnderReview ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1 animate-pulse">
                                🔔 Subtopics Awaiting Approval
                              </span>
                            ) : isRevision ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-300 border border-red-500/30">
                                ⚠️ Revision Requested
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                                ⏳ Waiting for Teacher Subtopics
                              </span>
                            )}
                          </div>

                          {/* Subtopics Sequence List */}
                          <div className="space-y-1.5">
                            <div className="text-[10px] text-slate-400 font-bold flex items-center justify-between">
                              <span className="flex items-center gap-1 text-slate-300">
                                <Layers className="w-3 h-3 text-purple-400" />
                                Subtopics Sequence ({topic.subtopics?.length || topic.proposedSubtopics?.length || 0}):
                              </span>
                              <button
                                type="button"
                                onClick={() => handleOpenReviewModal(topic)}
                                className="text-[10px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-0.5 hover:underline"
                              >
                                <Edit3 className="w-2.5 h-2.5" /> Edit / Reorder
                              </button>
                            </div>

                            {(topic.subtopics && topic.subtopics.length > 0) || (topic.proposedSubtopics && topic.proposedSubtopics.length > 0) ? (
                              <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                                {(topic.subtopics && topic.subtopics.length > 0 ? topic.subtopics : topic.proposedSubtopics || []).map((st, idx) => (
                                  <div
                                    key={idx}
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800/80 text-[11px] text-slate-200 font-medium flex items-center gap-2 group hover:border-purple-500/30 transition-colors"
                                  >
                                    <span className="font-mono font-extrabold text-[10px] text-purple-400 bg-purple-500/10 px-1.5 py-0.2 rounded border border-purple-500/20 shrink-0">
                                      #{idx + 1}
                                    </span>
                                    <span className="truncate flex-1 flex items-center justify-between gap-2">
                                      <span className="truncate">{st}</span>
                                      {topic.subtopicItems?.find(item => item.name.trim().toLowerCase() === st.trim().toLowerCase())?.isApproved === false && (
                                        <span className="px-1.5 py-0.5 text-[8px] font-bold bg-amber-500/20 border border-amber-500/30 text-amber-300 rounded-full shrink-0">
                                          pending approval
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-500 italic block py-1">
                                Teacher has not proposed subtopics yet
                              </span>
                            )}

                            {/* Approved Admin Guidelines / Comment */}
                            {topic.adminApprovalComment && (
                              <div className="mt-2 p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/25 text-[11px] space-y-1">
                                <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
                                  <span className="flex items-center gap-1">
                                    <MessageSquare className="w-3 h-3" /> Approval Note:
                                  </span>
                                  <button
                                    onClick={() => handleOpenReviewModal(topic)}
                                    className="text-emerald-400/70 hover:text-emerald-300 underline font-normal lowercase"
                                  >
                                    edit
                                  </button>
                                </div>
                                <p className="text-slate-200 italic font-medium">"{topic.adminApprovalComment}"</p>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-950 space-y-2">
                          {/* Quick Actions */}
                          {isUnderReview && (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleOpenReviewModal(topic)}
                                className="flex-1 py-1.5 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1"
                              >
                                <MessageSquare className="w-3.5 h-3.5" /> Review &amp; Comment
                              </button>
                              <button
                                onClick={() => {
                                  const names = (topic.proposedSubtopics && topic.proposedSubtopics.length > 0)
                                    ? topic.proposedSubtopics
                                    : (topic.subtopics && topic.subtopics.length > 0)
                                    ? topic.subtopics
                                    : [];
                                  if (names.length === 0) {
                                    handleOpenReviewModal(topic);
                                    return;
                                  }
                                  const quickItems: SubtopicItem[] = names.map((name, idx) => ({
                                    id: `sub-qa-${idx}-${Date.now()}`,
                                    name: name.trim(),
                                    status: 'pending' as const,
                                  }));
                                  handleDirectApprove(topic.id, quickItems, '', topic.topicTitle);
                                }}
                                className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> Quick Approve
                              </button>
                            </div>
                          )}

                          {isApproved && (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleOpenReviewModal(topic)}
                                className="flex-[2] py-2 bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/30 text-indigo-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Manage Subtopics
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm("Change subtopics status back to 'Subtopics Needed' (Pending Teacher Input)?")) {
                                    StorageService.resetSubtopicsApprovalState(topic.id);
                                    refreshState();
                                  }
                                }}
                                className="flex-1 py-2 bg-rose-600/15 hover:bg-rose-600/25 border border-rose-500/30 text-rose-400 font-bold text-[10px] rounded-xl flex items-center justify-center gap-1 transition-colors"
                                title="Require Teacher to Submit Subtopics"
                              >
                                Reset Status
                              </button>
                            </div>
                          )}

                          {!isUnderReview && !isApproved && !isCompleted && (
                            <button
                              onClick={() => handleOpenReviewModal(topic)}
                              className="w-full py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold text-xs rounded-xl flex items-center justify-center gap-1"
                            >
                              <Edit3 className="w-3 h-3" /> Manage Subtopics
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
        )
      )}


      {/* ─── DEDICATED FACULTY TIME WALLETS & BACKLOG ACCOUNTING ─── */}
      {currentPage === 'admin_wallet' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
                  Faculty Time Wallets & Backlog Accounting
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    Institutional Ledger
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  Monitor banked faculty surplus minutes, inspect immutable audit trails, and offset historical late backlogs.
                </p>
              </div>
            </div>
          </div>

          {/* Institutional KPI Cards */}
          {(() => {
            let totalSurplusBanked = 0;
            let totalLateBacklog = 0;
            let totalTransfersApplied = 0;
            let teachersWithWallet = 0;

            teachers.forEach((t) => {
              const w = StorageService.getTimeWalletInfo(t.teacherId);
              const b = StorageService.getLateBacklogInfo(t.teacherId);
              totalSurplusBanked += w.balance;
              totalLateBacklog += b.remainingBacklogMinutes;
              totalTransfersApplied += w.totalAppliedToBacklog;
              if (w.balance > 0) teachersWithWallet += 1;
            });

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-indigo-900/50 bg-gradient-to-br from-indigo-950/50 via-slate-900/80 to-slate-900/60 p-5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">Total Banked Surplus</div>
                  <div className="mt-2 text-3xl font-black text-indigo-200 font-mono">+{totalSurplusBanked} min</div>
                  <p className="mt-1 text-[11px] text-slate-400">Across {teachersWithWallet} faculty members with active balances.</p>
                </div>

                <div className="rounded-2xl border border-rose-900/40 bg-gradient-to-br from-rose-950/40 via-slate-900/80 to-slate-900/60 p-5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">Total Faculty Backlog</div>
                  <div className="mt-2 text-3xl font-black text-rose-300 font-mono">{totalLateBacklog} min</div>
                  <p className="mt-1 text-[11px] text-slate-400">Historical missed lecture quotas requiring extension.</p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Offsets Transferred</div>
                  <div className="mt-2 text-2xl font-bold text-purple-400 font-mono">-{totalTransfersApplied} min</div>
                  <p className="mt-1 text-[11px] text-slate-400">Wallet balance applied directly to clear backlogs.</p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Faculty Members</div>
                  <div className="mt-2 text-2xl font-bold text-slate-100 font-mono">{teachers.length} Active</div>
                  <p className="mt-1 text-[11px] text-slate-400">Academic staff monitored under quota tracking.</p>
                </div>
              </div>
            );
          })()}

          {/* Faculty Wallet Roster Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <span>👨‍🏫 Faculty Balances & Backlogs Matrix</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Live wallet reserves, unfulfilled historical quotas, and fast action triggers</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 border-b border-slate-800/80 text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Faculty Member</th>
                    <th className="px-3 py-3">Subject / Dept</th>
                    <th className="px-3 py-3">Daily Target</th>
                    <th className="px-3 py-3 text-indigo-400">Time Wallet</th>
                    <th className="px-3 py-3 text-slate-400">Raw Shortfall</th>
                    <th className="px-3 py-3 text-purple-400">Transferred</th>
                    <th className="px-3 py-3 text-rose-400">Net Late Backlog</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {teachers.map((t) => {
                    const w = StorageService.getTimeWalletInfo(t.teacherId);
                    const b = StorageService.getLateBacklogInfo(t.teacherId);

                    return (
                      <tr key={t.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3 font-medium text-slate-200">
                          <div className="font-bold text-slate-100">{t.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{t.teacherId}</div>
                        </td>
                        <td className="px-3 py-3 text-slate-400">
                          {StorageService.getTeacherAssignedSubjects(t).join(', ') || t.subject || t.department}
                        </td>
                        <td className="px-3 py-3 text-slate-300 font-mono">{t.dailyTargetMinutes || 120}m</td>
                        <td className="px-3 py-3 font-mono font-bold text-indigo-300">
                          {w.balance > 0 ? `+${w.balance} min` : '0 min'}
                        </td>
                        <td className="px-3 py-3 font-mono text-slate-400">{b.rawHistoricalShortfall}m</td>
                        <td className="px-3 py-3 font-mono text-purple-400">-{w.totalAppliedToBacklog}m</td>
                        <td className="px-3 py-3 font-mono font-bold">
                          <span className={b.remainingBacklogMinutes > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                            {b.remainingBacklogMinutes > 0 ? `${b.remainingBacklogMinutes} min` : '✓ 0 min'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {w.balance > 0 && b.remainingBacklogMinutes > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const toApply = Math.min(w.balance, b.remainingBacklogMinutes);
                                  StorageService.applyWalletToBacklog(t.teacherId, toApply, 'Admin');
                                  setTeachers(StorageService.getTeachers());
                                  if (onRefreshData) onRefreshData();
                                }}
                                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-lg transition-all shadow-sm cursor-pointer"
                              >
                                ⚡ Apply ({Math.min(w.balance, b.remainingBacklogMinutes)}m)
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setAdminInspectDailyLogsTeacherId(t.teacherId)}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 text-[10px] font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1 border border-slate-700/60"
                              title="Inspect Day-by-Day Recording and Backlog Logs"
                            >
                              📅 Daily Logs
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setExtTeacherId(t.teacherId);
                                const bk = StorageService.getTeacherExtensionBreakdown(t.teacherId);
                                setExtAllowedMinutes(bk.suggestedExtensionMinutes);
                                setExtTopicIds(bk.undeliveredTopics.map((top) => top.id));
                                setShowExtensionModal(true);
                              }}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-semibold rounded-lg transition-colors cursor-pointer"
                            >
                              ⏱️ Extension
                            </button>
                            <button
                              type="button"
                              onClick={() => setRefreshingTeacher(t)}
                              className="px-2.5 py-1 bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-800/50 text-emerald-300 text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                              title="Reset faculty delivery metrics and backlogs to 0 for a fresh cycle (keeps videos safe)"
                            >
                              <RotateCcw className="w-2.5 h-2.5 text-emerald-400" />
                              <span>Refresh</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Institutional Transaction Audit Log */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <span>📜 Institutional Wallet Transaction Audit Trail</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Complete record of surplus earnings and backlog offsets across all faculty</p>
              </div>
            </div>

            {(() => {
              const allTxs = StorageService.getWalletTransactions().sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
              );

              if (allTxs.length === 0) {
                return (
                  <div className="p-8 text-center text-xs text-slate-500 italic">
                    No transactions recorded yet across the institution.
                  </div>
                );
              }

              return (
                <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                  {allTxs.map((tx) => {
                    const teacherObj = teachers.find((u) => u.teacherId.toUpperCase() === tx.teacherId.toUpperCase());
                    const name = teacherObj?.name || tx.teacherId;

                    return (
                      <div
                        key={tx.id}
                        className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="font-semibold text-slate-200 flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                tx.type === 'deposit_surplus' ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-purple-400 shadow-sm shadow-purple-400/50'
                              }`}
                            />
                            <span className="font-bold text-slate-100">{name} ({tx.teacherId})</span>
                            <span className="text-slate-500 font-mono text-[10px]">• {tx.date}</span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                              {tx.type === 'deposit_surplus' ? 'Surplus Earned' : 'Applied to Backlog'}
                            </span>
                            {tx.appliedBy && (
                              <span className="text-[10px] text-slate-500">
                                By {tx.appliedBy}
                              </span>
                            )}
                          </div>
                          {tx.note && <div className="text-[11px] text-slate-400">{tx.note}</div>}
                        </div>

                        <div
                          className={`text-sm font-mono font-black shrink-0 ${
                            tx.type === 'deposit_surplus' ? 'text-emerald-400' : 'text-purple-300'
                          }`}
                        >
                          {tx.type === 'deposit_surplus' ? `+${tx.amount}m` : `-${tx.amount}m`}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}


      {/* PAGE 3: 👨‍🏫 FACULTY ROSTER & CREDENTIALS MANAGEMENT */}

      {/* ─── PAGE: 🏖️ FACULTY DAY OFFS & APPROVED LEAVES MANAGEMENT HUB ─── */}
      {currentPage === 'admin_leaves' && (() => {
        if (!checkHasAdminPermission('manage_leaves')) {
          return <AdminPermissionRestrictedCard moduleName="Day Offs & Leave Approvals" requiredPermission="manage_leaves" />;
        }
        const todayKey = StorageService.toLocalDateKey(new Date());
        const yesterdayObj = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 1);
        const yesterdayKey = StorageService.toLocalDateKey(yesterdayObj);
        const allGrants = StorageService.getDayOffGrants();
        const todayLeaves = allGrants.filter((g) => g.date === todayKey);
        const yesterdayLeaves = allGrants.filter((g) => g.date === yesterdayKey);
        const upcomingLeaves = allGrants.filter((g) => g.date > todayKey);

        return (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/30 flex items-center justify-center">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
                    Faculty Day Offs & Approved Leaves Hub
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      0 min Target • No Backlog
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Grant official leaves for yesterday (retroactive backlog clearance), today, or upcoming schedules.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    setDayOffTeacherId(teachers[0]?.teacherId || '');
                    setShowDayOffModal(true);
                  }}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-1.5 transition-all cursor-pointer hover:scale-[1.02]"
                >
                  <span>🏖️</span> Grant New Day Off / Leave
                </button>
              </div>
            </div>

            {/* 4 Summary Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-emerald-900/50 bg-gradient-to-br from-emerald-950/50 via-slate-900/80 to-slate-900/60 p-5 relative overflow-hidden">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center justify-between">
                  <span>Excused Today</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">Active</span>
                </div>
                <div className="mt-2 text-3xl font-black text-emerald-200 font-mono">{todayLeaves.length} Faculty</div>
                <p className="mt-1 text-[11px] text-slate-400">
                  {todayLeaves.length > 0 ? todayLeaves.map((l) => l.teacherName).join(', ') : 'No faculty on leave today'}
                </p>
              </div>

              <div className="rounded-2xl border border-indigo-900/40 bg-gradient-to-br from-indigo-950/40 via-slate-900/80 to-slate-900/60 p-5 relative overflow-hidden">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 flex items-center justify-between">
                  <span>Excused Yesterday</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono font-bold">Retroactive</span>
                </div>
                <div className="mt-2 text-3xl font-black text-indigo-200 font-mono">{yesterdayLeaves.length} Faculty</div>
                <p className="mt-1 text-[11px] text-slate-400">
                  {yesterdayLeaves.length > 0 ? yesterdayLeaves.map((l) => l.teacherName).join(', ') : 'No retroactive leaves for yesterday'}
                </p>
              </div>

              <div className="rounded-2xl border border-purple-900/40 bg-gradient-to-br from-purple-950/40 via-slate-900/80 to-slate-900/60 p-5 relative overflow-hidden">
                <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400 flex items-center justify-between">
                  <span>Upcoming Leaves</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono font-bold">Scheduled</span>
                </div>
                <div className="mt-2 text-3xl font-black text-purple-200 font-mono">{upcomingLeaves.length} Scheduled</div>
                <p className="mt-1 text-[11px] text-slate-400">Pre-approved upcoming leaves</p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 relative overflow-hidden">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Total Leaves Logged</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono font-bold">All-time</span>
                </div>
                <div className="mt-2 text-3xl font-black text-slate-100 font-mono">{allGrants.length} Records</div>
                <p className="mt-1 text-[11px] text-slate-400">Complete institutional leave record</p>
              </div>
            </div>

            {/* Quick Grant Banner Card */}
            <div className="p-5 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/40 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="font-extrabold text-slate-100 text-sm flex items-center gap-2">
                  <span>💡 Need to clear yesterday&apos;s unfulfilled quota or excuse a teacher?</span>
                </h4>
                <p className="text-xs text-slate-300">
                  Granting a Day Off for yesterday immediately sets yesterday&apos;s required recording target to <strong>0 min</strong> and wipes out any shortfall/backlog debt!
                </p>
              </div>
              <button
                onClick={() => {
                  setDayOffTeacherId(teachers[0]?.teacherId || '');
                  setShowDayOffModal(true);
                }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/30 shrink-0 cursor-pointer"
              >
                + Grant Day Off Now
              </button>
            </div>

            {/* Complete Leaves Roster */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-100 text-sm flex items-center gap-2">
                  <span>📋 Approved Faculty Leaves ({allGrants.length})</span>
                </h3>
              </div>

              {allGrants.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500 italic bg-slate-950/50 rounded-2xl border border-slate-800/80">
                  No faculty leaves granted yet. Click &quot;Grant New Day Off / Leave&quot; above to excuse any teacher.
                </div>
              ) : (
                <div className="divide-y divide-slate-800/80">
                  {allGrants.map((grant) => {
                    const isPast = grant.date < todayKey && grant.date !== yesterdayKey;
                    const isToday = grant.date === todayKey;
                    const isYesterday = grant.date === yesterdayKey;
                    const isUpcoming = grant.date > todayKey;

                    return (
                      <div key={grant.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-100 text-sm">{grant.teacherName}</span>
                            <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 font-bold">
                              {grant.teacherId}
                            </span>
                            {isYesterday ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                Yesterday (Excused)
                              </span>
                            ) : isToday ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
                                Today (Active Leave)
                              </span>
                            ) : isUpcoming ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                Upcoming Scheduled
                              </span>
                            ) : isPast ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] text-slate-400 bg-slate-800">
                                Past Leave
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] text-slate-400 bg-slate-800">
                                Excused
                              </span>
                            )}
                          </div>

                          <div className="text-slate-300 text-xs flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
                            <span className="text-emerald-400 font-mono font-bold">
                              📅 {grant.date}{grant.endDate ? ` to ${grant.endDate}` : ''}
                            </span>
                            <span>•</span>
                            <span>Category: <strong className="text-slate-200">{grant.reason}</strong></span>
                            {grant.notes && (
                              <>
                                <span>•</span>
                                <span className="text-slate-400 italic">&quot;{grant.notes}&quot;</span>
                              </>
                            )}
                          </div>

                          <div className="text-[10px] text-slate-500">
                            Granted by {grant.grantedBy} on {new Date(grant.grantedAt).toLocaleString()}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            StorageService.revokeDayOff(grant.id);
                            setTeachers(StorageService.getTeachers());
                            setRefreshCounter((c) => c + 1);
                            if (onRefreshData) onRefreshData();
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white font-bold text-xs transition-all self-start md:self-center cursor-pointer"
                        >
                          Revoke Leave
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* PAGE: 🤝 PR GAMIFICATION, TIERS & OUTREACH WAR ROOM */}
      {currentPage === 'admin_pr' && (
        !checkHasAdminPermission('manage_pr') ? (
          <AdminPermissionRestrictedCard moduleName="PR Team & Outreach War Room" requiredPermission="manage_pr" />
        ) : (
          <PrManagementSection
            onRefreshData={onRefreshData}
            refreshTrigger={refreshTrigger}
          />
        )
      )}

      {/* PAGE: 💻 WEB DEVELOPMENT MANAGEMENT & ALL-WORK MASTER */}
      {currentPage === 'admin_web_dev' && (
        !checkHasAdminPermission('manage_webdev') ? (
          <AdminPermissionRestrictedCard moduleName="Web Dev War Room" requiredPermission="manage_webdev" />
        ) : (
          <AdminWebDevSection
            currentUser={activeAdminUser}
          />
        )
      )}

      {/* PAGE: 💼 SALES CRM, LEADS & CALL CENTER WAR ROOM */}
      {currentPage === 'admin_sales_crm' && (
        !checkHasAdminPermission('manage_sales') ? (
          <AdminPermissionRestrictedCard moduleName="Sales CRM & Call Center" requiredPermission="manage_sales" />
        ) : (
          <AdminSalesCrmSection
            currentUser={activeAdminUser}
            onRefreshData={onRefreshData}
          />
        )
      )}

      {/* PAGE: 👥 HR MODULE — TEAM ALLOCATION, TASKS, SUBMISSIONS & POINTS */}
      {currentPage === 'admin_hr' && (
        <HrPortalView
          currentUser={activeAdminUser}
          currentPage={currentPage}
          onPageChange={onPageChange}
          refreshTrigger={refreshTrigger}
          onOpenOnboardHr={() => {
            setOnboardInitialData({ role: 'hr' });
            setShowOnboardModal(true);
          }}
        />
      )}


      {currentPage === 'admin_faculty' && (() => {
        if (!checkHasAdminPermission('manage_faculty')) {
          return <AdminPermissionRestrictedCard moduleName="Faculty & Staff Roster" requiredPermission="manage_faculty" />;
        }
        const activeStaff = allEmployees.filter((u) => !u.isOffboarded);
        const teachersCount = activeStaff.filter((u) => u.role === 'teacher').length;
        const prHeadCount = activeStaff.filter((u) => u.role === 'pr_head').length;
        const prInternCount = activeStaff.filter((u) => u.role === 'pr_intern').length;
        const prTotalCount = prHeadCount + prInternCount;
        const webDevCount = activeStaff.filter((u) => u.role === 'web_developer' || u.role === 'web_dev_manager').length;
        const salesCount = activeStaff.filter((u) => u.role === 'sales').length;
        const hrCount = activeStaff.filter((u) => u.role === 'hr').length;
        const adminCount = activeStaff.filter((u) => u.role === 'admin').length;
        const offboardedCount = allEmployees.filter((u) => u.isOffboarded).length;

        const roleTabs = [
          { id: 'all' as const, label: '🌐 All Modules', count: activeStaff.length, icon: Users },
          { id: 'teacher' as const, label: '🎓 Teacher Module', count: teachersCount, icon: GraduationCap },
          { id: 'pr_module' as const, label: '🤝 PR Module', count: prTotalCount, icon: Award },
          { id: 'sales' as const, label: '📞 Sales Module', count: salesCount, icon: PhoneCall },
          { id: 'web_developer' as const, label: '💻 Web Dev Module', count: webDevCount, icon: Code2 },
          { id: 'hr' as const, label: '👥 HR Module', count: hrCount, icon: Users },
          { id: 'admin' as const, label: '🛡️ Admin Module', count: adminCount, icon: ShieldCheck },
          ...(offboardedCount > 0 ? [{ id: 'offboarded' as const, label: 'Offboarded / Left', count: offboardedCount, icon: UserX }] : []),
        ];

        const filteredEmployees = allEmployees.filter((emp) => {
          if (employeeRoleFilter === 'offboarded') {
            if (!emp.isOffboarded) return false;
          } else {
            if (emp.isOffboarded) return false;
            if (employeeRoleFilter !== 'all') {
              if (employeeRoleFilter === 'web_developer') {
                if (emp.role !== 'web_developer' && emp.role !== 'web_dev_manager') return false;
              } else if (employeeRoleFilter === 'pr_module') {
                if (emp.role !== 'pr_intern' && emp.role !== 'pr_head') return false;
              } else if (emp.role !== employeeRoleFilter) {
                return false;
              }
            }
          }
          if (!searchTeacherQuery.trim()) return true;
          const q = searchTeacherQuery.toLowerCase();
          return (
            emp.name.toLowerCase().includes(q) ||
            emp.teacherId.toLowerCase().includes(q) ||
            (emp.username && emp.username.toLowerCase().includes(q)) ||
            (emp.department && emp.department.toLowerCase().includes(q)) ||
            (emp.subject && emp.subject.toLowerCase().includes(q))
          );
        });

        const handleCopyUserCredentials = (u: User) => {
          const readablePassword = StorageService.getReadablePassword(u);
          
          const text = `AIW Portal Login Credentials:
Name: ${u.name}
Role: ${u.role.toUpperCase()} (${u.department})
Employee ID: ${u.teacherId}
Username: ${u.username || u.teacherId.toLowerCase()}
Password: ${readablePassword}
Portal URL: ${window.location.origin}`;

          navigator.clipboard.writeText(text).then(() => {
            setCopiedEmployeeId(u.id || u.teacherId);
            setTimeout(() => setCopiedEmployeeId(null), 2500);
          });
        };

        const handleSendWelcomeEmail = async (u: User) => {
          const empEmail = (u.email || '').trim() || `${u.username || u.teacherId.toLowerCase()}@aew.com`;
          setSendingWelcomeEmailId(u.id || u.teacherId);
          
          try {
            const readablePassword = StorageService.getReadablePassword(u);

            const res = await notificationService.notifyEmployeeWelcome({
              employeeEmail: empEmail,
              employeeName: u.name,
              employeeId: u.teacherId,
              role: u.role,
              department: u.department,
              subject: u.subject,
              username: u.username || u.teacherId.toLowerCase(),
              password: readablePassword,
              joiningDate: u.joiningDate,
              adminTier: u.adminTier,
              adminPermissions: u.adminPermissions,
              webDevTitle: u.webDevTitle,
              crmRole: u.crmRole,
              prTier: u.prTier,
            });

            if (res.success) {
              setWelcomeEmailToast({
                id: u.id || u.teacherId,
                status: (res.status as any) || 'delivered',
                message: res.status === 'simulated' ? `Logged in simulated audit (${empEmail})` : `Welcome email delivered to ${empEmail}!`,
              });
            } else {
              setWelcomeEmailToast({
                id: u.id || u.teacherId,
                status: 'failed',
                message: res.error || `Failed to dispatch email to ${empEmail}`,
              });
            }
          } catch (err: any) {
            setWelcomeEmailToast({
              id: u.id || u.teacherId,
              status: 'failed',
              message: err?.message || 'Error communicating with notification server',
            });
          } finally {
            setSendingWelcomeEmailId(null);
            setTimeout(() => {
              setWelcomeEmailToast(null);
            }, 4500);
          }
        };

        return (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[11px] font-mono font-bold tracking-wide mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> INSTITUTIONAL ROSTER & ACCESS GOVERNANCE
                </div>
                <h2 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight flex items-center gap-2">
                  <Users className="w-6 h-6 text-indigo-400" /> Employee & Faculty Directory ({allEmployees.length})
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Manage active employees across all roles, inspect credentials, configure admin access privileges, and provision new staff.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative w-full sm:w-60">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by name, ID, role..."
                    value={searchTeacherQuery}
                    onChange={(e) => setSearchTeacherQuery(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowAllPasswords(!showAllPasswords);
                    setRevealedPasswordId(null);
                  }}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                    showAllPasswords
                      ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  }`}
                  title="Toggle showing all employee passwords in readable normal words"
                >
                  {showAllPasswords ? <Eye className="w-4 h-4 text-emerald-400" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
                  <span>{showAllPasswords ? 'Passwords: Normal Words' : 'Show Passwords'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const nextExpand = !expandAllEmployeeCards;
                    setExpandAllEmployeeCards(nextExpand);
                    setExpandedEmployeeCardIds({});
                  }}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                    expandAllEmployeeCards
                      ? 'bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border-indigo-500/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  }`}
                  title="Expand or collapse all smaller module details inside employee cards"
                >
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${expandAllEmployeeCards ? 'rotate-180 text-indigo-400' : 'text-slate-400'}`} />
                  <span>{expandAllEmployeeCards ? 'Collapse Card Details' : 'Expand All Details'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAdminAccessGuide(true)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  title="View What All Admins Can Access Across Portal"
                >
                  <Shield className="w-4 h-4 text-rose-400" /> Admin Access Matrix
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const defaultRoleForFilter =
                      employeeRoleFilter === 'teacher' ? 'teacher' :
                      employeeRoleFilter === 'pr_module' || employeeRoleFilter === 'pr_intern' ? 'pr_intern' :
                      employeeRoleFilter === 'pr_head' ? 'pr_head' :
                      employeeRoleFilter === 'sales' ? 'sales' :
                      employeeRoleFilter === 'web_developer' ? 'web_developer' :
                      employeeRoleFilter === 'hr' ? 'hr' :
                      employeeRoleFilter === 'admin' ? 'admin' : undefined;
                    setOnboardInitialData(defaultRoleForFilter ? { role: defaultRoleForFilter } : undefined);
                    setShowOnboardModal(true);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-xs rounded-xl shadow-md shrink-0 flex items-center gap-1.5 cursor-pointer hover:scale-[1.02] transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>
                    {employeeRoleFilter === 'teacher' ? '+ Onboard Teacher' :
                     employeeRoleFilter === 'pr_module' || employeeRoleFilter === 'pr_intern' || employeeRoleFilter === 'pr_head' ? '+ Onboard PR Member' :
                     employeeRoleFilter === 'sales' ? '+ Onboard Sales Rep' :
                     employeeRoleFilter === 'web_developer' ? '+ Onboard Developer' :
                     employeeRoleFilter === 'hr' ? '+ Onboard HR Manager' :
                     employeeRoleFilter === 'admin' ? '+ Onboard Admin' : '+ Onboard Employee'}
                  </span>
                </button>
              </div>
            </div>

            {/* Bifurcated Module Filter Tabs */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {roleTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isSelected =
                    employeeRoleFilter === tab.id ||
                    (tab.id === 'pr_module' && (employeeRoleFilter === 'pr_head' || employeeRoleFilter === 'pr_intern'));
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setEmployeeRoleFilter(tab.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer border ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                          : 'bg-slate-950/70 text-slate-400 border-slate-800/80 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                        isSelected ? 'bg-indigo-800 text-indigo-100' : 'bg-slate-900 text-slate-400'
                      }`}>
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Sub-filter when PR Module is active */}
              {(employeeRoleFilter === 'pr_module' || employeeRoleFilter === 'pr_head' || employeeRoleFilter === 'pr_intern') && (
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-amber-950/20 border border-amber-500/30 rounded-2xl text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-amber-300 text-[11px] px-2">🤝 PR Module Breakdown:</span>
                    <button
                      type="button"
                      onClick={() => setEmployeeRoleFilter('pr_module')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                        employeeRoleFilter === 'pr_module' ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      All PR ({prTotalCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmployeeRoleFilter('pr_head')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                        employeeRoleFilter === 'pr_head' ? 'bg-purple-500 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      👑 PR Heads ({prHeadCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmployeeRoleFilter('pr_intern')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                        employeeRoleFilter === 'pr_intern' ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      🎖️ PR Representatives ({prInternCount})
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPageChange('admin_pr')}
                    className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 font-bold text-[11px] cursor-pointer"
                  >
                    Open PR War Room ➔
                  </button>
                </div>
              )}
            </div>

            {filteredEmployees.length === 0 ? (
              <div className="p-16 text-center bg-slate-950 rounded-3xl border border-slate-800 space-y-3">
                <div className="text-4xl">👥</div>
                <div className="font-bold text-slate-200 text-base">No Employees Found</div>
                <p className="text-xs text-slate-400">
                  {searchTeacherQuery ? 'Try clearing your search query' : 'Click "+ Onboard Employee" to register a new employee.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOnboardInitialData(undefined);
                    setShowOnboardModal(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow cursor-pointer inline-flex items-center gap-1.5 mt-2"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Onboard New Employee
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredEmployees.map((t) => {
                  const isTeacher = t.role === 'teacher';
                  const isPr = t.role === 'pr_intern';
                  const isPrHead = t.role === 'pr_head';
                  const isDev = t.role === 'web_developer' || t.role === 'web_dev_manager';
                  const isSales = t.role === 'sales';
                  const isAdmin = t.role === 'admin';

                  const displayPassword = StorageService.getReadablePassword(t);
                  const isPasswordRevealed = showAllPasswords
                    ? revealedPasswordId !== (t.id || t.teacherId)
                    : revealedPasswordId === (t.id || t.teacherId);
                  const isCopied = copiedEmployeeId === (t.id || t.teacherId);

                  const roleBadgeConfig = {
                    teacher: { label: 'FACULTY / SME', color: 'bg-purple-500/10 text-purple-400 border-purple-500/30' },
                    pr_head: { label: 'PR HEAD', color: 'bg-purple-500/10 text-purple-400 border-purple-500/30' },
                    pr_intern: { label: 'PR REP', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
                    web_developer: { label: 'WEB DEVELOPER', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
                    web_dev_manager: { label: 'DEV ARCHITECT', color: 'bg-sky-500/10 text-sky-400 border-sky-500/30' },
                    sales: { label: 'SALES REP', color: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
                    hr: { label: 'HR MANAGER', color: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30' },
                    admin: { label: 'OPERATIONS ADMIN', color: 'bg-rose-500/10 text-rose-400 border-rose-500/30' },
                  }[t.role] || { label: t.role.toUpperCase(), color: 'bg-slate-800 text-slate-300 border-slate-700' };

                  return (
                    <div
                      key={t.id || t.teacherId}
                      className={`bg-slate-950 border rounded-2xl p-5 space-y-4 shadow-lg transition-all flex flex-col justify-between ${
                        t.isOffboarded ? 'border-red-500/30 bg-red-950/10 opacity-80' : 'border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Header: Role Badge, ID & Actions */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${roleBadgeConfig.color}`}>
                                {roleBadgeConfig.label}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 text-indigo-300 border border-slate-800">
                                {t.teacherId}
                              </span>
                              {t.isOffboarded && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/20 text-red-300 border border-red-500/40">
                                  OFFBOARDED / LEFT
                                </span>
                              )}
                              {isAdmin && t.adminTier && (
                                <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-rose-950/60 text-rose-300 border border-rose-700/40">
                                  {t.adminTier.replace('_', ' ').toUpperCase()}
                                </span>
                              )}
                            </div>
                            <h4 className="font-extrabold text-sm text-slate-100 truncate">{t.name}</h4>
                            <p className="text-xs text-slate-400 truncate">{t.department}</p>
                            {(() => {
                              const teacherSubjs = StorageService.getTeacherAssignedSubjects(t);
                              const displaySubs = teacherSubjs.length > 0 ? teacherSubjs : [t.subject || 'Engineering'];
                              return (
                                <div className="flex flex-wrap items-center gap-1 mt-1.5">
                                  {displaySubs.map((s, sIdx) => (
                                    <span
                                      key={sIdx}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 max-w-[220px] truncate"
                                      title={s}
                                    >
                                      <BookOpen className="w-2.5 h-2.5 shrink-0 text-indigo-400" />
                                      <span className="truncate">{s}</span>
                                    </span>
                                  ))}
                                  {displaySubs.length > 1 && (
                                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                      {displaySubs.length} Subjects
                                    </span>
                                  )}
                                </div>
                              );
                            })()}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {(isPr || isPrHead) && (
                              <button
                                type="button"
                                onClick={() => handleOpenAdjustPrCommission(t)}
                                className="p-1.5 rounded-lg text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 transition-colors cursor-pointer"
                                title="Adjust PR Tier Commission %"
                              >
                                <Percent className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleOpenOffboardOrDelete(t)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                              title={t.isOffboarded ? "Delete or Reactivate Record" : "Offboard or Delete Employee"}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* OFFBOARDED STATUS BANNER */}
                        {t.isOffboarded && (
                          <div className="p-2.5 rounded-xl bg-red-950/40 border border-red-500/30 text-xs flex items-center justify-between">
                            <div>
                              <span className="font-bold text-red-300 block text-[11px]">⚠️ Account Offboarded / Relieved</span>
                              <span className="text-red-400/80 text-[10px]">{t.offboardReason || 'Left organization'}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleReactivateEmployee(t)}
                              className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] cursor-pointer shadow transition-colors"
                            >
                              Reactivate
                            </button>
                          </div>
                        )}

                        {/* CREDENTIALS BADGE & ACTIONS */}
                        <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-400 flex items-center gap-1 font-medium">
                              <UserIcon className="w-3 h-3 text-indigo-400" /> Username:
                            </span>
                            <span className="font-mono font-bold text-slate-200 select-all">{t.username || t.teacherId.toLowerCase()}</span>
                          </div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-400 flex items-center gap-1 font-medium">
                              <Lock className="w-3 h-3 text-purple-400" /> Password:
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-emerald-300 text-[11px] font-bold select-all px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                                {isPasswordRevealed ? displayPassword : '••••••••'}
                              </span>
                              <button
                                type="button"
                                onClick={() => setRevealedPasswordId(
                                  revealedPasswordId === (t.id || t.teacherId) ? null : (t.id || t.teacherId)
                                )}
                                className="text-slate-400 hover:text-slate-200 p-0.5 cursor-pointer"
                                title={isPasswordRevealed ? 'Hide password' : 'Show password in normal words'}
                              >
                                {isPasswordRevealed ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                              </button>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between flex-wrap gap-1.5">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyUserCredentials(t)}
                                className="px-2 py-1 rounded text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center gap-1 transition-all cursor-pointer"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" /> Copied!
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3 text-indigo-400" /> Copy Login
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSendWelcomeEmail(t)}
                                disabled={sendingWelcomeEmailId === (t.id || t.teacherId)}
                                className="px-2 py-1 rounded text-[10px] font-bold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 hover:text-indigo-200 border border-indigo-500/30 flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                                title="Send / Resend Welcome Email with Credentials"
                              >
                                {sendingWelcomeEmailId === (t.id || t.teacherId) ? (
                                  <>
                                    <Loader2 className="w-3 h-3 animate-spin text-indigo-400" /> Sending...
                                  </>
                                ) : welcomeEmailToast && welcomeEmailToast.id === (t.id || t.teacherId) ? (
                                  welcomeEmailToast.status === 'failed' ? (
                                    <>
                                      <X className="w-3 h-3 text-red-400" /> Error
                                    </>
                                  ) : (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-400" /> Sent!
                                    </>
                                  )
                                ) : (
                                  <>
                                    <Mail className="w-3 h-3 text-indigo-400" /> Welcome Mail
                                  </>
                                )}
                              </button>
                            </div>
                            <button
                              onClick={() => handleOpenEditTeacher(t)}
                              className="px-2 py-1 rounded text-[10px] font-medium text-indigo-400 hover:text-indigo-300 hover:bg-indigo-950/40 border border-indigo-900/40 transition-colors cursor-pointer"
                              title="Reset Password & Credentials"
                            >
                              Reset / Edit
                            </button>
                            {isTeacher && (
                              <button
                                type="button"
                                onClick={() => setRefreshingTeacher(t)}
                                className="px-2 py-1 rounded text-[10px] font-medium text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40 border border-emerald-900/40 transition-colors cursor-pointer flex items-center gap-1"
                                title="Refresh faculty portal metrics: resets on-time submission rate & backlogs to 0 while keeping submitted videos safe"
                              >
                                <RotateCcw className="w-2.5 h-2.5 text-emerald-400" />
                                <span>Refresh</span>
                              </button>
                            )}
                          </div>
                          {welcomeEmailToast && welcomeEmailToast.id === (t.id || t.teacherId) && (
                            <div className={`text-[10px] px-2.5 py-1 rounded-lg mt-1 font-mono flex items-center justify-between animate-in fade-in duration-150 ${
                              welcomeEmailToast.status === 'failed' ? 'bg-red-500/20 text-red-300 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            }`}>
                              <span>{welcomeEmailToast.message}</span>
                            </div>
                          )}
                        </div>

                        {/* COLLAPSIBLE MODULE DETAILS & ACTIONS ACCORDION */}
                        {(() => {
                          const cardKey = t.id || t.teacherId;
                          const isCardExpanded =
                            expandedEmployeeCardIds[cardKey] !== undefined
                              ? expandedEmployeeCardIds[cardKey]
                              : expandAllEmployeeCards;
                          return (
                            <div className="space-y-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedEmployeeCardIds((prev) => ({
                                    ...prev,
                                    [cardKey]: !isCardExpanded,
                                  }))
                                }
                                className="w-full px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 text-[11px] font-bold text-slate-300 flex items-center justify-between transition-all cursor-pointer"
                              >
                                <span className="flex items-center gap-1.5">
                                  <Layers className="w-3 h-3 text-indigo-400" />
                                  <span>
                                    {isTeacher
                                      ? 'Teacher Module Quotas & Details'
                                      : isPr || isPrHead
                                      ? 'PR Module Tier, Commission & Revenue'
                                      : isSales
                                      ? 'Sales CRM Desk Details'
                                      : isDev
                                      ? 'Web Dev Stack & Role Details'
                                      : 'Admin Permissions & Scope'}
                                  </span>
                                </span>
                                <span className="flex items-center gap-1 text-[10px] font-mono text-indigo-400">
                                  <span>{isCardExpanded ? 'Hide' : 'Show'}</span>
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                      isCardExpanded ? 'rotate-180' : ''
                                    }`}
                                  />
                                </span>
                              </button>

                              {isCardExpanded && (
                                <div className="space-y-2.5 animate-in fade-in duration-150">
                                  {/* ROLE-SPECIFIC INFO */}
                                  {isTeacher && (
                                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2">
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Daily Min Target:</span>
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            onClick={() => handleUpdateTargetMinutes(t.teacherId, -15)}
                                            className="px-1.5 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 font-bold text-slate-200 text-xs flex items-center justify-center cursor-pointer"
                                            title="Decrease by 15 mins"
                                          >
                                            -15m
                                          </button>
                                          <span className="font-mono font-black text-amber-400 text-xs px-1">
                                            {t.dailyTargetMinutes || 120} min
                                          </span>
                                          <button
                                            onClick={() => handleUpdateTargetMinutes(t.teacherId, 15)}
                                            className="px-1.5 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 font-bold text-slate-200 text-xs flex items-center justify-center cursor-pointer"
                                            title="Increase by 15 mins"
                                          >
                                            +15m
                                          </button>
                                        </div>
                                      </div>

                                      <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-800/60">
                                        <span className="text-slate-400 font-medium">Daily Max Limit:</span>
                                        <span className="font-mono font-black text-indigo-300 text-xs">
                                          {t.maxDailyMinutes || (t.dailyTargetMinutes ? t.dailyTargetMinutes * 2 : 240)} min
                                        </span>
                                      </div>

                                      {(() => {
                                        const backlog = StorageService.getPreviousDayBacklog(t.teacherId);
                                        const recorded = StorageService.getMinutesRecordedToday(t.teacherId);
                                        const target = t.dailyTargetMinutes || 120;
                                        const isMet = recorded >= target;

                                        return (
                                          <div className="space-y-0.5 pt-1 border-t border-slate-800/80">
                                            <div className="text-[11px] text-slate-400 flex items-center justify-between">
                                              <span>Recorded Today:</span>
                                              <span className={isMet ? 'text-emerald-400 font-bold' : 'text-slate-300 font-bold'}>
                                                {recorded} / {target} min {isMet ? '✓' : ''}
                                              </span>
                                            </div>
                                            {!backlog.isYesterdayFulfilled && (
                                              <div className="text-[10px] text-amber-400 font-bold">
                                                ⚠️ Yesterday incomplete ({backlog.yesterdayUnfulfilledMinutes}m)
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })()}
                                    </div>
                                  )}

                                  {(isPr || isPrHead) && (
                                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                                      <div className="flex items-center justify-between">
                                        <span className="text-slate-400 font-medium">PR Tier & Rate:</span>
                                        <div className="flex items-center gap-1.5">
                                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                            t.prTier === 'Premium' ? 'bg-purple-500/10 text-purple-400 border-purple-500/30' :
                                            t.prTier === 'Gold' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                                            'bg-slate-800 text-slate-300 border-slate-700'
                                          }`}>
                                            {t.prTier || 'Silver'}
                                          </span>
                                          <span className="font-mono font-bold text-emerald-400 text-xs">
                                            {StorageService.getTierCommissionRate(t.prTier || 'Silver', t)}%
                                          </span>
                                        </div>
                                      </div>
                                      {t.prCustomCommissionRate !== undefined && (
                                        <div className="text-[10px] text-amber-300 font-mono flex items-center justify-between bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                                          <span>★ Flat Override Rate:</span>
                                          <span className="font-bold">{t.prCustomCommissionRate}%</span>
                                        </div>
                                      )}
                                      {t.prCustomTierPercentages && !t.prCustomCommissionRate && (
                                        <div className="text-[9px] text-indigo-300 font-mono flex items-center justify-between bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                                          <span>Custom Tiers:</span>
                                          <span>S:{t.prCustomTierPercentages.Silver ?? 3.3}% G:{t.prCustomTierPercentages.Gold ?? 7}% P:{t.prCustomTierPercentages.Premium ?? 12}%</span>
                                        </div>
                                      )}
                                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                                        <span>Points & Stars:</span>
                                        <span className="font-mono font-bold text-slate-200">
                                          {t.prPoints || 0} pts • {t.prStars || 0} ⭐
                                        </span>
                                      </div>
                                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                                        <span>Sponsor Revenue:</span>
                                        <span className="font-bold text-emerald-400 font-mono">
                                          ₹{(t.totalSponsorshipRevenue || 0).toLocaleString('en-IN')}
                                        </span>
                                      </div>
                                    </div>
                                  )}

                                  {isDev && (
                                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                                      <div className="flex items-center justify-between">
                                        <span className="text-slate-400 font-medium">Job Title:</span>
                                        <span className="font-bold text-slate-200 text-[11px] truncate max-w-[150px]">
                                          {t.webDevTitle || 'Full Stack Developer'}
                                        </span>
                                      </div>
                                      {t.skills && t.skills.length > 0 && (
                                        <div className="flex flex-wrap gap-1 pt-1">
                                          {t.skills.slice(0, 3).map((s) => (
                                            <span key={s} className="px-1.5 py-0.2 rounded text-[9px] bg-slate-800 text-emerald-300 font-mono">
                                              {s}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {isSales && (
                                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                                      <div className="flex items-center justify-between">
                                        <span className="text-slate-400 font-medium">CRM Role:</span>
                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                                          {t.crmRole === 'sales_manager' ? 'Sales Desk Manager' : 'Sales Representative'}
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-slate-400">
                                        Admissions Counselor • Lead Follow-ups
                                      </div>
                                    </div>
                                  )}

                                  {t.role === 'hr' && (
                                    <div className="bg-slate-900 p-3 rounded-xl border border-pink-500/30 space-y-2 text-xs">
                                      <div className="flex items-center justify-between">
                                        <span className="text-slate-400 font-medium">Allotted Scope:</span>
                                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-pink-500/15 text-pink-300 border border-pink-500/30">
                                          {(t.hrAssignedTeams || []).length} Teams • {StorageService.getAllottedMembersForHr(t).length} Staff
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => onPageChange('admin_hr')}
                                        className="text-[11px] font-bold text-pink-400 hover:text-pink-300 underline block cursor-pointer"
                                      >
                                        Allot Teams & Members to this HR →
                                      </button>
                                    </div>
                                  )}

                                  {isAdmin && (
                                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
                                      <div className="flex items-center justify-between">
                                        <span className="text-slate-400 font-medium">Access Scope:</span>
                                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/10 text-rose-300 border border-rose-500/30">
                                          {t.adminTier === 'super_admin' || !t.adminPermissions
                                            ? 'SUPER ADMIN (Full 9)'
                                            : `${t.adminPermissions.length} / 9 Modules`}
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => setShowAdminAccessGuide(true)}
                                        className="text-[10px] text-rose-400 hover:text-rose-300 underline block cursor-pointer"
                                      >
                                        Inspect All Active Admin Permissions →
                                      </button>
                                    </div>
                                  )}

                                  {/* Joining Date */}
                                  <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                                    <span className="text-slate-400">Joining Date:</span>
                                    <span className="font-mono font-bold text-indigo-300">
                                      {t.joiningDate || t.firstLoginDate || '2026-08-25'}
                                    </span>
                                  </div>

                                  {/* Super Admin Granted Features Badge */}
                                  {t.customFeatures && t.customFeatures.length > 0 && (
                                    <div className="bg-amber-950/20 p-2.5 rounded-xl border border-amber-500/30 flex items-center justify-between text-xs">
                                      <span className="text-amber-300 font-bold flex items-center gap-1.5 text-[11px]">
                                        <Crown className="w-3.5 h-3.5 text-amber-400" /> Super Admin Grants:
                                      </span>
                                      <span className="font-mono font-bold text-amber-300 text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                                        {t.customFeatures.length} Feature{t.customFeatures.length > 1 ? 's' : ''}
                                      </span>
                                    </div>
                                  )}

                                  <div className="space-y-1.5 pt-1">
                                    <button
                                      onClick={() => handleOpenEditTeacher(t)}
                                      className="w-full py-2 bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/30 text-indigo-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                                    >
                                      <Key className="w-3.5 h-3.5" /> Edit Password & Profile
                                    </button>

                                    {(isPr || isPrHead) && (
                                      <button
                                        type="button"
                                        onClick={() => handleOpenAdjustPrCommission(t)}
                                        className="w-full py-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                                      >
                                        <Award className="w-3.5 h-3.5 text-amber-400" /> Adjust Commission % & Tier ({StorageService.getTierCommissionRate(t.prTier || 'Silver', t)}%)
                                      </button>
                                    )}

                                    {isTeacher && (
                                      <button
                                        type="button"
                                        onClick={() => setRefreshingTeacher(t)}
                                        className="w-full py-2 bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/30 text-emerald-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                                        title="Refresh faculty portal metrics: resets on-time submission rate & backlogs to 0 while keeping submitted videos safe"
                                      >
                                        <RotateCcw className="w-3.5 h-3.5 text-emerald-400" /> Portal Refresh (Start from 0)
                                      </button>
                                    )}

                                    {(!activeAdminUser.adminTier || activeAdminUser.adminTier === 'super_admin' || activeAdminUser.teacherId.toUpperCase() === 'ADMIN-01' || activeAdminUser.teacherId.toUpperCase() === 'ADMIN') && (
                                      <button
                                        type="button"
                                        onClick={() => onPageChange('super_admin_panel')}
                                        className="w-full py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 font-bold text-[11px] rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                                      >
                                        <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> Feature Entitlements
                                      </button>
                                    )}

                                    {t.teacherId.toUpperCase() !== 'ADMIN-01' && t.teacherId.toUpperCase() !== activeAdminUser.teacherId.toUpperCase() && (
                                      <button
                                        type="button"
                                        onClick={() => handleOpenOffboardOrDelete(t, 'delete')}
                                        className="w-full py-1.5 bg-red-600/15 hover:bg-red-600/25 border border-red-500/30 text-red-300 font-bold text-[11px] rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5 text-red-400" /> Delete / Offboard Employee
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* PAGE 4: 📚 SUBJECT REFERENCE LIBRARY MANAGER */}
      {currentPage === 'admin_resources' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-emerald-400" /> PYQs &amp; Reference Materials Access Control ({subjectReferences.length})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Assign specific PYQ banks and study materials to selected teachers. Teachers only see PYQs/resources explicitly granted to them.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Department Filter */}
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5">
                <span className="text-[11px] font-semibold text-slate-400">Department:</span>
                <select
                  value={adminResourceDeptFilter}
                  onChange={(e) => setAdminResourceDeptFilter(e.target.value)}
                  className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="all" className="bg-slate-900 text-slate-200">All Departments ({subjectReferences.length})</option>
                  {canonicalDepartments.map((d) => (
                    <option key={d} value={d} className="bg-slate-900 text-slate-200">{d}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => handleOpenSubjectRefModal()}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <FolderPlus className="w-4 h-4" /> + Attach Subject Material
              </button>
            </div>
          </div>

          {filteredAdminSubjectReferences.length === 0 ? (
            <div className="p-16 text-center bg-slate-950 rounded-3xl border border-slate-800 space-y-3">
              <div className="text-4xl">📚</div>
              <div className="font-bold text-slate-200 text-base">
                {subjectReferences.length === 0 ? 'No Subject Resources Configured Yet' : 'No Resources Found For Selected Department'}
              </div>
              <p className="text-xs text-slate-400">
                {subjectReferences.length === 0 
                  ? 'Click "+ Attach Subject Material" to link Google Drive course folders to subjects.'
                  : 'Try switching the department filter to "All Departments" or attach a new resource.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredAdminSubjectReferences.map((sref) => (
                <div key={sref.id} className="bg-slate-950 border border-emerald-500/30 rounded-2xl p-5 space-y-3 flex flex-col justify-between shadow-md hover:border-emerald-500/50 transition-colors">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {sref.subjectName}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300">
                            {sref.department || 'General'}
                          </span>
                        </div>
                        <h4 className="font-extrabold text-sm text-slate-100 mt-1 leading-snug">{sref.title}</h4>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleOpenSubjectRefModal(sref)}
                          className="text-slate-400 hover:text-emerald-400 text-xs p-1.5 rounded hover:bg-slate-900 transition-colors"
                          title="Edit Reference Material"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleRemoveSubjectRef(sref.id)}
                          className="text-slate-500 hover:text-red-400 text-xs p-1.5 rounded hover:bg-slate-900 transition-colors"
                          title="Remove Reference Material"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {sref.notes && (
                      <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800 text-[11px] text-slate-300 italic">
                        "{sref.notes}"
                      </div>
                    )}

                    {/* Teacher Access Summary */}
                    <div className={`p-2.5 rounded-xl border text-[11px] space-y-1 ${
                      sref.assignedTeacherIds && sref.assignedTeacherIds.length > 0
                        ? 'bg-indigo-950/30 border-indigo-500/30'
                        : 'bg-amber-950/20 border-amber-500/30'
                    }`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-200">
                          {sref.assignedTeacherIds && sref.assignedTeacherIds.length > 0
                            ? `🔒 Access Granted (${sref.assignedTeacherIds.length})`
                            : '⚠️ No Teachers Assigned'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenSubjectRefModal(sref)}
                          className="text-[10px] font-bold text-indigo-300 hover:text-indigo-200 underline cursor-pointer"
                        >
                          Manage Access
                        </button>
                      </div>
                      {sref.assignedTeacherIds && sref.assignedTeacherIds.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {sref.assignedTeacherIds.map((tid) => {
                            const matched = teachers.find((t) => t.teacherId.toUpperCase() === tid.toUpperCase());
                            return (
                              <span key={tid} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-indigo-200">
                                {matched ? `${matched.name} (${tid})` : tid}
                              </span>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-[10px] text-amber-300">
                          Hidden from all teachers until you grant access.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-900">
                    <a
                      href={sref.referenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-2 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <BookMarked className="w-3.5 h-3.5" /> Open Google Drive Material ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PAGE 5: 🎬 LECTURE SUBMISSIONS & DIRECTIVES AUDIT (ORGANIZED BY TEACHER & UNITWISE) */}
      {currentPage === 'admin_lectures' && (
        !checkHasAdminPermission('manage_lectures') ? (
          <AdminPermissionRestrictedCard moduleName="Lecture Quality Audits & Remarks" requiredPermission="manage_lectures" />
        ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
          
          {/* HEADER & GLOBAL STATS */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
            <div className="space-y-1">
              <h2 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight flex items-center gap-2.5">
                <Video className="w-6 h-6 text-purple-400" />
                Faculty Lecture Directory & Quality Audits
              </h2>
              <p className="text-xs text-slate-400">
                All submitted sessions organized by Faculty and Unit with real-time directives & teacher acknowledgments.
              </p>
            </div>

            {/* Quick Metrics Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1.5 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-300 font-semibold flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-indigo-400" />
                <strong>{lectures.length}</strong> Total Lectures
              </span>
              <span className="px-3 py-1.5 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-300 font-semibold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <strong>
                  {Math.floor(lectures.reduce((sum, l) => sum + (l.durationMinutes || 45), 0) / 60)}h {lectures.reduce((sum, l) => sum + (l.durationMinutes || 45), 0) % 60}m
                </strong> ({lectures.reduce((sum, l) => sum + (l.durationMinutes || 45), 0)}m Total)
              </span>
              <span className="px-3 py-1.5 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-300 font-semibold flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-purple-400" />
                <strong>{teachers.length}</strong> Faculty Members
              </span>
            </div>
          </div>

          {/* SEARCH & DUAL FILTER CONTROLS */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by lecture title, topic, subtopic, faculty name, or unit..."
                  value={searchLectureQuery}
                  onChange={(e) => setSearchLectureQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-8 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500 shadow-inner"
                />
                {searchLectureQuery && (
                  <button 
                    onClick={() => setSearchLectureQuery('')} 
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              {(selectedTeacherLectureFilter !== 'all' || selectedUnitLectureFilter !== 'all' || searchLectureQuery) && (
                <button
                  onClick={() => {
                    setSelectedTeacherLectureFilter('all');
                    setSelectedUnitLectureFilter('all');
                    setSearchLectureQuery('');
                  }}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-colors shrink-0 flex items-center gap-1.5"
                >
                  <X className="w-3.5 h-3.5" /> Reset Filters
                </button>
              )}
            </div>

            {/* 1. TEACHER FILTER BAR */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3 h-3 text-indigo-400" />
                Filter by Faculty Member:
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setSelectedTeacherLectureFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    selectedTeacherLectureFilter === 'all'
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                      : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  <span>🌟 All Faculty</span>
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-900/60 font-mono">
                    {lectures.length}
                  </span>
                </button>

                {teachers.map((t) => {
                  const tLecs = lectures.filter((l) => l.teacherId.toUpperCase() === t.teacherId.toUpperCase());
                  const isSelected = selectedTeacherLectureFilter.toUpperCase() === t.teacherId.toUpperCase();

                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTeacherLectureFilter(isSelected ? 'all' : t.teacherId)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20 border border-amber-400'
                          : 'bg-slate-950/80 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <span>👨‍🏫 {t.name}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                        isSelected ? 'bg-slate-950 text-amber-300' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {tLecs.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. UNIT FILTER BAR */}
            {allAvailableUnits.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Folder className="w-3 h-3 text-amber-400" />
                  Filter by Unit / Module:
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setSelectedUnitLectureFilter('all')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      selectedUnitLectureFilter === 'all'
                        ? 'bg-indigo-600 text-white font-bold shadow-sm'
                        : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    All Units
                  </button>

                  {allAvailableUnits.map((unit) => {
                    const isSelected = selectedUnitLectureFilter === unit;
                    return (
                      <button
                        key={unit}
                        onClick={() => setSelectedUnitLectureFilter(isSelected ? 'all' : unit)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                          isSelected
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 font-bold shadow-sm'
                            : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
                        }`}
                      >
                        <span>📦 {unit}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* TEACHER-GROUPED & UNITWISE LECTURES LIST */}
          {teacherOrganizedLectures.length === 0 ? (
            <div className="p-16 text-center bg-slate-950 rounded-3xl border border-slate-800 space-y-3">
              <div className="text-4xl">📂</div>
              <div className="font-bold text-slate-200 text-base">No Lecture Submissions Matching Filters</div>
              <p className="text-xs text-slate-400">Try clearing the search query or teacher/unit filter to view all lectures.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {teacherOrganizedLectures.map((teacherGroup) => {
                const isCollapsed = collapsedTeacherIds.has(teacherGroup.teacherId.toUpperCase());

                return (
                  <div 
                    key={teacherGroup.teacherId} 
                    className="bg-slate-950/70 border-2 border-slate-800/90 rounded-3xl overflow-hidden shadow-xl transition-all"
                  >
                    {/* TEACHER ACCORDION HEADER BANNER */}
                    <div 
                      onClick={() => toggleCollapseTeacher(teacherGroup.teacherId.toUpperCase())}
                      className="p-5 md:p-6 bg-gradient-to-r from-slate-900 via-slate-900/90 to-purple-950/30 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-amber-400 flex items-center justify-center font-black text-slate-950 text-lg shadow-lg shadow-indigo-950/40 shrink-0">
                          👨‍🏫
                        </div>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-base md:text-lg font-black text-slate-100 tracking-tight">
                              {teacherGroup.teacherName}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                              {teacherGroup.teacherId}
                            </span>
                            <span className="text-slate-600">•</span>
                            <span className="text-xs font-semibold text-amber-400">
                              {teacherGroup.subject}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400">{teacherGroup.department}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end md:self-center">
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-xl text-slate-200">
                            📹 {teacherGroup.totalLectures} Lectures
                          </span>
                          <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-xl text-amber-300">
                            ⏱️ {teacherGroup.totalDuration}m ({Math.floor(teacherGroup.totalDuration / 60)}h {teacherGroup.totalDuration % 60}m)
                          </span>
                          <span className="px-2.5 py-1 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-300 font-bold">
                            📦 {teacherGroup.units.length} Units Active
                          </span>
                        </div>

                        <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-100 shrink-0">
                          {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                        </div>
                      </div>
                    </div>

                    {/* TEACHER CONTENT: UNIT-WISE BREAKDOWN */}
                    {!isCollapsed && (
                      <div className="p-5 md:p-6 space-y-6">
                        {teacherGroup.units.length === 0 ? (
                          <div className="p-8 text-center bg-slate-900/40 border border-slate-800/60 rounded-2xl text-slate-400 text-xs italic">
                            No lecture sessions delivered yet by {teacherGroup.teacherName}.
                          </div>
                        ) : (
                          teacherGroup.units.map((unitGroup) => (
                            <div 
                              key={unitGroup.unitName} 
                              className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-md space-y-4 p-4 md:p-5"
                            >
                              {/* UNIT HEADER RIBBON */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                                <div className="flex items-center gap-2.5">
                                  <div className="px-3 py-1 rounded-xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/40 text-indigo-300 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                                    <Folder className="w-3.5 h-3.5 text-indigo-400" />
                                    {unitGroup.unitName}
                                  </div>
                                  <span className="text-xs font-bold text-slate-200">
                                    {unitGroup.lectures.length} {unitGroup.lectures.length === 1 ? 'Lecture' : 'Lectures'} Delivered
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                  <div className="text-[11px] text-slate-400 flex items-center gap-2">
                                    <span>Unit Duration:</span>
                                    <strong className="text-amber-300 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                                      {unitGroup.totalDuration} min ({Math.round((unitGroup.totalDuration / 60) * 10) / 10} hrs)
                                    </strong>
                                  </div>

                                  <button
                                    onClick={() => onPageChange('thumbnail_generator')}
                                    className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                                  >
                                    <ImageIcon className="w-3.5 h-3.5" /> Unit Thumbnails & ZIP
                                  </button>
                                </div>
                              </div>

                              {/* LECTURES IN THIS UNIT */}
                              <div className="space-y-3.5">
                                {unitGroup.lectures.map((lec) => (
                                  <div 
                                    key={lec.id} 
                                    className="bg-slate-950/90 border border-slate-800/80 hover:border-slate-700/90 rounded-2xl p-4 md:p-5 space-y-3.5 transition-all shadow-sm"
                                  >
                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                      <div className="space-y-1.5 flex-1">
                                          <div className="flex flex-wrap items-center gap-2 text-xs">
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                              {unitGroup.unitName}
                                            </span>
                                            <span className="font-bold text-amber-400">
                                              ⏱️ {lec.durationMinutes || 45} min
                                            </span>
                                            <span className="text-slate-600">•</span>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                              lec.status === 'on_time'
                                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                            }`}>
                                              {lec.status === 'on_time' ? '✓ On-Time Submission' : '⚠️ Late Submission'}
                                            </span>
                                            {lec.reuploadedAt && (
                                              <>
                                                <span className="text-slate-600">•</span>
                                                <span 
                                                  title={`Video replaced (v${(lec.reuploadCount || 0) + 1}) on ${new Date(lec.reuploadedAt).toLocaleString()}`}
                                                  className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40 flex items-center gap-1"
                                                >
                                                  <span>🔄 v{(lec.reuploadCount || 0) + 1} Reuploaded</span>
                                                </span>
                                              </>
                                            )}
                                            <span className="text-slate-600">•</span>
                                            <span className="text-[10px] text-slate-500 font-mono">
                                              {new Date(lec.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                          </div>

                                          <h4 className="text-base font-extrabold text-slate-100">{lec.title}</h4>

                                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400 pt-0.5">
                                            <span className="font-semibold text-slate-300">Topic: {lec.primaryTopic}</span>
                                            {lec.videoParts && lec.videoParts.length > 1 && (
                                              <>
                                                <span className="text-slate-600">•</span>
                                                <span className="px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30 text-[11px] font-bold text-indigo-300">
                                                  🎬 {lec.videoParts.length} Videos Uploaded
                                                </span>
                                              </>
                                            )}
                                            {lec.subtopics && lec.subtopics.length > 0 && (
                                              <>
                                                <span className="text-slate-600">•</span>
                                                {lec.subtopics.map((st, i) => (
                                                  <span key={i} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
                                                    #{st}
                                                  </span>
                                                ))}
                                              </>
                                            )}
                                          </div>

                                          {/* Multi-Video Per-Part Details */}
                                          {lec.videoParts && lec.videoParts.length > 0 && (
                                            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                              {lec.videoParts.map((vp, vIdx) => (
                                                <div
                                                  key={vp.id || vIdx}
                                                  className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1 text-[11px]"
                                                >
                                                  <div className="flex items-center justify-between gap-2">
                                                    <span className="font-bold text-slate-100 truncate">
                                                      #{vIdx + 1} {vp.partTitle}
                                                    </span>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                      <span className="font-mono text-emerald-400 font-bold text-[10px]">
                                                        {vp.durationMinutes}m
                                                      </span>
                                                      {vp.notesUrl && (
                                                        <a
                                                          href={vp.notesUrl}
                                                          target="_blank"
                                                          rel="noreferrer"
                                                          className="px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-semibold text-[10px]"
                                                        >
                                                          Notes ↗
                                                        </a>
                                                      )}
                                                      <a
                                                        href={vp.url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 font-semibold text-[10px]"
                                                      >
                                                        {vp.linkType === 'youtube' ? 'YouTube' : 'Drive'} ↗
                                                      </a>
                                                    </div>
                                                  </div>
                                                  {vp.description && (
                                                    <p className="text-[11px] text-slate-400 leading-snug">{vp.description}</p>
                                                  )}
                                                  {vp.coveredSubtopics && vp.coveredSubtopics.length > 0 && (
                                                    <div className="flex flex-wrap gap-1 pt-0.5">
                                                      {vp.coveredSubtopics.map((st) => (
                                                        <span key={st} className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[9px]">
                                                          {st}
                                                        </span>
                                                      ))}
                                                    </div>
                                                  )}
                                                </div>
                                              ))}
                                            </div>
                                          )}

                                          {lec.reuploadReason && (
                                            <div className="text-[11px] text-purple-300 bg-purple-950/40 border border-purple-500/30 rounded-xl px-3 py-1.5 flex items-center gap-1.5 w-fit">
                                              <span className="font-bold">🔄 Re-upload Changelog:</span>
                                              <span className="italic">"{lec.reuploadReason}"</span>
                                              {lec.reuploadedAt && (
                                                <span className="text-[10px] text-purple-400 font-mono">
                                                  ({new Date(lec.reuploadedAt).toLocaleDateString()})
                                                </span>
                                              )}
                                            </div>
                                          )}
                                      </div>

                                      {/* Action Buttons */}
                                      <div className="flex items-center gap-2 shrink-0 self-end md:self-start">
                                        <button
                                          onClick={() => onPageChange('thumbnail_generator')}
                                          className="px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold text-xs hover:bg-amber-500/25 flex items-center gap-1.5 transition-colors shadow-sm"
                                        >
                                          <ImageIcon className="w-3.5 h-3.5" /> 16:9 Thumbnail
                                        </button>

                                        {lec.notesUrl && (
                                          <a
                                            href={lec.notesUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="px-3 py-2 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs hover:bg-emerald-600/30 flex items-center gap-1.5 transition-colors"
                                          >
                                            <FileText className="w-3.5 h-3.5" /> Notes PDF
                                          </a>
                                        )}

                                        {(lec.youtubeUrl || lec.driveUrl) && (
                                          <a
                                            href={lec.youtubeUrl || lec.driveUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs hover:bg-slate-700 hover:text-white flex items-center gap-1.5 transition-colors"
                                            title="Open video URL directly in new tab"
                                          >
                                            <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
                                            <span>{lec.youtubeUrl ? 'YouTube' : 'Drive'}</span>
                                          </a>
                                        )}

                                        <button
                                          onClick={() => setSelectedLectureForPreview(lec)}
                                          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-md"
                                        >
                                          <Eye className="w-3.5 h-3.5" /> Inspect Video
                                        </button>

                                        <button
                                          onClick={() => {
                                            setRemarkingLectureId(remarkingLectureId === lec.id ? null : lec.id);
                                            setRemarkInput('');
                                          }}
                                          className="px-3.5 py-2 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-300 font-bold text-xs hover:bg-purple-600/30 flex items-center gap-1.5 transition-colors"
                                        >
                                          <MessageCircle className="w-3.5 h-3.5" /> Write Directive
                                        </button>
                                      </div>
                                    </div>

                                    {/* Inline Write Directive Form */}
                                    {remarkingLectureId === lec.id && (
                                      <div className="p-4 bg-purple-950/30 border border-purple-500/40 rounded-2xl space-y-3 text-xs shadow-inner">
                                        <div className="font-bold text-purple-200">
                                          Post Directive / Quality Remark for {lec.teacherName}:
                                        </div>
                                        <textarea
                                          rows={2}
                                          placeholder="e.g. Solve 2 additional numerical problems on this unit topic in the next session."
                                          value={remarkInput}
                                          onChange={(e) => setRemarkInput(e.target.value)}
                                          className="w-full bg-slate-950 border border-purple-500/40 rounded-xl p-3 text-slate-100 focus:outline-none"
                                        />
                                        <div className="flex justify-end gap-2">
                                          <button
                                            onClick={() => setRemarkingLectureId(null)}
                                            className="px-4 py-1.5 text-slate-400 hover:text-slate-200"
                                          >
                                            Cancel
                                          </button>
                                          <button
                                            onClick={() => handleSendAdminRemark(lec.id)}
                                            className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-md"
                                          >
                                            Post Directive
                                          </button>
                                        </div>
                                      </div>
                                    )}

                                    {/* Posted Admin Directives with Teacher Acknowledgment Status */}
                                    {lec.adminRemarks && lec.adminRemarks.length > 0 && (
                                      <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
                                            💬 Posted Admin Directives ({lec.adminRemarks.length}):
                                          </span>
                                          {lec.adminRemarks.some((r) => r.isAcknowledged) && (
                                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1">
                                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                              {lec.adminRemarks.filter((r) => r.isAcknowledged).length} Acknowledged
                                            </span>
                                          )}
                                        </div>

                                        <div className="space-y-2">
                                          {lec.adminRemarks.map((rem) => (
                                            <div 
                                              key={rem.id} 
                                              className={`text-xs p-3.5 rounded-xl border space-y-2 transition-all ${
                                                rem.isAcknowledged 
                                                  ? 'bg-gradient-to-r from-emerald-950/20 via-slate-900/60 to-slate-900/40 border-emerald-500/30 shadow-sm' 
                                                  : 'bg-purple-950/20 border-purple-500/30'
                                              }`}
                                            >
                                              <div className="text-slate-200 italic font-medium leading-relaxed">
                                                "{rem.remarkText}"
                                              </div>

                                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60 text-[10px]">
                                                <span className="text-slate-400 font-normal">
                                                  Posted by <strong className="text-slate-300">{rem.adminName}</strong>
                                                </span>

                                                {rem.isAcknowledged ? (
                                                  <span className="font-bold text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1 shadow-sm">
                                                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                                    ✓ Acknowledged by {rem.acknowledgedByName || lec.teacherName} {rem.acknowledgedAt ? `on ${new Date(rem.acknowledgedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}` : ''}
                                                  </span>
                                                ) : (
                                                  <span className="font-semibold text-amber-300 bg-amber-500/15 px-2.5 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                                                    <Clock className="w-3 h-3 text-amber-400" />
                                                    ⏳ Pending Teacher Acknowledgment
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        )
      )}

      {/* MODAL: ADMIN REVIEWS & MANAGES SUBTOPICS */}
      {reviewingTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-7 space-y-5 my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Review & Manage Subtopics
                </h3>
                <p className="text-xs text-slate-400">{reviewingTopic.teacherId} • {reviewingTopic.subject}</p>
              </div>
              <button onClick={() => setReviewingTopic(null)} className="text-slate-400 hover:text-slate-100">✕</button>
            </div>

            <div className="p-4 bg-slate-950 border border-purple-500/20 rounded-2xl space-y-1">
              <input
                type="text"
                value={reviewTopicTitleInput}
                onChange={(e) => setReviewTopicTitleInput(e.target.value)}
                className="w-full bg-transparent font-extrabold text-sm text-slate-100 focus:outline-none focus:border-b focus:border-purple-500 pb-1"
                placeholder="Topic Title"
              />
              <p className="text-xs text-slate-400">Faculty pace their recording deliveries using daily recording targets and upload cutoff timers.</p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-2">
                <label className="block text-slate-300 font-bold">
                  Subtopics List:
                </label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type subtopic name & click + Add"
                    value={reviewSubtopicInput}
                    onChange={(e) => setReviewSubtopicInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddReviewItem();
                      }
                    }}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddReviewItem}
                    className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl"
                  >
                    + Add
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                  <span>Subtopics Sequence & Order:</span>
                  <span className="text-[10px] text-purple-300">▲/▼ Reorder • Type in box to rename</span>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl max-h-80 overflow-y-auto space-y-2.5">
                  {reviewSubtopicItems.length === 0 ? (
                    <div className="text-slate-500 text-center italic py-4">No subtopics in list. Add some above.</div>
                  ) : (
                    reviewSubtopicItems.map((st, i) => (
                      <div
                        key={st.id || i}
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-purple-500/40 flex items-center justify-between gap-2.5 text-xs transition-all shadow-sm"
                      >
                        {/* Sequence Number / Reorder Dropdown */}
                        <div className="flex items-center gap-1 shrink-0 relative">
                          <select
                            value={i + 1}
                            onChange={(e) => handleJumpSubtopic(i, parseInt(e.target.value, 10) - 1)}
                            className="appearance-none font-mono font-extrabold text-[11px] text-purple-300 bg-purple-950/80 px-2 py-1 pr-4 rounded-md border border-purple-500/40 focus:outline-none focus:ring-1 focus:ring-purple-400 cursor-pointer"
                            title="Click to jump to another position"
                          >
                            {reviewSubtopicItems.map((_, idx) => (
                              <option key={idx} value={idx + 1}>#{idx + 1}</option>
                            ))}
                          </select>
                          <div className="absolute right-1 pointer-events-none text-purple-400 opacity-60">
                            <ChevronDown className="w-2.5 h-2.5" />
                          </div>
                        </div>

                        {/* Direct Editable Subtopic Name Input */}
                        <input
                          type="text"
                          value={st.name}
                          onChange={(e) => handleUpdateSubtopicName(i, e.target.value)}
                          placeholder={`Subtopic #${i + 1} title...`}
                          className="flex-1 bg-slate-950/90 border border-slate-700/80 focus:border-purple-400 rounded-lg px-3 py-1.5 text-slate-100 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-purple-400 transition-colors"
                        />

                        {/* Action Controls: Move Up, Move Down, Delete */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={i === 0}
                            onClick={() => handleMoveSubtopicUp(i)}
                            className="p-1.5 text-slate-300 hover:text-purple-200 hover:bg-purple-600/30 border border-slate-700 rounded-lg disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-slate-500 transition-all cursor-pointer disabled:cursor-not-allowed"
                            title="Move Up in Sequence"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={i === reviewSubtopicItems.length - 1}
                            onClick={() => handleMoveSubtopicDown(i)}
                            className="p-1.5 text-slate-300 hover:text-purple-200 hover:bg-purple-600/30 border border-slate-700 rounded-lg disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-slate-500 transition-all cursor-pointer disabled:cursor-not-allowed"
                            title="Move Down in Sequence"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveReviewItem(i)}
                            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/20 border border-slate-700 rounded-lg transition-all cursor-pointer"
                            title="Delete Subtopic"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Revision Feedback Section */}
              {showRevisionInput ? (
                <div className="p-4 bg-red-950/20 border border-red-500/30 rounded-2xl space-y-2">
                  <label className="block text-red-300 font-bold text-xs">
                    Feedback / Revision Instructions for Teacher:
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Please add 2 more subtopics on dynamic programming optimization techniques."
                    value={revisionFeedback}
                    onChange={(e) => setRevisionFeedback(e.target.value)}
                    className="w-full bg-slate-950 border border-red-500/40 rounded-xl p-2.5 text-slate-100 focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowRevisionInput(false)}
                      className="px-3 py-1.5 text-slate-400 hover:text-slate-200"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleRequestRevisionSubmit}
                      className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl"
                    >
                      Send Revision Request
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Optional Approval Note / Guidelines for Teacher */}
              {!showRevisionInput && (
                <div className="p-3.5 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl space-y-2">
                  <label className="block text-emerald-300 font-bold text-xs flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                      Approval Note / Guidelines for Teacher (Optional):
                    </span>
                    <span className="text-[10px] text-emerald-400/80 font-normal">Sent to faculty upon approval</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Approved! Please cover the 2024 university numerical problem in subtopic #2."
                    value={approvalComment}
                    onChange={(e) => setApprovalComment(e.target.value)}
                    className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl p-2.5 text-slate-100 text-xs focus:outline-none focus:border-emerald-400 placeholder:text-slate-600"
                  />
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                {!showRevisionInput && reviewingTopic.subtopicsApprovalState === 'pending_admin_approval' && (
                  <button
                    type="button"
                    onClick={() => setShowRevisionInput(true)}
                    className="px-3.5 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl font-bold transition-colors"
                  >
                    ⚠️ Request Changes
                  </button>
                )}

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setReviewingTopic(null)}
                    className="px-4 py-2 text-slate-400 hover:text-slate-200 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveClick}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {reviewingTopic.subtopicsApprovalState === 'approved'
                      ? (approvalComment.trim() ? 'Save Changes with Note ✓' : 'Save Sequence & Changes ✓')
                      : reviewSubtopicItems.length === 0
                      ? 'Save Title & Changes ✓'
                      : (approvalComment.trim() ? 'Approve with Comment ✓' : 'Approve & Save Subtopics')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: ONBOARD NEW TEACHER WITH CUSTOM USERNAME & PASSWORD */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-7 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-100">Onboard Faculty & Set Credentials</h3>
                <p className="text-xs text-slate-400">Create user account with custom username and password</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-100">✕</button>
            </div>

            <form onSubmit={handleAddTeacherSubmit} className="space-y-4 text-xs">
              <div className="space-y-3">
                <div className="font-bold text-slate-200 text-xs">1. Profile Details</div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Teacher Unique ID *</label>
                    <input
                      type="text"
                      value={newTeacherId}
                      onChange={(e) => setNewTeacherId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 font-mono uppercase focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Full Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Dr. Harish Mehta"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>
                </div>

                {/* USERNAME & PASSWORD */}
                <div className="p-3.5 bg-slate-950 border border-indigo-500/30 rounded-2xl space-y-3">
                  <div className="font-bold text-indigo-300 text-xs flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-indigo-400" /> 2. Login Credentials Configuration
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Login Username *</label>
                      <input
                        type="text"
                        placeholder="e.g. harish_mehta"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Login Password *</label>
                      <input
                        type="text"
                        placeholder="e.g. teach123"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Civil Engineering"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none"
                  />
                </div>

                {/* MULTI-SUBJECT ASSIGNMENT & CUSTOM SUBJECT */}
                <div className="p-3.5 bg-slate-950 border border-purple-500/30 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-purple-300 text-xs flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                      <span>Assigned Subjects ({newSubjects.length} Assigned)</span>
                    </div>
                    <span className="text-[10px] text-purple-300/80 font-mono">
                      Multiple subjects supported
                    </span>
                  </div>

                  {/* Active Subject Tags */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] text-slate-400 font-medium block">
                      Currently Assigned Subjects (Click ✕ to remove):
                    </label>
                    {newSubjects.length === 0 ? (
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                        <span>No subjects assigned yet. Please add at least 1 subject below.</span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1 bg-slate-900/60 rounded-xl border border-slate-800/80">
                        {newSubjects.map((s, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-500/15 border border-purple-500/30 text-purple-200 group"
                          >
                            {idx === 0 && (
                              <span className="text-[9px] px-1 py-0.2 rounded bg-purple-400/20 text-purple-300 font-mono font-bold" title="Primary subject">
                                ★ Primary
                              </span>
                            )}
                            <span>{s}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveNewSubject(s)}
                              className="text-slate-400 hover:text-red-400 transition-colors p-0.5 rounded cursor-pointer"
                              title={`Remove ${s}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add Custom Subject Input */}
                  <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                    <label className="text-[11px] text-slate-300 font-semibold block">
                      Add Custom Subject (Type any custom subject name):
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Type any custom subject name (e.g. Robotics, AI Ethics, Avionics)..."
                        value={newCustomSubjectInput}
                        onChange={(e) => setNewCustomSubjectInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddNewSubject(newCustomSubjectInput);
                          }
                        }}
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-500 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddNewSubject(newCustomSubjectInput)}
                        disabled={!newCustomSubjectInput.trim()}
                        className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1 transition-all shadow disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Subject</span>
                      </button>
                    </div>
                  </div>

                  {/* Select from Standard / Department Curriculum */}
                  <div className="space-y-1 pt-1 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-[11px]">
                      <label className="text-slate-400 font-medium">
                        Or pick from existing curriculum subjects:
                      </label>
                      <span className="text-[10px] text-slate-500 font-mono">Click to toggle</span>
                    </div>
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pt-1">
                      {availableCurriculumSubjects.map((subName) => {
                        const isSelected = newSubjects.some(
                          (s) => s.toLowerCase() === subName.toLowerCase()
                        );
                        return (
                          <button
                            key={subName}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                handleRemoveNewSubject(subName);
                              } else {
                                handleAddNewSubject(subName);
                              }
                            }}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1 ${
                              isSelected
                                ? 'bg-purple-500 text-slate-950 font-bold shadow-sm'
                                : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-purple-500/40'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}
                            {subName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
                    <input
                      type="email"
                      placeholder="e.g. harish.civil@aew.com"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Daily Min Target (Min)</label>
                    <input
                      type="number"
                      min={15}
                      max={480}
                      step={15}
                      value={newTargetMinutes}
                      onChange={(e) => setNewTargetMinutes(parseInt(e.target.value) || 120)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Joining Date (Start of Backlog)</label>
                    <input
                      type="date"
                      value={newJoiningDate}
                      onChange={(e) => setNewJoiningDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold rounded-xl shadow-md"
                >
                  Onboard Faculty & Save Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT EMPLOYEE CREDENTIALS, PASSWORD & MODULE PROFILE */}
      {editingTeacher && (() => {
        const isEditingTeacherRole = editingTeacher.role === 'teacher';
        const isEditingPrRole = editingTeacher.role === 'pr_intern' || editingTeacher.role === 'pr_head';
        const isEditingSalesRole = editingTeacher.role === 'sales';
        const isEditingDevRole = editingTeacher.role === 'web_developer' || editingTeacher.role === 'web_dev_manager';
        const isEditingAdminRole = editingTeacher.role === 'admin';

        const moduleTag = isEditingTeacherRole
          ? { label: '🎓 Teacher / Academic Module', color: 'bg-purple-500/15 text-purple-300 border-purple-500/30', defaultPass: 'teach123' }
          : isEditingPrRole
          ? { label: '🤝 PR & Sponsorship Module', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30', defaultPass: editingTeacher.role === 'pr_head' ? 'head123' : 'intern123' }
          : isEditingSalesRole
          ? { label: '📞 Sales & CRM Module', color: 'bg-blue-500/15 text-blue-300 border-blue-500/30', defaultPass: 'sales123' }
          : isEditingDevRole
          ? { label: '💻 Web Dev & Engineering Module', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', defaultPass: 'dev123' }
          : { label: '🛡️ Admin & Governance Module', color: 'bg-rose-500/15 text-rose-300 border-rose-500/30', defaultPass: 'admin123' };

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
            <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 md:p-7 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between border-b border-slate-800 pb-3.5">
                <div className="space-y-1">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${moduleTag.color}`}>
                    {moduleTag.label}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-100">Edit Credentials, Password & Profile</h3>
                  <p className="text-xs text-slate-400">
                    {editingTeacher.name} • <span className="font-mono text-indigo-300 font-bold">{editingTeacher.teacherId}</span>
                  </p>
                </div>
                <button onClick={() => setEditingTeacher(null)} className="p-1.5 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800">✕</button>
              </div>

              <form onSubmit={handleSaveEditTeacher} className="space-y-4 text-xs">
                <div className="p-4 bg-slate-950 border border-indigo-500/30 rounded-2xl space-y-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedEditSections((prev) => ({
                        ...prev,
                        credentials: !prev.credentials,
                      }))
                    }
                    className="w-full flex items-center justify-between text-left cursor-pointer"
                  >
                    <div className="font-bold text-indigo-300 text-xs flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-indigo-400" /> 1. Login Credentials (Normal Words)
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        Readable Plain-Word Mode
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-indigo-400 transition-transform duration-200 ${
                          expandedEditSections.credentials ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {expandedEditSections.credentials && (
                    <div className="space-y-3.5 pt-2 border-t border-slate-800/80">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-300 font-semibold mb-1">Username *</label>
                          <input
                            type="text"
                            value={editUsername}
                            onChange={(e) => setEditUsername(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                            required
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-slate-300 font-semibold">Password (Normal Words) *</label>
                            <button
                              type="button"
                              onClick={() => setShowEditPassword(!showEditPassword)}
                              className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                            >
                              {showEditPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                              {showEditPassword ? 'Hide' : 'Show'}
                            </button>
                          </div>
                          <input
                            type={showEditPassword ? 'text' : 'password'}
                            value={editPassword}
                            onChange={(e) => setEditPassword(e.target.value)}
                            placeholder="Type readable password (e.g. teach123)"
                            className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl px-3.5 py-2.5 text-emerald-300 font-mono font-bold focus:outline-none focus:border-emerald-400 text-xs"
                            required
                          />
                        </div>
                      </div>

                      {/* Quick 1-click readable password presets */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800/80">
                        <span className="text-[10px] text-slate-400 font-semibold mr-1">Quick Reset To:</span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditPassword(moduleTag.defaultPass);
                            setShowEditPassword(true);
                          }}
                          className="px-2 py-0.5 rounded bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 font-mono text-[10px] font-bold cursor-pointer"
                        >
                          Default ({moduleTag.defaultPass})
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const cleanName = (editName || editingTeacher.name).split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
                            setEditPassword(`${cleanName}123`);
                            setShowEditPassword(true);
                          }}
                          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-[10px] cursor-pointer"
                        >
                          {((editName || editingTeacher.name).split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'user')}123
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditPassword('aew2026');
                            setShowEditPassword(true);
                          }}
                          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-[10px] cursor-pointer"
                        >
                          aew2026
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. PROFILE & MODULE DETAILS */}
                <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedEditSections((prev) => ({
                        ...prev,
                        profile: !prev.profile,
                      }))
                    }
                    className="w-full font-bold text-slate-200 text-xs flex items-center justify-between text-left cursor-pointer"
                  >
                    <span>2. Employee Profile & Department</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">{editingTeacher.role.replace('_', ' ')}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                          expandedEditSections.profile ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {expandedEditSections.profile && (
                    <div className="space-y-3.5 pt-2 border-t border-slate-800/80">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-300 font-semibold mb-1">Full Name *</label>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
                          <input
                            type="email"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-300 font-semibold mb-1">Department</label>
                          <input
                            type="text"
                            value={editDept}
                            onChange={(e) => setEditDept(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-300 font-semibold mb-1">
                            {isEditingTeacherRole ? 'Joining Date (Backlog Origin)' : 'Official Joining Date'}
                          </label>
                          <input
                            type="date"
                            value={editJoiningDate}
                            onChange={(e) => setEditJoiningDate(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      {!isEditingTeacherRole && (
                        <div>
                          <label className="block text-slate-300 font-semibold mb-1">
                            {isEditingPrRole ? 'PR Outreach Focus / Portfolio' : isEditingSalesRole ? 'Sales Desk / Counseling Scope' : isEditingDevRole ? 'Engineering Focus / Stack' : 'Admin Operational Scope'}
                          </label>
                          <input
                            type="text"
                            value={editSubject}
                            onChange={(e) => setEditSubject(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 3. TEACHER MODULE ONLY: MULTI-SUBJECT ASSIGNMENT & DAILY TARGET */}
                {isEditingTeacherRole && (
                  <div className="p-3.5 bg-slate-950 border border-purple-500/30 rounded-2xl space-y-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedEditSections((prev) => ({
                          ...prev,
                          moduleSpecific: !prev.moduleSpecific,
                        }))
                      }
                      className="w-full flex items-center justify-between text-left cursor-pointer"
                    >
                      <div className="font-bold text-purple-300 text-xs flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                        <span>3. Teacher Module: Subjects & Recording Quota ({editSubjects.length} Assigned)</span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-purple-400 transition-transform duration-200 ${
                          expandedEditSections.moduleSpecific ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {expandedEditSections.moduleSpecific && (
                      <div className="space-y-3 pt-2 border-t border-slate-800/80">
                        <div className="grid grid-cols-2 gap-3 pb-2 border-b border-slate-800/80">
                          <div>
                            <label className="block text-slate-300 font-semibold mb-1">Daily Target (Min)</label>
                            <input
                              type="number"
                              min={15}
                              max={480}
                              step={15}
                              value={editTargetMinutes}
                              onChange={(e) => setEditTargetMinutes(parseInt(e.target.value) || 120)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono font-bold focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-300 font-semibold mb-1">Daily Max Limit (Min)</label>
                            <input
                              type="number"
                              min={60}
                              max={600}
                              step={30}
                              value={editMaxDailyMinutes}
                              onChange={(e) => setEditMaxDailyMinutes(parseInt(e.target.value) || 240)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono font-bold focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Active Subject Tags */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] text-slate-400 font-medium block">
                            Currently Assigned Subjects (Click ✕ to remove):
                          </label>
                          {editSubjects.length === 0 ? (
                            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                              <span>No subjects assigned yet. Please add at least 1 subject below.</span>
                            </div>
                          ) : (
                            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1 bg-slate-900/60 rounded-xl border border-slate-800/80">
                              {editSubjects.map((s, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 group"
                                >
                                  {idx === 0 && (
                                    <span className="text-[9px] px-1 py-0.2 rounded bg-indigo-400/20 text-indigo-300 font-mono font-bold" title="Primary subject">
                                      ★ Primary
                                    </span>
                                  )}
                                  <span>{s}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveEditSubject(s)}
                                    className="text-slate-400 hover:text-red-400 transition-colors p-0.5 rounded cursor-pointer"
                                    title={`Remove ${s}`}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Add Custom Subject Input */}
                        <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                          <label className="text-[11px] text-slate-300 font-semibold block">
                            Add Custom Subject:
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Type any custom subject name..."
                              value={editCustomSubjectInput}
                              onChange={(e) => setEditCustomSubjectInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddEditSubject(editCustomSubjectInput);
                                }
                              }}
                              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddEditSubject(editCustomSubjectInput)}
                              disabled={!editCustomSubjectInput.trim()}
                              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 transition-all shadow disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add</span>
                            </button>
                          </div>
                        </div>

                        {/* Select from Standard / Department Curriculum */}
                        <div className="space-y-1 pt-1 border-t border-slate-800/80">
                          <div className="flex items-center justify-between text-[11px]">
                            <label className="text-slate-400 font-medium">
                              Or pick from curriculum subjects:
                            </label>
                            <span className="text-[10px] text-slate-500 font-mono">Click to toggle</span>
                          </div>
                          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pt-1">
                            {availableCurriculumSubjects.map((subName) => {
                              const isSelected = editSubjects.some(
                                (s) => s.toLowerCase() === subName.toLowerCase()
                              );
                              return (
                                <button
                                  key={subName}
                                  type="button"
                                  onClick={() => {
                                    if (isSelected) {
                                      handleRemoveEditSubject(subName);
                                    } else {
                                      handleAddEditSubject(subName);
                                    }
                                  }}
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1 ${
                                    isSelected
                                      ? 'bg-indigo-500 text-slate-950 font-bold shadow-sm'
                                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-indigo-500/40'
                                  }`}
                                >
                                  {isSelected ? '✓ ' : '+ '}
                                  {subName}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {(editingTeacher.role === 'pr_intern' || editingTeacher.role === 'pr_head') && (
                  <div className="p-3 bg-amber-950/20 border border-amber-500/30 rounded-2xl text-[11px] text-amber-200 flex items-center justify-between">
                    <div>
                      <span className="font-bold block">PR Tier & Commission Share</span>
                      <span className="text-[10px] text-amber-300/80">
                        Active Tier: <strong>{editingTeacher.prTier || 'Silver'}</strong> • Effective Rate: <strong>{StorageService.getTierCommissionRate(editingTeacher.prTier || 'Silver', editingTeacher)}%</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const targetEmp = editingTeacher;
                        setEditingTeacher(null);
                        handleOpenAdjustPrCommission(targetEmp);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] cursor-pointer shrink-0"
                    >
                      Adjust Commission % ➔
                    </button>
                  </div>
                )}

                {isEditingAdminRole && (
                  <div className="p-3 bg-rose-950/20 border border-rose-500/30 rounded-2xl text-[11px] text-rose-200 flex items-center justify-between">
                    <span>Need to customize cross-module feature entitlements?</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTeacher(null);
                        onPageChange('super_admin_panel');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] cursor-pointer"
                    >
                      Super Admin Console ➔
                    </button>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setEditingTeacher(null)}
                    className="px-4 py-2 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold rounded-xl shadow-md cursor-pointer"
                  >
                    Save Password & Profile
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* MODAL 3: ADMIN ASSIGNS TOPICS (COMMA-SEPARATED SUPPORT) */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-7 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" />
                  Assign Syllabus Topics (Single or Bulk)
                </h3>
                <p className="text-xs text-slate-400">Enter one topic or multiple topics separated by commas</p>
              </div>
              <button onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-slate-100">✕</button>
            </div>

            <form onSubmit={handleAssignTopicSubmit} className="space-y-4 text-xs">
              {(() => {
                const selectedTeacherForAssign = teachers.find(
                  (t) => t.teacherId.toUpperCase() === (assignTeacherId || '').toUpperCase()
                );
                const teacherAssignedSubjects = selectedTeacherForAssign
                  ? StorageService.getTeacherAssignedSubjects(selectedTeacherForAssign)
                  : [];

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
                        <span>Assign to Faculty Member *</span>
                        <span className="text-[10px] text-amber-300 font-normal">Click a teacher below to select</span>
                      </label>
                      <select
                        value={assignTeacherId}
                        onChange={(e) => {
                          const newTId = e.target.value;
                          setAssignTeacherId(newTId);
                          const target = teachers.find((u) => u.teacherId === newTId);
                          if (target) {
                            const subjs = StorageService.getTeacherAssignedSubjects(target);
                            setAssignSubject(subjs[0] || target.subject || '');
                          }
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                        required
                      >
                        {!assignTeacherId && <option value="">-- Click to Choose Faculty --</option>}
                        {teachers.map((t) => {
                          const tSubs = StorageService.getTeacherAssignedSubjects(t);
                          return (
                            <option key={t.id} value={t.teacherId}>
                              {t.name} ({t.teacherId}) - {tSubs.join(', ') || t.subject}
                            </option>
                          );
                        })}
                      </select>

                      {/* Interactive One-Click Faculty Chips */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {teachers.map((t) => {
                          const isSelected = (assignTeacherId || '').toUpperCase() === t.teacherId.toUpperCase();
                          const tSubs = StorageService.getTeacherAssignedSubjects(t);
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => {
                                setAssignTeacherId(t.teacherId);
                                setAssignSubject(tSubs[0] || t.subject || '');
                              }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                isSelected
                                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 ring-2 ring-amber-400 font-black'
                                  : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-amber-500/50'
                              }`}
                            >
                              <span>👨‍🏫 {t.name}</span>
                              <span
                                className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                                  isSelected ? 'bg-slate-950 text-amber-300' : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {tSubs.join(', ') || t.subject || t.teacherId}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
                          <span>Target Subject *</span>
                          {teacherAssignedSubjects.length > 1 && (
                            <span className="text-[10px] text-amber-300 font-mono font-bold">
                              {teacherAssignedSubjects.length} subjects assigned
                            </span>
                          )}
                        </label>
                        <select
                          value={assignSubject || teacherAssignedSubjects[0] || ''}
                          onChange={(e) => setAssignSubject(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500 font-medium"
                          required
                        >
                          {teacherAssignedSubjects.length === 0 && <option value="Engineering">Engineering</option>}
                          {teacherAssignedSubjects.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-300 font-semibold mb-1">Target Unit *</label>
                        <select
                          value={assignUnitNumber}
                          onChange={(e) => setAssignUnitNumber(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500 font-mono"
                        >
                          <option value="UNIT 1">UNIT 1</option>
                          <option value="UNIT 2">UNIT 2</option>
                          <option value="UNIT 3">UNIT 3</option>
                          <option value="UNIT 4">UNIT 4</option>
                          <option value="UNIT 5">UNIT 5</option>
                          <option value="UNIT 6">UNIT 6</option>
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300 font-semibold">
                    Primary Topics (Separate multiple with commas) *
                  </label>
                  <span className="text-[10px] text-amber-400 font-mono font-bold">
                    {parsedTopicList.length} topic{parsedTopicList.length === 1 ? '' : 's'} detected
                  </span>
                </div>
                <textarea
                  rows={3}
                  placeholder="e.g. Dynamic Programming, Graph Algorithms, Greedy Strategies, Segment Trees"
                  value={assignTopicInput}
                  onChange={(e) => setAssignTopicInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-amber-500 shadow-inner leading-relaxed"
                  required
                />

                {parsedTopicList.length > 1 && (
                  <div className="mt-2 p-2.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] text-slate-400 font-semibold block">
                      Will create {parsedTopicList.length} individual assigned topics:
                    </span>
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                      {parsedTopicList.map((t, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[10px] font-medium">
                          {idx + 1}. {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Priority</label>
                <select
                  value={assignPriority}
                  onChange={(e) => setAssignPriority(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="normal">Normal</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Admin Guidelines / Directive for Teacher</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Please solve minimum 3 practical numericals in these lectures."
                  value={assignNotes}
                  onChange={(e) => setAssignNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 text-slate-400 hover:text-slate-200 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={parsedTopicList.length === 0}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl shadow-md transition-all disabled:opacity-50"
                >
                  {parsedTopicList.length > 1
                    ? `Assign ${parsedTopicList.length} Topics to Faculty`
                    : 'Assign Topic to Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LATE LECTURE EXTENSIONS */}
      {showExtensionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-7 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-400" />
                  Manage Late Lecture Extensions
                </h3>
                <p className="text-xs text-slate-400">Grant temporary access to record and upload late lectures beyond daily limit</p>
              </div>
              <button onClick={() => { setShowExtensionModal(false); onPageChange('admin_dashboard'); }} className="text-slate-400 hover:text-slate-100">✕</button>
            </div>

            {/* List of Active Extensions */}
            <div className="space-y-2">
              <span className="text-slate-300 font-bold block text-xs">Active & Recent Extensions ({StorageService.getExtensions().length})</span>
              {StorageService.getExtensions().length === 0 ? (
                <p className="text-[11px] text-slate-500 italic p-4 bg-slate-950/40 rounded-2xl border border-slate-800/80 text-center">
                  No active late lecture extensions found.
                </p>
              ) : (
                <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                  {StorageService.getExtensions().map((ext) => {
                    const teacher = teachers.find((t) => t.teacherId === ext.teacherId);
                    const topicNames = ext.assignedTopicIds && ext.assignedTopicIds.length > 0
                      ? ext.assignedTopicIds.map((id) => assignedTopics.find((t) => t.id === id)?.topicTitle || id).join(', ')
                      : 'All Assigned Topics';

                    const nowMs = Date.now();
                    const isExpired = new Date(ext.endWindow).getTime() < nowMs;
                    const isDepleted = (ext.usedMinutes || 0) >= (ext.allowedMinutes || 0);
                    const isActive = !isExpired && !isDepleted;

                    return (
                      <div key={ext.id} className="p-3.5 bg-slate-950/60 rounded-2xl border border-slate-800 flex items-start justify-between gap-3 text-[11px]">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-200">{teacher?.name || ext.teacherId}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              isActive 
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                                : isDepleted 
                                ? 'bg-slate-800 border-slate-700 text-slate-400'
                                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                            }`}>
                              {isActive ? '● Active' : isDepleted ? '● Fully Utilized' : '● Expired'}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                              Marked as Late
                            </span>
                          </div>
                          <div className="text-purple-300 font-medium text-[11px]">
                            Topics: {topicNames}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Window: <strong className="text-slate-300 font-mono">{new Date(ext.startWindow).toLocaleString()} — {new Date(ext.endWindow).toLocaleString()}</strong>
                          </div>
                          <div className="flex items-center gap-2 pt-0.5">
                            <span className="text-[10px] text-slate-400">
                              Capacity: <strong className="text-indigo-300">{ext.usedMinutes} / {ext.allowedMinutes} min</strong> ({Math.max(0, ext.allowedMinutes - ext.usedMinutes)}m left)
                            </span>
                            <div className="flex-1 max-w-32 bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800">
                              <div 
                                className="bg-purple-500 h-full rounded-full transition-all" 
                                style={{ width: `${Math.min(100, Math.round(((ext.usedMinutes || 0) / Math.max(1, ext.allowedMinutes)) * 100))}%` }}
                              />
                            </div>
                          </div>
                          {ext.notes && <span className="text-slate-500 italic block text-[10px]">Reason: "{ext.notes}"</span>}
                        </div>
                        <button
                          onClick={() => {
                            if (window.confirm('Revoke/delete this late lecture extension?')) {
                              StorageService.deleteExtension(ext.id);
                              refreshState();
                            }
                          }}
                          className="text-red-400 hover:text-red-300 font-bold px-2.5 py-1 bg-red-950/30 border border-red-500/20 hover:border-red-500/40 rounded-lg text-[10px] transition-colors shrink-0"
                        >
                          Revoke
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Form to Add New Extension */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!extTeacherId) return;
                if (!extStartWindow || !extEndWindow) {
                  alert('Please set start and end date/time window.');
                  return;
                }
                StorageService.addExtension({
                  teacherId: extTeacherId,
                  assignedTopicIds: extTopicIds,
                  startWindow: new Date(extStartWindow).toISOString(),
                  endWindow: new Date(extEndWindow).toISOString(),
                  allowedMinutes: extAllowedMinutes,
                  notes: extNotes.trim() || undefined,
                });
                setExtNotes('');
                setExtTopicIds([]);
                refreshState();
              }}
              className="space-y-4 text-xs pt-4 border-t border-slate-800"
            >
              <div className="flex items-center justify-between">
                <span className="text-slate-200 font-extrabold block text-xs">Create New Extension Window</span>
                <span className="text-[10px] text-amber-400 font-medium">⚡ Uploads will count as Late Submission</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
                    <span>Select Faculty Member *</span>
                    <span className="text-[10px] text-purple-300 font-normal">Click a teacher below to select</span>
                  </label>
                  <select
                    value={extTeacherId}
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      setExtTeacherId(selectedId);
                      const breakdown = StorageService.getTeacherExtensionBreakdown(selectedId);
                      setExtAllowedMinutes(breakdown.suggestedExtensionMinutes);
                      setExtTopicIds(breakdown.undeliveredTopics.map((t) => t.id));
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-purple-500 font-medium"
                    required
                  >
                    {!extTeacherId && <option value="">-- Choose Faculty Member --</option>}
                    {teachers.map((t) => (
                      <option key={t.id} value={t.teacherId}>
                        {t.name} ({t.teacherId}) - {StorageService.getTeacherAssignedSubjects(t).join(', ') || t.subject}
                      </option>
                    ))}
                  </select>

                  {/* Interactive Faculty Selection Chips */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {teachers.map((t) => {
                      const isSelected = (extTeacherId || '').toUpperCase() === t.teacherId.toUpperCase();
                      const bk = StorageService.getTeacherExtensionBreakdown(t.teacherId);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setExtTeacherId(t.teacherId);
                            setExtAllowedMinutes(bk.suggestedExtensionMinutes);
                            setExtTopicIds(bk.undeliveredTopics.map((top) => top.id));
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${isSelected ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30 ring-2 ring-purple-400 font-black' : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-purple-500/50'}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>👨‍🏫 {t.name}</span>
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${isSelected ? 'bg-purple-900 text-purple-200' : 'bg-slate-800 text-slate-400'}`}>
                            {t.teacherId}
                          </span>
                          {bk.undeliveredTopics.length > 0 && (
                            <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-amber-500 text-slate-950 font-black">
                              {bk.undeliveredTopics.length} pending
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Additional Allowed Recording Minutes *</label>
                  <input
                    type="number"
                    min={15}
                    max={720}
                    step={15}
                    value={extAllowedMinutes}
                    onChange={(e) => setExtAllowedMinutes(parseInt(e.target.value) || 60)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono font-bold text-sm focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>
              </div>

              {/* Comprehensive Live Undelivered Lectures & Missing Time Breakdown */}
              {extBreakdown && (
                <div className="bg-slate-950/90 border border-purple-800/40 rounded-2xl p-4 space-y-3 shadow-inner">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded-lg bg-purple-500/10 text-purple-400 font-extrabold text-xs">📊 Auto-Calculation</span>
                      <span className="text-slate-200 font-bold text-xs">
                        {extBreakdown.undeliveredTopicsCount > 0
                          ? `${extBreakdown.undeliveredTopicsCount} Lecture${extBreakdown.undeliveredTopicsCount > 1 ? 's' : ''} Not Delivered`
                          : 'All Assigned Lectures Delivered'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">Cutoff: <strong className="text-slate-200 font-mono">{extBreakdown.cutoffDisplay}</strong> {extBreakdown.isPassedCutoff ? '(Closed)' : '(Active)'}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold font-mono border ${
                        extBreakdown.totalTimeBacklogMinutes > 0
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      }`}>
                        {extBreakdown.totalTimeBacklogMinutes > 0 ? `${extBreakdown.totalTimeBacklogMinutes}m Time Backlog` : 'Target Fulfilled'}
                      </span>
                    </div>
                  </div>

                  {/* Summary Metric Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800/80">
                      <div className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">Today's Target</div>
                      <div className="font-bold text-slate-100 font-mono text-sm mt-0.5">{extBreakdown.dailyTargetMinutes}m</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">Recorded: <strong className="text-emerald-400">{extBreakdown.minutesRecordedToday}m</strong></div>
                    </div>
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800/80">
                      <div className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">Today's Work</div>
                      <div className={`font-bold font-mono text-sm mt-0.5 ${extBreakdown.todayUndeliveredMinutes > 0 ? (extBreakdown.isPassedCutoff ? 'text-rose-400' : 'text-amber-400') : 'text-emerald-400'}`}>
                        {extBreakdown.todayUndeliveredMinutes}m
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{extBreakdown.todayUndeliveredMinutes > 0 ? (extBreakdown.isPassedCutoff ? 'Overdue cutoff' : 'In progress') : 'Target fulfilled'}</div>
                    </div>
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800/80">
                      <div className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">Historical Backlog</div>
                      <div className={`font-bold font-mono text-sm mt-0.5 ${extBreakdown.pastUndeliveredMinutes > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                        {extBreakdown.pastUndeliveredMinutes}m
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{extBreakdown.pastSessionsMissedCount > 0 ? `${extBreakdown.pastSessionsMissedCount} missed day(s)` : '0 past deficit'}</div>
                    </div>
                    <div className="bg-purple-950/30 p-2.5 rounded-xl border border-purple-800/50">
                      <div className="text-purple-300 text-[10px] uppercase tracking-wider font-semibold">Suggested Extension</div>
                      <div className="font-bold text-purple-200 font-mono text-sm mt-0.5">{extBreakdown.suggestedExtensionMinutes}m</div>
                      <div className="text-[10px] text-purple-400/80 mt-0.5">Exact required quota</div>
                    </div>
                  </div>

                  {extBreakdown.timeWalletBalance > 0 && (
                    <div className="p-2.5 bg-indigo-950/40 border border-indigo-800/50 rounded-xl text-[11px] flex items-center justify-between text-indigo-300">
                      <div className="flex items-center gap-2">
                        <span>🏦 Time Wallet Balance:</span>
                        <strong className="text-indigo-200 font-mono font-bold">+{extBreakdown.timeWalletBalance} minutes available</strong>
                      </div>
                      {extBreakdown.historicalBacklogMinutes > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const toApply = Math.min(extBreakdown.timeWalletBalance, extBreakdown.historicalBacklogMinutes);
                            StorageService.applyWalletToBacklog(extBreakdown.teacherId, toApply, 'Admin');
                            const updated = StorageService.getTeacherExtensionBreakdown(extBreakdown.teacherId);
                            setExtAllowedMinutes(updated.suggestedExtensionMinutes);
                          }}
                          className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-lg transition-all shadow-sm cursor-pointer"
                        >
                          ⚡ Apply Wallet to Backlog (-{Math.min(extBreakdown.timeWalletBalance, extBreakdown.historicalBacklogMinutes)}m)
                        </button>
                      )}
                    </div>
                  )}

                  {/* List of Undelivered Topics */}
                  {extBreakdown.undeliveredTopicsCount > 0 && (
                    <div className="p-2.5 bg-slate-900/60 rounded-xl border border-slate-800/60 text-[11px] space-y-1.5">
                      <div className="font-semibold text-slate-300 flex items-center justify-between">
                        <span>📝 Undelivered Lecture Topics ({extBreakdown.undeliveredTopicsCount}):</span>
                        <div className="flex items-center gap-2 text-[10px]">
                          <button
                            type="button"
                            onClick={() => {
                              const allIds = extBreakdown.undeliveredTopics.map((t) => t.id);
                              setExtTopicIds(allIds);
                              const totalDuration = extBreakdown.undeliveredTopics.reduce((sum, top) => sum + (top.durationMinutes || 45), 0);
                              setExtAllowedMinutes(Math.max(15, totalDuration));
                            }}
                            className="text-purple-400 hover:text-purple-300 underline font-semibold cursor-pointer"
                          >
                            Select All
                          </button>
                          <span className="text-slate-600">•</span>
                          <button
                            type="button"
                            onClick={() => {
                              setExtTopicIds([]);
                              setExtAllowedMinutes(extBreakdown.totalTimeBacklogMinutes > 0 ? extBreakdown.totalTimeBacklogMinutes : 60);
                            }}
                            className="text-slate-400 hover:text-slate-300 underline cursor-pointer"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-0.5 max-h-24 overflow-y-auto">
                        {extBreakdown.undeliveredTopics.map((t) => {
                          const isSelected = extTopicIds.includes(t.id);
                          const topicDur = t.durationMinutes || 45;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => {
                                let nextIds: string[];
                                if (isSelected) {
                                  nextIds = extTopicIds.filter((id) => id !== t.id);
                                } else {
                                  nextIds = [...extTopicIds, t.id];
                                }
                                setExtTopicIds(nextIds);
                                if (nextIds.length > 0) {
                                  const totalM = extBreakdown.undeliveredTopics
                                    .filter((top) => nextIds.includes(top.id))
                                    .reduce((sum, top) => sum + (top.durationMinutes || 45), 0);
                                  setExtAllowedMinutes(Math.max(15, totalM));
                                } else {
                                  setExtAllowedMinutes(extBreakdown.totalTimeBacklogMinutes > 0 ? extBreakdown.totalTimeBacklogMinutes : 60);
                                }
                              }}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-medium border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-purple-900/60 border-purple-500 text-purple-100 shadow-sm'
                                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-purple-400' : 'bg-amber-400'}`} />
                              <span className="font-bold">{t.unitNumber || 'Unit'}:</span> {t.topicTitle} <span className="opacity-75 font-mono">({topicDur}m)</span>
                              {isSelected ? '✓' : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* One-Click Duration Presets */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/70">
                    <span className="text-[11px] text-slate-400 font-medium mr-1">Quick Presets:</span>
                    {extBreakdown.totalTimeBacklogMinutes > 0 && (
                      <button
                        type="button"
                        onClick={() => setExtAllowedMinutes(extBreakdown.totalTimeBacklogMinutes)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all ${
                          extAllowedMinutes === extBreakdown.totalTimeBacklogMinutes
                            ? 'bg-purple-600 border-purple-400 text-white shadow-sm'
                            : 'bg-purple-950/40 border-purple-800/60 text-purple-300 hover:bg-purple-900/50'
                        }`}
                      >
                        🎯 Auto Exact Backlog ({extBreakdown.totalTimeBacklogMinutes}m)
                      </button>
                    )}
                    {[45, 60, 90, 120, 180, 240].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setExtAllowedMinutes(mins)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-all ${
                          extAllowedMinutes === mins
                            ? 'bg-purple-600 border-purple-400 text-white shadow-sm'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-slate-100'
                        }`}
                      >
                        {mins >= 60 ? (mins % 60 === 0 ? `${mins / 60}h` : `${mins}m`) : `${mins}m`}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-slate-950/40 p-3.5 rounded-xl border border-slate-800/80 text-[11px] text-slate-400">
                📌 <strong className="text-slate-300">Note:</strong> Lectures submitted during this extension window will be recorded beyond normal daily limits to catch up on unfulfilled sessions, and will be logged as <strong className="text-amber-300">Late Submission</strong>.
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-300 font-semibold">Extension Window Timeframe *</label>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400">Quick Span:</span>
                    {[6, 12, 24, 48, 72].map((hours) => (
                      <button
                        key={hours}
                        type="button"
                        onClick={() => {
                          const base = new Date();
                          setExtStartWindow(new Date(base.getTime() - base.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
                          setExtEndWindow(new Date(base.getTime() + hours * 3600000 - base.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
                        }}
                        className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded text-[10px] text-slate-300 transition-colors font-mono"
                      >
                        +{hours}h
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 text-[10px] mb-1">Window Starts *</label>
                    <input
                      type="datetime-local"
                      value={extStartWindow}
                      onChange={(e) => setExtStartWindow(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-purple-500 font-mono text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[10px] mb-1">Window Expires *</label>
                    <input
                      type="datetime-local"
                      value={extEndWindow}
                      onChange={(e) => setExtEndWindow(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-purple-500 font-mono text-xs"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Reason / Notes for Extension</label>
                <input
                  type="text"
                  placeholder="e.g. Sickness recovery / System issues / Compensatory backlog completion"
                  value={extNotes}
                  onChange={(e) => setExtNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => { setShowExtensionModal(false); onPageChange('admin_dashboard'); }}
                  className="px-4 py-2 text-slate-400 hover:text-slate-200 font-bold"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-extrabold rounded-xl shadow-md transition-all"
                >
                  Create Extension Window
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: REORDER SYLLABUS TOPICS */}
      {showReorderModal && (() => {
        const groupedByUnit: Record<string, AssignedTopic[]> = {};
        assignedTopics.forEach((t) => {
          const unit = (t.unitNumber || 'UNASSIGNED').trim().toUpperCase();
          if (!groupedByUnit[unit]) {
            groupedByUnit[unit] = [];
          }
          groupedByUnit[unit].push(t);
        });

        const sortedUnits = Object.keys(groupedByUnit).sort((a, b) => {
          const numA = parseInt(a.replace(/[^0-9]/g, ''), 10);
          const numB = parseInt(b.replace(/[^0-9]/g, ''), 10);
          if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
          return a.localeCompare(b);
        });

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
            <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-7 space-y-5 my-8 max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
                <div>
                  <h3 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-400" />
                    Reorder Syllabus Topics
                  </h3>
                  <p className="text-xs text-slate-400">Reorder the main assigned topics within their respective units.</p>
                </div>
                <button onClick={() => setShowReorderModal(false)} className="text-slate-400 hover:text-slate-100">✕</button>
              </div>

              <div className="flex-1 overflow-y-auto pr-1 space-y-6 scrollbar-thin">
                {sortedUnits.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">No assigned topics available to reorder.</p>
                ) : (
                  sortedUnits.map((unit) => {
                    const unitTopics = groupedByUnit[unit];
                    return (
                      <div key={unit} className="space-y-2">
                        <div className="text-xs font-black text-indigo-400 uppercase tracking-wider bg-slate-950/50 px-3 py-1.5 rounded-lg border border-slate-800/80">
                          {unit}
                        </div>
                        <div className="space-y-1.5">
                          {unitTopics.map((topic, idx) => {
                            const isFirst = idx === 0;
                            const isLast = idx === unitTopics.length - 1;

                            return (
                              <div
                                key={topic.id}
                                className="flex items-center justify-between bg-slate-950/30 border border-slate-800/80 hover:border-slate-700/80 rounded-xl px-4 py-2.5 transition-colors gap-3"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="font-mono text-[10px] text-slate-500 font-bold">
                                    {idx + 1}.
                                  </span>
                                  <div className="truncate">
                                    <p className="text-xs font-bold text-slate-200 truncate">{topic.topicTitle}</p>
                                    <p className="text-[10px] text-slate-400 truncate mt-0.5">
                                      {topic.subject} • Assigned to: {teachers.find(t => t.teacherId === topic.teacherId)?.name || topic.teacherId}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() => {
                                      if (isFirst) return;
                                      const prevTopic = unitTopics[idx - 1];
                                      StorageService.swapTopicOrders(topic.id, prevTopic.id);
                                      refreshState();
                                    }}
                                    disabled={isFirst}
                                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors font-bold"
                                    title="Move Up"
                                  >
                                    ▲
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (isLast) return;
                                      const nextTopic = unitTopics[idx + 1];
                                      StorageService.swapTopicOrders(topic.id, nextTopic.id);
                                      refreshState();
                                    }}
                                    disabled={isLast}
                                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors font-bold"
                                    title="Move Down"
                                  >
                                    ▼
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowReorderModal(false)}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-xl text-xs shadow-md transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL 5: ADMIN ATTACHES / EDITS SUBJECT REFERENCE MATERIAL */}
      {showSubjectRefModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-7 space-y-5 my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
                  <BookMarked className="w-4 h-4 text-emerald-400" />
                  {editingRefId ? 'Edit Subject Reference Material' : 'Attach Subject Reference Material'}
                </h3>
                <p className="text-xs text-slate-400">
                  {editingRefId 
                    ? 'Update course syllabus drive link, department, or notes' 
                    : 'Add course syllabus drive link or notes folder for an entire subject'}
                </p>
              </div>
              <button 
                onClick={() => {
                  setShowSubjectRefModal(false);
                  setEditingRefId(null);
                }} 
                className="text-slate-400 hover:text-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubjectRefSubmit} className="space-y-4 text-xs">
              {/* Department Selection */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Department *</label>
                <select
                  value={isCustomDept ? 'custom' : refDepartment}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'custom') {
                      setIsCustomDept(true);
                    } else {
                      setIsCustomDept(false);
                      setRefDepartment(val);
                      // Update subject dropdown to default to first canonical subject for this department
                      const deptSubjects = getCanonicalSubjectsForDept(val);
                      if (deptSubjects.length > 0 && !isCustomSubject) {
                        setRefSubjectName(deptSubjects[0]);
                      }
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500 font-semibold cursor-pointer"
                >
                  <option value="General">General / All Departments (Institutional)</option>
                  {canonicalDepartments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                  <option value="custom">➕ Enter New / Custom Department...</option>
                </select>

                {isCustomDept && (
                  <input
                    type="text"
                    placeholder="Enter custom department name (e.g. Artificial Intelligence)"
                    value={customDeptInput}
                    onChange={(e) => setCustomDeptInput(e.target.value)}
                    className="w-full mt-2 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                    required
                  />
                )}
              </div>

              {/* Subject Selection (Canonical dropdown based on department) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-slate-300 font-semibold">Canonical Subject Name *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomSubject(!isCustomSubject);
                      if (!isCustomSubject) {
                        setCustomSubjectInput(refSubjectName !== 'custom' ? refSubjectName : '');
                      }
                    }}
                    className="text-[11px] text-emerald-400 hover:underline"
                  >
                    {isCustomSubject ? '← Pick from list' : '+ Enter custom subject'}
                  </button>
                </div>

                {!isCustomSubject ? (
                  <select
                    value={refSubjectName}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'custom') {
                        setIsCustomSubject(true);
                      } else {
                        setRefSubjectName(val);
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500 font-semibold cursor-pointer"
                  >
                    {(() => {
                      const activeDept = isCustomDept ? customDeptInput : refDepartment;
                      const subs = getCanonicalSubjectsForDept(activeDept);
                      return (
                        <>
                          {subs.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                          <option value="custom">➕ Enter New / Custom Subject...</option>
                        </>
                      );
                    })()}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="e.g. Data Structures & Algorithms, Thermodynamics"
                    value={customSubjectInput}
                    onChange={(e) => setCustomSubjectInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500 font-semibold"
                    required
                  />
                )}
              </div>

              {/* Resource Type */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Resource Type *</label>
                <select
                  value={refResourceType}
                  onChange={(e) => setRefResourceType(e.target.value as NonNullable<SubjectReference['resourceType']>)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500 font-semibold cursor-pointer"
                >
                  <option value="pyq">📝 Previous Year Questions (PYQ Bank)</option>
                  <option value="question_bank">📚 Question Bank</option>
                  <option value="notes">📄 Lecture Notes / Handouts</option>
                  <option value="syllabus">📋 Syllabus &amp; Guidelines</option>
                  <option value="textbook">📖 Standard Textbook</option>
                  <option value="drive_folder">📁 Master Drive Folder</option>
                  <option value="lab_manual">🔬 Lab Manual</option>
                </select>
              </div>

              {/* Resource Title */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">PYQ / Resource Title *</label>
                <input
                  type="text"
                  placeholder="e.g. GATE / End-Term PYQs (2019–2025) - Unit 1 & 2"
                  value={refTitle}
                  onChange={(e) => setRefTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              {/* Teacher Access Control */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-indigo-500/30 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-slate-200 font-bold text-xs">
                      Grant Access to Specific Teachers *
                    </label>
                    <p className="text-[10px] text-slate-400">
                      Only selected teachers will see this PYQ/resource in their portal.
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {refAssignedTeacherIds.length} Selected
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const activeSubj = (isCustomSubject ? customSubjectInput : refSubjectName).trim().toLowerCase();
                      const matching = teachers
                        .filter((t) => !t.isOffboarded)
                        .filter((t) => {
                          const tSubjs = StorageService.getTeacherAssignedSubjects(t).map((s) => s.toLowerCase());
                          return activeSubj && tSubjs.some((s) => s.includes(activeSubj) || activeSubj.includes(s));
                        })
                        .map((t) => t.teacherId);
                      setRefAssignedTeacherIds(matching);
                    }}
                    className="px-2 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/35 border border-indigo-500/30 text-indigo-300 text-[10px] font-bold cursor-pointer"
                  >
                    Match Subject Teachers
                  </button>
                  <button
                    type="button"
                    onClick={() => setRefAssignedTeacherIds(teachers.filter((t) => !t.isOffboarded).map((t) => t.teacherId))}
                    className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => setRefAssignedTeacherIds([])}
                    className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 text-[10px] font-semibold cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>

                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                  {teachers.filter((t) => !t.isOffboarded).length === 0 ? (
                    <div className="text-[11px] text-slate-500 italic py-2 text-center">
                      No active teachers found in roster.
                    </div>
                  ) : (
                    teachers
                      .filter((t) => !t.isOffboarded)
                      .map((t) => {
                        const checked = refAssignedTeacherIds.some(
                          (id) => id.toUpperCase() === t.teacherId.toUpperCase()
                        );
                        return (
                          <label
                            key={t.id}
                            className={`flex items-center justify-between gap-2 p-2 rounded-xl border cursor-pointer transition-colors ${
                              checked
                                ? 'bg-indigo-600/15 border-indigo-500/50 text-slate-100'
                                : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {
                                  setRefAssignedTeacherIds((prev) =>
                                    checked
                                      ? prev.filter((id) => id.toUpperCase() !== t.teacherId.toUpperCase())
                                      : [...prev, t.teacherId]
                                  );
                                }}
                                className="rounded text-indigo-500 focus:ring-0"
                              />
                              <div className="min-w-0">
                                <div className="font-bold text-[11px] truncate">{t.name}</div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  {t.subject || t.department}
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] font-mono text-indigo-300 shrink-0">
                              {t.teacherId}
                            </span>
                          </label>
                        );
                      })
                  )}
                </div>
              </div>

              {/* URL */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Google Drive / Reference Document URL *
                </label>
                <div className="relative">
                  <input
                    type="url"
                    placeholder="https://drive.google.com/drive/folders/... or PDF Link"
                    value={refUrl}
                    onChange={(e) => setRefUrl(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-xs"
                    required
                  />
                  <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Course Guidelines / Notes */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Course Guidelines / Recommended Books</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Follow Cormen CLRS 4th Edition Chapters 1-12 as standard syllabus textbook."
                  value={refNotes}
                  onChange={(e) => setRefNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setShowSubjectRefModal(false);
                    setEditingRefId(null);
                  }}
                  className="px-4 py-2 text-slate-400 hover:text-slate-200 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-md transition-colors"
                >
                  {editingRefId ? 'Update Subject Reference' : 'Save Subject Reference Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FULFILL PPT REQUEST MODAL FOR ADMIN */}
      {fulfillingRequest && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 font-bold">
                  <FileSpreadsheet className="w-4 h-4" />
                </span>
                <h3 className="font-bold text-sm text-slate-100">Fulfill Faculty PPT Request</h3>
              </div>
              <button
                onClick={() => setFulfillingRequest(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFulfillment} className="p-5 space-y-4 text-xs">
              
              {/* Topic & Faculty Summary */}
              <div className="p-3 bg-slate-950/80 rounded-2xl border border-slate-800/80 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-bold text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded">
                    {fulfillingRequest.unitNumber}
                  </span>
                  <span className="text-slate-400 font-mono">
                    Target: {fulfillingRequest.lectureDate}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-100">{fulfillingRequest.topicTitle}</h4>
                <p className="text-[11px] text-slate-400">
                  Faculty: <strong className="text-slate-200">{fulfillingRequest.teacherName}</strong> ({fulfillingRequest.subject})
                </p>
                {fulfillingRequest.specialInstructions && (
                  <p className="text-[10px] text-slate-400 bg-slate-900 p-2 rounded-lg border border-slate-800 italic mt-1">
                    "{fulfillingRequest.specialInstructions}"
                  </p>
                )}
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Production Status *</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfillStatus('pending')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                      fulfillStatus === 'pending'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Queued
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillStatus('in_progress')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                      fulfillStatus === 'in_progress'
                        ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    In Production
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillStatus('completed')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                      fulfillStatus === 'completed'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    ✓ Completed & Ready
                  </button>
                </div>
              </div>

              {/* PPT Download / Drive Link */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Completed PowerPoint (.pptx) Google Drive / Download URL
                </label>
                <div className="relative">
                  <input
                    type="url"
                    placeholder="https://drive.google.com/file/d/.../view"
                    value={fulfillPptUrl}
                    onChange={(e) => setFulfillPptUrl(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3.5 py-2 text-slate-100 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                  />
                  <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* PDF Download / View Link */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Completed PDF Presentation Deck URL (Optional)
                </label>
                <div className="relative">
                  <input
                    type="url"
                    placeholder="https://drive.google.com/file/d/.../view"
                    value={fulfillPdfUrl}
                    onChange={(e) => setFulfillPdfUrl(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3.5 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-xs"
                  />
                  <FileText className="w-3.5 h-3.5 text-emerald-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Admin Remarks for Teacher */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Note for Faculty / Slide Design Summary
                </label>
                <textarea
                  rows={2}
                  value={fulfillRemarks}
                  onChange={(e) => setFulfillRemarks(e.target.value)}
                  placeholder="e.g. Presentation slides formatted in broadcast 16:9 widescreen format with PYQ badges."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Studio Shortcut */}
              <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-xl flex items-center justify-between">
                <span className="text-[11px] text-slate-300">Need to create this deck from Excel questions?</span>
                <button
                  type="button"
                  onClick={() => {
                    setFulfillingRequest(null);
                    onPageChange('ppt_generator');
                  }}
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] rounded-lg transition-colors"
                >
                  Open PPT Generator Studio ➔
                </button>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setFulfillingRequest(null)}
                  className="px-4 py-2 text-slate-400 hover:text-slate-200 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-md"
                >
                  Save & Deliver to Faculty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADMIN CREDENTIALS & SECURITY SETTINGS */}
      {showAdminProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-7 space-y-5 my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-100">Admin Login & Credentials</h3>
                  <p className="text-xs text-slate-400">Update your administrator username and password</p>
                </div>
              </div>
              <button onClick={() => setShowAdminProfileModal(false)} className="text-slate-400 hover:text-slate-100">✕</button>
            </div>

            <form onSubmit={handleSaveAdminProfile} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Admin Username / Login ID *</label>
                <input
                  type="text"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="e.g. admin or ops_manager"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300 font-semibold">Admin Password *</label>
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium"
                  >
                    {showAdminPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    {showAdminPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  type={showAdminPassword ? 'text' : 'password'}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Display Name</label>
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAdminProfileModal(false)}
                  className="px-4 py-2 text-slate-400 hover:text-slate-200 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold rounded-xl shadow-lg shadow-purple-600/20"
                >
                  Save New Admin Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedLectureForPreview && (() => {
        const activeLec = lectures.find((l) => l.id === selectedLectureForPreview.id) || selectedLectureForPreview;
        return (
          <VideoModal
            lecture={activeLec}
            onClose={() => setSelectedLectureForPreview(null)}
          />
        );
      })()}

      {showDbModal && (
        <DatabaseSettingsModal
          onClose={() => setShowDbModal(false)}
          onSuccess={() => refreshState()}
        />
      )}

      {/* ─── MODAL: GRANT DAY OFF / LEAVE TO TEACHER ─── */}
      {showDayOffModal && (() => {
        const nowObj = new Date();
        const yestObj = new Date(nowObj.getFullYear(), nowObj.getMonth(), nowObj.getDate() - 1);
        const tomObj = new Date(nowObj.getFullYear(), nowObj.getMonth(), nowObj.getDate() + 1);
        const yestKey = StorageService.toLocalDateKey(yestObj);
        const todayKey = StorageService.toLocalDateKey(nowObj);
        const tomKey = StorageService.toLocalDateKey(tomObj);
        const isYesterdaySelected = dayOffDate === yestKey;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
            <div className="w-full max-w-lg bg-slate-900 border border-emerald-500/50 rounded-3xl shadow-2xl p-6 md:p-7 space-y-5 my-8 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-black text-slate-100 flex items-center gap-2">
                    <span className="text-xl">🏖️</span>
                    Grant Approved Day Off / Leave
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Excuses daily recording quota (0 min required) with zero backlog debt</p>
                </div>
                <button onClick={() => setShowDayOffModal(false)} className="text-slate-400 hover:text-slate-100 text-sm">✕</button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!dayOffTeacherId || !dayOffDate) return;
                  const targetT = teachers.find((t) => t.teacherId.toUpperCase() === dayOffTeacherId.toUpperCase());
                  StorageService.grantDayOff({
                    teacherId: dayOffTeacherId,
                    teacherName: targetT?.name || dayOffTeacherId,
                    date: dayOffDate,
                    endDate: dayOffEndDate || undefined,
                    reason: dayOffReason,
                    notes: dayOffNotes || undefined,
                    grantedBy: 'Academic Operations',
                  });
                  setShowDayOffModal(false);
                  setTeachers(StorageService.getTeachers());
                  setRefreshCounter((c) => c + 1);
                  if (onRefreshData) onRefreshData();
                }}
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Select Faculty Member *</label>
                  <select
                    value={dayOffTeacherId}
                    onChange={(e) => setDayOffTeacherId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.teacherId}>
                        👨‍🏫 {t.name} ({t.teacherId} — {t.subject})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quick Date Presets */}
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Quick Date Selection</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDayOffDate(yestKey);
                        setDayOffEndDate('');
                      }}
                      className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                        dayOffDate === yestKey && !dayOffEndDate
                          ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-600/30'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <span>📅 Yesterday</span>
                      <span className="text-[10px] opacity-75 font-mono">{yestKey}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDayOffDate(todayKey);
                        setDayOffEndDate('');
                      }}
                      className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                        dayOffDate === todayKey && !dayOffEndDate
                          ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-600/30'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <span>📅 Today</span>
                      <span className="text-[10px] opacity-75 font-mono">{todayKey}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDayOffDate(tomKey);
                        setDayOffEndDate('');
                      }}
                      className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                        dayOffDate === tomKey && !dayOffEndDate
                          ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-600/30'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <span>📅 Tomorrow</span>
                      <span className="text-[10px] opacity-75 font-mono">{tomKey}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Leave Date (Start) *</label>
                    <input
                      type="date"
                      value={dayOffDate}
                      onChange={(e) => setDayOffDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">End Date (Optional for Multi-day)</label>
                    <input
                      type="date"
                      value={dayOffEndDate}
                      min={dayOffDate}
                      onChange={(e) => setDayOffEndDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {isYesterdaySelected && (
                  <div className="p-3 bg-indigo-950/40 border border-indigo-500/40 rounded-2xl text-[11px] text-indigo-200 flex items-start gap-2">
                    <span className="text-base">💡</span>
                    <div>
                      <strong className="text-indigo-300 font-bold">Retroactive Leave for Yesterday:</strong>
                      <p className="mt-0.5 text-slate-300">
                        Granting leave for yesterday will instantly zero out yesterday's required target ({120}m) and wipe out any unfulfilled shortfall/backlog!
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Reason / Category *</label>
                  <select
                    value={dayOffReason}
                    onChange={(e) => setDayOffReason(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Medical Leave">🏥 Medical Leave</option>
                    <option value="Official Duty / Conference">🎓 Official Duty / Conference</option>
                    <option value="Approved Personal Day Off">🏖️ Approved Personal Day Off</option>
                    <option value="Curriculum & Question Paper Prep">📝 Curriculum & Exam Question Preparation</option>
                    <option value="Institutional Holiday">🎉 Institutional Holiday</option>
                    <option value="Family / Personal Emergency">⚠️ Personal / Family Emergency</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Special Notes / Admin Remarks (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Attending AICTE National Faculty Development Program"
                    value={dayOffNotes}
                    onChange={(e) => setDayOffNotes(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-2xl text-[11px] text-emerald-200 flex items-center gap-2">
                  <span>✓</span>
                  <span>Excuses faculty from recording videos on this date. Target = 0 min with zero backlog debt.</span>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowDayOffModal(false)}
                    className="px-4 py-2 text-slate-400 hover:text-slate-200 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold rounded-xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer hover:scale-[1.02]"
                  >
                    Grant Approved Leave ➔
                  </button>
                </div>
              </form>

              {/* List of Granted Leaves */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Active & Upcoming Faculty Leaves ({StorageService.getDayOffGrants().length})
                </span>
                {StorageService.getDayOffGrants().length === 0 ? (
                  <div className="text-slate-500 italic text-[11px] p-3 text-center bg-slate-950 rounded-xl border border-slate-800/80">
                    No active leaves granted yet.
                  </div>
                ) : (
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                    {StorageService.getDayOffGrants().map((grant) => {
                      const isPast = grant.date < todayKey;
                      const isToday = grant.date === todayKey;
                      const isYesterday = grant.date === yestKey;

                      return (
                        <div key={grant.id} className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between gap-2 text-xs">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-200">{grant.teacherName}</span>
                              <span className="text-[10px] font-mono text-slate-400">({grant.teacherId})</span>
                              {isYesterday ? (
                                <span className="px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 text-[9px] font-bold">
                                  Yesterday (Excused)
                                </span>
                              ) : isToday ? (
                                <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                                  Today (Active)
                                </span>
                              ) : isPast ? (
                                <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 text-[9px]">
                                  Past
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 text-[9px] font-bold">
                                  Upcoming
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-emerald-400 font-mono">
                              📅 {grant.date}{grant.endDate ? ` to ${grant.endDate}` : ''} • {grant.reason}
                            </div>
                            {grant.notes && (
                              <div className="text-[10px] text-slate-400 italic truncate max-w-xs">
                                Note: "{grant.notes}"
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              StorageService.revokeDayOff(grant.id);
                              setTeachers(StorageService.getTeachers());
                              if (onRefreshData) onRefreshData();
                            }}
                            className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg font-bold text-[10px] transition-all cursor-pointer"
                            title="Revoke / Delete this granted leave"
                          >
                            Revoke
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {showEmailModal && (
        <EmailSettingsModal
          onClose={() => setShowEmailModal(false)}
          adminEmail={adminEmail}
        />
      )}

      {/* Admin Faculty Daily Backlog & Recording Logs Modal */}
      {adminInspectDailyLogsTeacherId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 font-black text-lg">📅</span>
                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    Faculty Daily Logs & Backlog Audit:{' '}
                    <span className="text-indigo-300">
                      {teachers.find((t) => t.teacherId.toUpperCase() === adminInspectDailyLogsTeacherId.toUpperCase())?.name || adminInspectDailyLogsTeacherId}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">Inspect historical recording targets, delivered sessions, shortfalls, and leaves</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAdminInspectDailyLogsTeacherId(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <DailyBacklogLogsView
              teacherId={adminInspectDailyLogsTeacherId}
              onOpenWalletModal={() => {
                setAdminInspectDailyLogsTeacherId(null);
              }}
              onOpenPortalRefresh={() => {
                const targetTeacher = teachers.find(
                  (t) => t.teacherId.toUpperCase() === adminInspectDailyLogsTeacherId.toUpperCase()
                );
                if (targetTeacher) {
                  setRefreshingTeacher(targetTeacher);
                }
              }}
              onPreviewLecture={(lec) => setSelectedLectureForPreview(lec)}
              isCompactModalView={false}
            />
          </div>
        </div>
      )}

      {/* Onboard Employee Modal */}
      <OnboardEmployeeModal
        isOpen={showOnboardModal}
        onClose={() => {
          setShowOnboardModal(false);
        }}
        onSuccess={(_newUser) => {
          refreshState();
        }}
        initialData={onboardInitialData}
      />

      {/* Admin Access Matrix & Privileges Guide Modal */}
      {showAdminAccessGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 md:p-8 space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800/80 pb-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[11px] font-mono font-bold tracking-wide">
                  <Shield className="w-3.5 h-3.5 text-rose-400" /> SYSTEM PRIVILEGE SPECIFICATION
                </div>
                <h3 className="text-xl font-black text-slate-100 flex items-center gap-2">
                  Administrator Access Scope & Permissions Matrix
                </h3>
                <p className="text-xs text-slate-400 max-w-2xl">
                  Comprehensive audit guide detailing what each administrative permission controls and how role tiers dictate portal accessibility.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminAccessGuide(false)}
                className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Admin Tier Overview */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-400" /> Admin Role Tiers & Default Scopes
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-rose-500/30 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-rose-300">Super Admin</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-200">Full 8/8</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Unrestricted access to all modules, faculty quotas, CRM, development, credentials & leaves.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-purple-500/30 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-purple-300">Academic Ops Admin</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-200">4 Modules</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Faculty supervision, syllabus timelines, topic approvals, lecture quality audits, and leave grants.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-indigo-500/30 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-indigo-300">HR & Talent Admin</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200">3 Modules</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Employee onboarding, credentials management, and leave & day-off approvals.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-amber-300">PR & Growth Admin</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-200">3 Modules</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    College ambassador network, fest sponsorships, MoUs, admissions sales CRM desk & student calling logs.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-emerald-300">Tech Ops Admin</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200">3 Modules</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Engineering sprint tracking, developer squads, GitHub pull approvals, and system access credentials.
                  </p>
                </div>
              </div>
            </div>

            {/* Granular Permission Explanations */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> All 9 Access Privileges Explained
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ALL_ADMIN_PERMISSIONS.map((perm) => (
                  <div key={perm.key} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-xs text-slate-100 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{perm.label}</span>
                      </div>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                        {perm.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {perm.desc}
                    </p>
                    <div className="text-[10px] font-mono text-indigo-400/80">
                      Permission Key: <span className="text-slate-300">{perm.key}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Current Admins In Portal */}
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-400" /> Active Platform Administrators ({allEmployees.filter(u => u.role === 'admin').length})
              </h4>
              <div className="space-y-2">
                {allEmployees.filter(u => u.role === 'admin').map((adm) => (
                  <div key={adm.id || adm.teacherId} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold">
                        🛡️
                      </div>
                      <div>
                        <div className="font-bold text-slate-100 flex items-center gap-2">
                          <span>{adm.name}</span>
                          <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                            {adm.teacherId}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {adm.email} • Username: <span className="font-mono text-indigo-300">{adm.username || 'admin'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                        {adm.adminTier ? adm.adminTier.replace('_', ' ').toUpperCase() : 'SUPER ADMIN'}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {adm.adminPermissions ? `${adm.adminPermissions.length}/9 Active` : '9/9 Active'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => setShowAdminAccessGuide(false)}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                Close Guide
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL: OFFBOARD OR DELETE EMPLOYEE */}
      {employeeToOffboardOrDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-6 shadow-2xl relative">
            <button
              onClick={() => setEmployeeToOffboardOrDelete(null)}
              className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${
                  offboardActionType === 'delete' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  {offboardActionType === 'delete' ? <Trash2 className="w-5 h-5" /> : <UserX className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-100">
                    {offboardActionType === 'delete' ? 'Permanently Delete Record' : 'Offboard / Relieve Employee'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {employeeToOffboardOrDelete.name} • <span className="font-mono text-indigo-300 font-bold">{employeeToOffboardOrDelete.teacherId}</span> ({employeeToOffboardOrDelete.role.replace('_', ' ').toUpperCase()})
                  </p>
                </div>
              </div>
            </div>

            {/* Check protected admin */}
            {(employeeToOffboardOrDelete.teacherId === 'ADMIN-01' || employeeToOffboardOrDelete.teacherId === activeAdminUser.teacherId) ? (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-3 text-xs text-amber-200">
                <div className="flex items-center gap-2 font-bold text-amber-300">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Protected Primary Administrator Account</span>
                </div>
                <p>
                  This administrator account cannot be offboarded or deleted to prevent catastrophic portal lockout. If you need to reassign admin credentials, please update them via Portal Configuration Settings.
                </p>
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setEmployeeToOffboardOrDelete(null)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Switch Between Soft Offboard and Hard Delete */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-2xl border border-slate-800 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setOffboardActionType('offboard')}
                    className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      offboardActionType === 'offboard'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <UserX className="w-3.5 h-3.5" />
                    <span>Relieve / Soft Offboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOffboardActionType('delete')}
                    className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      offboardActionType === 'delete'
                        ? 'bg-red-500/20 text-red-300 border border-red-500/30 shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hard Delete</span>
                  </button>
                </div>

                {offboardActionType === 'offboard' ? (
                  <div className="space-y-4 text-xs">
                    <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-200/90 leading-relaxed">
                      <p className="font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                        <CheckCheck className="w-4 h-4 text-amber-400" /> Preserves Historical Audit Trail (Recommended)
                      </p>
                      Disables immediate login access for this employee while retaining their lecture submissions, reviews, corporate sponsorships, and performance analytics. You can 1-click reactivate them anytime.
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-300 font-bold block text-xs">Exit / Offboarding Reason</label>
                      <select
                        value={offboardReason}
                        onChange={(e) => setOffboardReason(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 text-xs focus:border-amber-500 outline-none"
                      >
                        <option value="Resigned / End of Tenure">Resigned / End of Tenure</option>
                        <option value="Completed Internship / Contract">Completed Internship / Contract</option>
                        <option value="Relieved from Duties">Relieved from Duties</option>
                        <option value="Inactive / No Response">Inactive / No Response</option>
                        <option value="Performance / Misconduct">Performance / Misconduct</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-300 font-bold block text-xs">Handover Remarks / Exit Notes (Optional)</label>
                      <textarea
                        value={offboardRemarks}
                        onChange={(e) => setOffboardRemarks(e.target.value)}
                        placeholder="e.g., Handed over sponsor leads to Ananya, completed final unit recordings..."
                        rows={3}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 text-xs focus:border-amber-500 outline-none resize-none"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setEmployeeToOffboardOrDelete(null)}
                        className="px-4 py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmOffboardOrDelete}
                        className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <UserX className="w-4 h-4" />
                        <span>Relieve & Disable Login</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 text-xs">
                    <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-200 leading-relaxed space-y-2">
                      <p className="font-bold text-red-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-red-400" /> Permanent Deletion
                      </p>
                      <p>
                        This will permanently remove <strong>{employeeToOffboardOrDelete.name}</strong> (<span className="font-mono">{employeeToOffboardOrDelete.teacherId}</span>) from the employee directory and revoke their login credentials across all devices.
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setEmployeeToOffboardOrDelete(null)}
                        className="px-4 py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmOffboardOrDelete}
                        className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/20 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Permanently Delete Employee</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: ADJUST PR TIER COMMISSION PERCENTAGE */}
      {adjustingPrUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-6 shadow-2xl relative">
            <button
              onClick={() => setAdjustingPrUser(null)}
              className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center font-bold">
                  <Percent className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-100">
                    Adjust PR Commission Rates
                  </h3>
                  <p className="text-xs text-slate-400">
                    {adjustingPrUser.name} • <span className="font-mono text-amber-300 font-bold">{adjustingPrUser.teacherId}</span> ({adjustingPrUser.role === 'pr_head' ? 'PR Head' : 'PR Representative'})
                  </p>
                </div>
              </div>
            </div>

            {/* Current Status Overview */}
            <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center text-xs">
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800/60">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Active Tier</span>
                <span className="text-xs font-bold text-amber-300">{customActiveTier}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800/60">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Effective Rate</span>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {customFlatOverride.trim() && !isNaN(parseFloat(customFlatOverride)) && parseFloat(customFlatOverride) > 0
                    ? parseFloat(customFlatOverride)
                    : customActiveTier === 'Premium'
                    ? customPremiumRate
                    : customActiveTier === 'Gold'
                    ? customGoldRate
                    : customSilverRate}%
                </span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800/60">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Closed Sponsors</span>
                <span className="text-xs font-mono font-bold text-indigo-300">
                  ₹{(adjustingPrUser.totalSponsorshipRevenue || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <form onSubmit={handleSavePrCommissionSettings} className="space-y-4 text-xs">
              {/* Active PR Tier Selector */}
              <div className="space-y-1.5">
                <label className="text-slate-200 font-bold block text-xs">
                  Active PR Tier
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Silver', 'Gold', 'Premium'] as const).map((tierOption) => (
                    <button
                      key={tierOption}
                      type="button"
                      onClick={() => setCustomActiveTier(tierOption)}
                      className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all cursor-pointer ${
                        customActiveTier === tierOption
                          ? tierOption === 'Premium'
                            ? 'bg-purple-600/20 border-purple-500 text-purple-300 shadow'
                            : tierOption === 'Gold'
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow'
                            : 'bg-slate-700 border-slate-500 text-white shadow'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {tierOption}
                    </button>
                  ))}
                </div>
              </div>

              {/* Option 1: Custom Tier Percentages */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-200 font-bold block text-xs">
                    Custom Tier Percentages (%)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomSilverRate(3.3);
                      setCustomGoldRate(7.0);
                      setCustomPremiumRate(12.0);
                      setCustomFlatOverride('');
                    }}
                    className="text-[10px] text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
                  >
                    Reset System Defaults
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="space-y-1 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 block">Silver Tier</span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        value={customSilverRate}
                        onChange={(e) => setCustomSilverRate(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 font-mono text-xs focus:border-amber-500 outline-none text-right"
                      />
                      <span className="text-slate-400 font-mono">%</span>
                    </div>
                    <span className="text-[9px] text-slate-500 block">Default: 3.3%</span>
                  </div>

                  <div className="space-y-1 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[10px] font-bold text-amber-400 block">Gold Tier</span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        value={customGoldRate}
                        onChange={(e) => setCustomGoldRate(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 font-mono text-xs focus:border-amber-500 outline-none text-right"
                      />
                      <span className="text-slate-400 font-mono">%</span>
                    </div>
                    <span className="text-[9px] text-slate-500 block">Default: 7.0%</span>
                  </div>

                  <div className="space-y-1 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[10px] font-bold text-purple-400 block">Premium Tier</span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        value={customPremiumRate}
                        onChange={(e) => setCustomPremiumRate(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 font-mono text-xs focus:border-amber-500 outline-none text-right"
                      />
                      <span className="text-slate-400 font-mono">%</span>
                    </div>
                    <span className="text-[9px] text-slate-500 block">Default: 12.0%</span>
                  </div>
                </div>
              </div>

              {/* Option 2: Flat Commission Override */}
              <div className="space-y-1.5 p-3 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="text-slate-200 font-bold block text-xs">
                    Flat Commission Override (Optional)
                  </label>
                  {customFlatOverride && (
                    <button
                      type="button"
                      onClick={() => setCustomFlatOverride('')}
                      className="text-[10px] text-red-400 hover:text-red-300 underline cursor-pointer"
                    >
                      Clear Override
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={customFlatOverride}
                    onChange={(e) => setCustomFlatOverride(e.target.value)}
                    placeholder="Leave blank to use tier percentages above"
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono text-xs focus:border-amber-500 outline-none placeholder:text-slate-600"
                  />
                  <span className="text-slate-400 font-mono font-bold">%</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  If set, this fixed percentage overrides the employee's tier level for every closed corporate sponsorship.
                </p>
              </div>

              {/* Live Calculator Simulation */}
              <div className="p-3 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-indigo-300 font-bold">
                  <span>💡 Live Commission Simulator</span>
                  <span>Example Sponsor Check: ₹1,00,000</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                  {customFlatOverride && !isNaN(parseFloat(customFlatOverride)) ? (
                    <div className="col-span-3 p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-200">
                      <span className="block font-bold">Flat Override Applied ({customFlatOverride}%):</span>
                      <span className="text-sm font-mono font-bold text-amber-300">
                        ₹{((100000 * parseFloat(customFlatOverride)) / 100).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                        <span className="text-slate-400 block">Silver ({customSilverRate}%)</span>
                        <span className="font-mono font-bold text-slate-200">₹{((100000 * customSilverRate) / 100).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                        <span className="text-amber-400 block">Gold ({customGoldRate}%)</span>
                        <span className="font-mono font-bold text-amber-300">₹{((100000 * customGoldRate) / 100).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                        <span className="text-purple-400 block">Premium ({customPremiumRate}%)</span>
                        <span className="font-mono font-bold text-purple-300">₹{((100000 * customPremiumRate) / 100).toLocaleString('en-IN')}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustingPrUser(null)}
                  className="px-4 py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Commission Settings</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── FACULTY PORTAL METRICS REFRESH MODAL (ADMIN TRIGGERED) ─── */}
      {refreshingTeacher && (
        <PortalRefreshModal
          isOpen={!!refreshingTeacher}
          onClose={() => setRefreshingTeacher(null)}
          teacher={refreshingTeacher}
          performedBy={activeAdminUser.name || 'Academic Operations Admin'}
          onSuccess={(_msg) => {
            setRefreshingTeacher(null);
            refreshState();
          }}
        />
      )}

    </div>
  );
};

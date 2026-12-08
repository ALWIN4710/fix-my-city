import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { TRANSLATIONS, type Translations } from '../i18n/translations';
import {
  isSoundEnabled,
  playNotificationSound,
  playSubmissionSound,
  setSoundEnabled as persistSoundEnabled,
} from '../lib/sound';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { complaintService } from '../services/complaintService';
import { surveyService } from '../services/surveyService';
import type {
  AppNotification,
  AppView,
  Complaint,
  ComplaintStatus,
  CreateComplaintInput,
  CreateSurveyInput,
  Department,
  Language,
  NotificationPreferences,
  SurveyResponse,
  UserProfile,
} from '../types/domain';

export type DashboardTab = 'my' | 'city' | 'saved' | 'notifications';
export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'fmc_theme_v1';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

interface AppContextValue {
  user: UserProfile | null;
  language: Language;
  theme: ThemeMode;
  t: Translations;
  activeView: AppView;
  dashboardTab: DashboardTab;
  selectedPassportCode: string | null;
  complaints: Complaint[];
  departments: Department[];
  savedComplaintIds: string[];
  notifications: AppNotification[];
  surveys: SurveyResponse[];
  notificationPrefs: NotificationPreferences | null;
  soundEnabled: boolean;
  loading: boolean;
  errorBanner: string | null;
  retryBootstrap: () => Promise<void>;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  setActiveView: (view: AppView) => void;
  setDashboardTab: (tab: DashboardTab) => void;
  openNotifications: () => void;
  openPassport: (complaintCode: string) => void;
  toggleLanguage: () => void;
  toggleTheme: () => void;
  toggleSound: () => void;
  signIn: (email: string, password: string) => Promise<string | undefined>;
  registerCitizen: (params: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    wardArea: string;
  }) => Promise<{ error?: string; info?: string }>;
  signOut: () => Promise<void>;
  createComplaint: (input: CreateComplaintInput) => Promise<Complaint>;
  updateComplaintWorkflow: (params: {
    complaintId: string;
    status: ComplaintStatus;
    note: string;
    assignedDepartmentId?: string;
    duplicateOfCode?: string;
    afterImageUrl?: string;
    afterVideoUrl?: string;
  }) => Promise<void>;
  submitFeedback: (complaintId: string, rating: number, feedback: string) => Promise<void>;
  toggleSupport: (complaintId: string) => Promise<void>;
  toggleSaved: (complaintId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  submitSurvey: (input: CreateSurveyInput) => Promise<void>;
  saveNotificationPrefs: (prefs: NotificationPreferences) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [language, setLanguage] = useState<Language>(() => complaintService.getLanguage());
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [activeView, setActiveView] = useState<AppView>('home');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('my');
  const [selectedPassportCode, setSelectedPassportCode] = useState<string | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [savedComplaintIds, setSavedComplaintIds] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [surveys, setSurveys] = useState<SurveyResponse[]>([]);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences | null>(null);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => isSoundEnabled());
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const prevNotificationIdsRef = useRef<Set<string> | null>(null);

  const loadUserContextData = useCallback(async (activeUser: UserProfile | null) => {
    if (!activeUser) {
      setSavedComplaintIds([]);
      setNotifications([]);
      setNotificationPrefs(null);
      prevNotificationIdsRef.current = null;
      return;
    }
    const [saved, notifs, prefs] = await Promise.all([
      complaintService.getSavedComplaintIds(activeUser.id),
      complaintService.getNotifications(activeUser.id),
      surveyService.getNotificationPreferences(activeUser.id, activeUser.phone),
    ]);
    prevNotificationIdsRef.current = new Set(notifs.map((n) => n.id));
    setSavedComplaintIds(saved);
    setNotifications(notifs);
    setNotificationPrefs(prefs);
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const next = await complaintService.getNotifications(user.id);
      const prevIds = prevNotificationIdsRef.current;
      if (prevIds && next.some((n) => !n.isRead && !prevIds.has(n.id))) {
        playNotificationSound();
      }
      prevNotificationIdsRef.current = new Set(next.map((n) => n.id));
      setNotifications(next);
    } catch {
      // Ignore transient refresh errors
    }
  }, [user]);

  const bootstrap = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorBanner(null);
    try {
      const [currentUser, loadedComplaints, loadedDepartments, loadedSurveys] = await Promise.all([
        complaintService.getCurrentUser(),
        complaintService.getComplaints(),
        complaintService.getDepartments(),
        surveyService.getSurveys(),
      ]);
      setUser(currentUser);
      setComplaints(loadedComplaints);
      setDepartments(loadedDepartments);
      setSurveys(loadedSurveys);
      if (loadedComplaints.length > 0) {
        setSelectedPassportCode((prev) => prev ?? loadedComplaints[0].complaintCode);
      }
      if (currentUser) {
        setActiveView(
          currentUser.role === 'admin' || currentUser.role === 'department' ? 'admin' : 'dashboard'
        );
      }
      await loadUserContextData(currentUser);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Unable to connect to Supabase backend.'
      );
    } finally {
      setLoading(false);
    }
  }, [loadUserContextData]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  // Listen for live incoming notifications and play alert sound
  useEffect(() => {
    if (!supabase || !user) return;

    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          void refreshNotifications();
        }
      )
      .subscribe();

    const intervalId = window.setInterval(() => {
      void refreshNotifications();
    }, 20000);

    return () => {
      window.clearInterval(intervalId);
      void supabase?.removeChannel(channel);
    };
  }, [user, refreshNotifications]);

  const toggleLanguage = () => {
    const next: Language = language === 'en' ? 'ta' : 'en';
    setLanguage(next);
    complaintService.setLanguage(next);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabledState(next);
    persistSoundEnabled(next);
    if (next) {
      playNotificationSound();
    }
  };

  const openNotifications = () => {
    setDashboardTab('notifications');
    setActiveView('dashboard');
    void refreshNotifications();
  };

  const openPassport = (complaintCode: string) => {
    setSelectedPassportCode(complaintCode);
    setActiveView('passport');
  };

  const signIn = async (email: string, password: string) => {
    try {
      const res = await complaintService.signIn(email, password);
      if (res.error) return res.error;
      setUser(res.user);
      setErrorBanner(null);
      const [loadedComplaints, loadedDepartments, loadedSurveys] = await Promise.all([
        complaintService.getComplaints(),
        departments.length > 0 ? Promise.resolve(departments) : complaintService.getDepartments(),
        surveys.length > 0 ? Promise.resolve(surveys) : surveyService.getSurveys(),
        loadUserContextData(res.user),
      ]);
      setComplaints(loadedComplaints);
      setDepartments(loadedDepartments);
      setSurveys(loadedSurveys);
      if (res.user && (res.user.role === 'admin' || res.user.role === 'department')) {
        setActiveView('admin');
      } else {
        setActiveView('dashboard');
      }
      setAuthModalOpen(false);
      return undefined;
    } catch (err) {
      return err instanceof Error ? err.message : 'Unable to sign in. Please check your connection.';
    }
  };

  const registerCitizen = async (params: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    wardArea: string;
  }) => {
    try {
      const res = await complaintService.registerCitizen(params);
      if (res.error) return { error: res.error };
      if (res.info) return { info: res.info };
      setUser(res.user);
      setErrorBanner(null);
      await loadUserContextData(res.user);
      setActiveView('dashboard');
      setAuthModalOpen(false);
      return {};
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Registration failed. Please check your connection.',
      };
    }
  };

  const signOut = async () => {
    await complaintService.signOut();
    setUser(null);
    await loadUserContextData(null);
    setActiveView('home');
    setAuthModalOpen(true);
  };

  const createComplaint = async (input: CreateComplaintInput) => {
    if (!user) {
      setAuthModalOpen(true);
      throw new Error('Please sign in to submit a complaint.');
    }
    const created = await complaintService.createComplaint(input, user);
    playSubmissionSound();
    const updatedComplaints = await complaintService.getComplaints();
    setComplaints(updatedComplaints);
    await loadUserContextData(user);
    setSelectedPassportCode(created.complaintCode);
    setActiveView('passport');
    return created;
  };

  const updateComplaintWorkflow = async (params: {
    complaintId: string;
    status: ComplaintStatus;
    note: string;
    assignedDepartmentId?: string;
    duplicateOfCode?: string;
    afterImageUrl?: string;
    afterVideoUrl?: string;
  }) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const updated = await complaintService.updateComplaintWorkflow({
      ...params,
      actor: user,
    });
    playSubmissionSound();
    setComplaints(updated);
    await loadUserContextData(user);
  };

  const submitFeedback = async (complaintId: string, rating: number, feedback: string) => {
    const updated = await complaintService.submitCitizenFeedback({
      complaintId,
      rating,
      feedback,
    });
    playSubmissionSound();
    setComplaints(updated);
  };

  const toggleSupport = async (complaintId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const updated = await complaintService.toggleSupport(complaintId, user.id);
    setComplaints(updated);
  };

  const toggleSaved = async (complaintId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const nextSaved = await complaintService.toggleSavedComplaint(complaintId, user.id);
    setSavedComplaintIds(nextSaved);
  };

  const markAllNotificationsRead = async () => {
    if (!user) return;
    const next = await complaintService.markAllNotificationsRead(user.id);
    prevNotificationIdsRef.current = new Set(next.map((n) => n.id));
    setNotifications(next);
  };

  const submitSurvey = async (input: CreateSurveyInput) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const updated = await surveyService.submitSurvey(input, user.id);
    playSubmissionSound();
    setSurveys(updated);
  };

  const saveNotificationPrefs = async (prefs: NotificationPreferences) => {
    const saved = await surveyService.saveNotificationPreferences(prefs);
    setNotificationPrefs(saved);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        language,
        theme,
        t: TRANSLATIONS[language],
        activeView,
        dashboardTab,
        selectedPassportCode,
        complaints,
        departments,
        savedComplaintIds,
        notifications,
        surveys,
        notificationPrefs,
        soundEnabled,
        loading,
        errorBanner,
        retryBootstrap: bootstrap,
        authModalOpen,
        setAuthModalOpen,
        setActiveView,
        setDashboardTab,
        openNotifications,
        openPassport,
        toggleLanguage,
        toggleTheme,
        toggleSound,
        signIn,
        registerCitizen,
        signOut,
        createComplaint,
        updateComplaintWorkflow,
        submitFeedback,
        toggleSupport,
        toggleSaved,
        markAllNotificationsRead,
        refreshNotifications,
        submitSurvey,
        saveNotificationPrefs,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}

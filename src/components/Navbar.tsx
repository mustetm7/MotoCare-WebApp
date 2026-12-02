import React from 'react';
import { ActiveTab, Motorcycle, UserSubscription, CloudSyncStatus, ServiceRecord, MaintenanceReminder } from '../types';
import {
  Bell,
  ChevronDown,
  Plus,
  Check,
  Vibrate,
  AlertTriangle,
  ShieldCheck,
  Settings,
  Sun,
  Moon,
  FileText,
  Trash2,
  X,
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { PWAInstallButton } from './PWAInstallButton';
import {
  testOverdueAlert,
  getNotificationPermission,
  requestNotificationPermission,
} from '../utils/notifications';
import {
  ThemeMode,
  loadThemePreference,
  saveThemePreference,
  generatePrintableMaintenancePdfReport,
} from '../utils/storage';
import { useAuth } from '../context/AuthContext';
import { OWNER_ADMIN_EMAIL } from '../utils/firebase';
import { permanentlyDeleteUserAccount } from '../utils/firestoreService';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  motorcycles: Motorcycle[];
  activeBike: Motorcycle | null;
  subscription: UserSubscription;
  hasProAccess?: boolean;
  syncStatus?: CloudSyncStatus;
  onRetrySync?: () => void;
  pendingConflictsCount?: number;
  onOpenConflictReview?: () => void;
  onSelectBike: (bikeId: string) => void;
  onOpenAddBike: () => void;
  onOpenAddService: () => void;
  onOpenPaywall: () => void;
  onOpenCasaBooklet?: () => void;
  onGoToHome?: () => void;
  onOpenAdminPortal?: () => void;
  overdueCount: number;
  overdueReminders?: MaintenanceReminder[];
  approachingReminders?: MaintenanceReminder[];
  onOpenServiceForReminder?: (reminder: MaintenanceReminder) => void;
  onOpenAuthScreen?: (mode?: 'signin' | 'register') => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  serviceRecords?: ServiceRecord[];
  reminders?: MaintenanceReminder[];
  onDownloadPdfReport?: () => void;
  onDeleteAccount?: (password?: string) => Promise<void>;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  motorcycles,
  activeBike,
  subscription,
  hasProAccess: propHasProAccess,
  syncStatus = 'synced',
  onRetrySync,
  pendingConflictsCount = 0,
  onOpenConflictReview,
  onSelectBike,
  onOpenAddBike,
  onOpenAddService,
  onOpenPaywall,
  onGoToHome,
  onOpenAdminPortal,
  overdueCount,
  overdueReminders = [],
  approachingReminders: propApproachingReminders,
  onOpenServiceForReminder,
  onOpenAuthScreen,
  theme: propTheme,
  onToggleTheme,
  serviceRecords = [],
  reminders = [],
  onDownloadPdfReport,
  onDeleteAccount,
}) => {
  const approachingReminders = React.useMemo(() => {
    if (propApproachingReminders) return propApproachingReminders;
    if (!activeBike) return [];
    return reminders.filter((r) => {
      if (r.bikeId && r.bikeId !== activeBike.id) return false;
      const remKm = r.nextDueOdo - activeBike.odometer;
      return remKm > 0 && remKm <= 350;
    });
  }, [propApproachingReminders, activeBike, reminders]);

  const approachingCount = approachingReminders.length;
  const totalAlertCount = overdueCount + approachingCount;

  const {
    user,
    hasProAccess: contextHasProAccess,
    signIn,
    signOut,
    deleteAccount,
    permanentAccountDelete: contextPermanentAccountDelete,
  } = useAuth();
  const isExactAdmin =
    Boolean(user) &&
    user?.email?.toLowerCase() === OWNER_ADMIN_EMAIL &&
    user?.emailVerified === true;
  const requiresPasswordForDelete = Boolean(
    user?.providerData &&
      Array.isArray(user.providerData) &&
      user.providerData.some((p) => p?.providerId === 'password')
  );

  const [bikeMenuOpen, setBikeMenuOpen] = React.useState(false);
  const [bellOpen, setBellOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false);
  const [doubleConfirmChecked, setDoubleConfirmChecked] = React.useState(false);
  const [deletePassword, setDeletePassword] = React.useState('');
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [isDeletingAccount, setIsDeletingAccount] = React.useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = React.useState(false);
  const [localTheme, setLocalTheme] = React.useState<ThemeMode>(() => loadThemePreference());
  const currentTheme = propTheme ?? localTheme;

  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const bellContainerRef = React.useRef<HTMLDivElement>(null);
  const userContainerRef = React.useRef<HTMLDivElement>(null);
  const settingsContainerRef = React.useRef<HTMLDivElement>(null);
  const isActivePaidPro =
    subscription.tier === 'pro' &&
    subscription.status === 'active' &&
    !subscription.isExpired;
  const isPro = propHasProAccess ?? contextHasProAccess ?? (isExactAdmin || isActivePaidPro);

  const [notifPerm, setNotifPerm] = React.useState<NotificationPermission>(() =>
    getNotificationPermission()
  );
  const [testingVibration, setTestingVibration] = React.useState(false);

  const handleToggleThemeClick = () => {
    sounds.playClick();
    if (onToggleTheme) {
      onToggleTheme();
    } else {
      const next: ThemeMode = currentTheme === 'dark' ? 'light' : 'dark';
      setLocalTheme(next);
      saveThemePreference(next);
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next === 'dark');
        document.documentElement.setAttribute('data-theme', next);
      }
    }
  };

  const handleDownloadPrintablePdf = () => {
    sounds.playClick();
    if (onDownloadPdfReport) {
      onDownloadPdfReport();
    } else {
      generatePrintableMaintenancePdfReport(activeBike, serviceRecords, reminders);
    }
  };

  const handleOpenDeleteAccountModal = () => {
    sounds.playClick();
    setDoubleConfirmChecked(false);
    setDeletePassword('');
    setDeleteError(null);
    setConfirmDeleteOpen(true);
    setSettingsMenuOpen(false);
    setUserMenuOpen(false);
  };

  const handleExecuteDeleteAccount = async () => {
    if (isDeletingAccount) return;
    setDeleteError(null);
    if (requiresPasswordForDelete && !deletePassword.trim()) {
      setDeleteError('Please enter your current password to confirm permanent account deletion.');
      return;
    }

    setIsDeletingAccount(true);
    try {
      const passwordArg = deletePassword.trim() || undefined;
      if (onDeleteAccount) {
        await onDeleteAccount(passwordArg);
      } else if (deleteAccount) {
        await deleteAccount(passwordArg);
      } else if (contextPermanentAccountDelete) {
        await contextPermanentAccountDelete(passwordArg);
      } else if (user) {
        await permanentlyDeleteUserAccount(user, passwordArg);
      }
      setConfirmDeleteOpen(false);
      setDoubleConfirmChecked(false);
      setDeletePassword('');
      setDeleteError(null);
      setUserMenuOpen(false);
      setSettingsMenuOpen(false);
    } catch (err: any) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to delete account. Please re-authenticate and try again.';
      setDeleteError(msg);
    } finally {
      setIsDeletingAccount(false);
    }
  };

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setBikeMenuOpen(false);
      }
      if (bellContainerRef.current && !bellContainerRef.current.contains(event.target as Node)) {
        setBellOpen(false);
      }
      if (userContainerRef.current && !userContainerRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
      if (settingsContainerRef.current && !settingsContainerRef.current.contains(event.target as Node)) {
        setSettingsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRequestPermission = async () => {
    const perm = await requestNotificationPermission();
    setNotifPerm(perm);
  };

  const handleTestAlert = async () => {
    setTestingVibration(true);
    await testOverdueAlert();
    setTimeout(() => setTestingVibration(false), 1600);
  };

  return (
    <header className="sticky top-0 z-40 w-full max-w-full bg-white border-b border-slate-100 shadow-sm">
      <div className="max-w-2xl lg:max-w-4xl mx-auto px-2.5 xs:px-3.5 sm:px-6">
        <div
          data-testid="navbar-top-row"
          className="flex flex-wrap md:flex-nowrap items-center justify-between min-h-[56px] md:h-16 py-1.5 md:py-0 gap-x-2 gap-y-1.5 sm:gap-2.5 md:gap-3"
        >
          {/* Logo & App Name - Clicking returns to Welcome Homepage */}
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              if (onGoToHome) onGoToHome();
              else onTabChange('garage');
            }}
            className="flex items-center gap-1.5 xs:gap-2 sm:gap-2.5 text-left group min-w-0 shrink cursor-pointer"
            title="Go to Home / Welcome"
          >
            {/* Official MotoCare Logo Image */}
            <img
              src="/logo.png"
              alt="MotoCare Official Logo"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl object-contain shadow-md shadow-slate-900/10 shrink-0 border border-slate-100 bg-[#0B0F19]"
            />

            <div className="min-w-0">
              <div className="flex items-center gap-1 leading-none">
                <span className="text-base xs:text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-black">
                  Moto<span className="text-[#FF6B00]">Care</span>
                </span>
              </div>
              <div className="hidden xs:block text-[8px] sm:text-[9.5px] font-bold text-slate-400 tracking-wider uppercase mt-0.5 truncate max-w-[115px] sm:max-w-[130px] lg:max-w-none">
                MAINTENANCE • REMINDERS • MORE
              </div>
            </div>
          </button>

          {/* Right Header Controls - Wraps gracefully on narrow and intermediate viewports (320px–767px) so upper-right buttons are never clipped */}
          <div
            data-testid="navbar-right-controls"
            className="flex flex-wrap items-center justify-end gap-1 xs:gap-1.5 sm:gap-1.5 md:gap-2 ml-auto min-w-0 max-w-full"
          >
            {/* In-App PWA Install Button (Android & iOS) */}
            <PWAInstallButton variant="header" />

            {/* User Settings (Theme Toggle & PDF Report) */}
            <div className="relative shrink-0" ref={settingsContainerRef}>
              <button
                type="button"
                data-testid="user-settings-button"
                onClick={() => setSettingsMenuOpen((prev) => !prev)}
                className="min-h-[36px] min-w-[36px] p-1.5 sm:p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors relative cursor-pointer flex items-center justify-center"
                title="User Settings"
                aria-label="Open user settings"
              >
                <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {settingsMenuOpen && (
                <div
                  data-testid="user-settings-menu"
                  className="fixed inset-x-2.5 top-16 md:inset-x-auto md:top-full md:absolute md:right-0 md:mt-2 md:w-64 max-w-[calc(100vw-1.25rem)] bg-white border border-slate-100 rounded-2xl shadow-2xl p-3.5 z-50 text-xs space-y-2.5 animate-in fade-in zoom-in-95 duration-100"
                >
                  <div className="font-extrabold text-slate-900 pb-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Settings className="w-4 h-4 text-[#FF6B00]" />
                      <span>User Settings</span>
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {currentTheme === 'dark' ? 'Dark' : 'Light'}
                    </span>
                  </div>

                  {/* Theme Toggle Row */}
                  <div className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-2">
                      {currentTheme === 'dark' ? (
                        <Moon className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Sun className="w-4 h-4 text-[#FF6B00]" />
                      )}
                      <div>
                        <div className="font-bold text-slate-800">Appearance</div>
                        <div className="text-[10px] text-slate-400">
                          {currentTheme === 'dark' ? 'Dark Mode Active' : 'Light Mode Active'}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={currentTheme === 'dark'}
                      data-testid="user-settings-theme-toggle"
                      onClick={handleToggleThemeClick}
                      title={currentTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                      aria-label={currentTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                      className={`px-2.5 py-1 rounded-xl font-bold text-[11px] flex items-center gap-1.5 border transition-colors cursor-pointer ${
                        currentTheme === 'dark'
                          ? 'bg-slate-800 text-amber-400 border-slate-700'
                          : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {currentTheme === 'dark' ? (
                        <>
                          <Moon className="w-3.5 h-3.5" />
                          <span>Dark</span>
                        </>
                      ) : (
                        <>
                          <Sun className="w-3.5 h-3.5" />
                          <span>Light</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Printable PDF Report Download in Settings */}
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      data-testid="settings-download-pdf-report-btn"
                      onClick={() => {
                        handleDownloadPrintablePdf();
                        setSettingsMenuOpen(false);
                      }}
                      title="Download Printable PDF Maintenance Report"
                      aria-label="Download Printable PDF Maintenance Report"
                      className="w-full py-2 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-[#FF6B00] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Download PDF Report</span>
                    </button>
                  </div>

                  {/* Delete Account in Application User Settings */}
                  {user && (
                    <div className="pt-1.5 border-t border-slate-100">
                      <button
                        type="button"
                        data-testid="settings-delete-account-btn"
                        onClick={handleOpenDeleteAccountModal}
                        title="Permanently Delete Account"
                        aria-label="Delete Account from Settings"
                        className="w-full py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Account</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div className="relative shrink-0" ref={bellContainerRef}>
              <button
                type="button"
                data-testid="notification-bell-button"
                onClick={() => setBellOpen(!bellOpen)}
                className="min-h-[36px] min-w-[36px] p-1.5 sm:p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors relative cursor-pointer flex items-center justify-center"
                title="Notifications"
                aria-label="View maintenance notifications"
              >
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                {totalAlertCount > 0 && (
                  <span
                    className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ring-2 ring-white animate-pulse ${
                      overdueCount > 0 ? 'bg-red-500' : 'bg-amber-500'
                    }`}
                  />
                )}
              </button>

              {bellOpen && (
                <div
                  data-testid="notification-bell-dropdown"
                  className="fixed inset-x-2.5 top-16 md:inset-x-auto md:top-full md:absolute md:right-0 md:mt-2 md:w-80 max-w-[calc(100vw-1.25rem)] bg-white rounded-3xl shadow-2xl border border-slate-100 p-4 z-50 text-xs space-y-3 animate-in fade-in zoom-in-95 duration-100"
                >
                  <div className="font-extrabold text-slate-900 pb-2 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <Bell className="w-4 h-4 text-[#FF6B00]" />
                      <span>Maintenance Alerts</span>
                    </span>
                    <div className="flex items-center gap-1">
                      {approachingCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">
                          {approachingCount} Due Soon
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          overdueCount > 0 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {overdueCount} Overdue
                      </span>
                    </div>
                  </div>

                  {/* Push Notification & Vibration Controls */}
                  <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        <Vibrate className="w-3.5 h-3.5 text-blue-600" />
                        <span>Phone Push &amp; Vibration</span>
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                          notifPerm === 'granted' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {notifPerm === 'granted' ? 'ACTIVE ✓' : 'STANDBY'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {notifPerm !== 'granted' && (
                        <button
                          type="button"
                          data-testid="enable-push-notifications-btn"
                          onClick={handleRequestPermission}
                          className="flex-1 min-w-[110px] py-1.5 px-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded-xl transition-colors shadow-sm cursor-pointer"
                        >
                          Enable Browser Alerts
                        </button>
                      )}
                      <button
                        type="button"
                        data-testid="test-push-vibration-btn"
                        onClick={handleTestAlert}
                        className={`flex-1 min-w-[110px] py-1.5 px-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[10px] rounded-xl transition-colors shadow-2xs flex items-center justify-center gap-1 cursor-pointer ${
                          testingVibration ? 'animate-bounce text-[#FF6B00]' : ''
                        }`}
                      >
                        <Vibrate className="w-3 h-3 text-amber-500" />
                        <span>Test Phone Vibrate</span>
                      </button>
                    </div>
                  </div>

                  {/* Overdue & Approaching Task List */}
                  <div className="space-y-1.5 max-h-56 overflow-y-auto">
                    {overdueReminders && overdueReminders.length > 0 &&
                      overdueReminders.map((rem) => {
                        const overdueKm = (activeBike?.odometer || 0) - rem.nextDueOdo;
                        return (
                          <div
                            key={rem.id}
                            className="p-2.5 bg-red-50/70 border border-red-200 rounded-2xl text-left space-y-1"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
                              <span className="font-extrabold text-red-700 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3 shrink-0" />
                                <span>OVERDUE by {Math.abs(overdueKm).toLocaleString()} km</span>
                              </span>
                              <span className="text-slate-400 font-mono">
                                Due: {rem.nextDueOdo.toLocaleString()} km
                              </span>
                            </div>
                            <div className="font-bold text-slate-800 text-xs truncate">{rem.title}</div>
                            {onOpenServiceForReminder && (
                              <button
                                type="button"
                                onClick={() => {
                                  setBellOpen(false);
                                  onOpenServiceForReminder(rem);
                                }}
                                className="text-[10px] font-bold text-[#FF6B00] hover:underline block pt-0.5 cursor-pointer"
                              >
                                + Mark as Serviced Now →
                              </button>
                            )}
                          </div>
                        );
                      })}

                    {approachingReminders.length > 0 &&
                      approachingReminders.map((rem) => {
                        const remainingKm = Math.max(1, rem.nextDueOdo - (activeBike?.odometer || 0));
                        return (
                          <div
                            key={rem.id}
                            data-testid="approaching-notification-item"
                            className="p-2.5 bg-amber-50/80 border border-amber-200 rounded-2xl text-left space-y-1"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
                              <span className="font-extrabold text-amber-800 flex items-center gap-1">
                                <Bell className="w-3 h-3 text-[#FF6B00] shrink-0" />
                                <span>DUE SOON in {remainingKm.toLocaleString()} km</span>
                              </span>
                              <span className="text-slate-400 font-mono">
                                At: {rem.nextDueOdo.toLocaleString()} km
                              </span>
                            </div>
                            <div className="font-bold text-slate-800 text-xs truncate">{rem.title}</div>
                            {onOpenServiceForReminder && (
                              <button
                                type="button"
                                onClick={() => {
                                  setBellOpen(false);
                                  onOpenServiceForReminder(rem);
                                }}
                                className="text-[10px] font-bold text-[#FF6B00] hover:underline block pt-0.5 cursor-pointer"
                              >
                                + Log Service Now →
                              </button>
                            )}
                          </div>
                        );
                      })}

                    {overdueCount === 0 && approachingCount === 0 && (
                      <div className="py-3 text-center text-slate-500">
                        <Check className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                        <p className="font-medium text-xs">All PMS intervals are up to date!</p>
                        <p className="text-[10px] text-slate-400">
                          Push alerts trigger when your odometer approaches or reaches due mileage.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Upgrade & Motorcycle Nickname Container - Explicitly anchored stack */}
            <div className="relative flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0" ref={dropdownRef}>
              <div className="flex flex-col items-end justify-center shrink-0 min-w-0">
              {/* UPGRADE / PRO Button & Google User Avatar */}
              <div className="flex flex-wrap items-center justify-end gap-1 sm:gap-1.5">
                {/* Cloud Sync Status Indicator (Synced, Syncing, Offline Cache, Sync Error) */}
                {user && (
                  <button
                    type="button"
                    data-testid="cloud-sync-status-btn"
                    onClick={() => {
                      if (pendingConflictsCount > 0 && onOpenConflictReview) {
                        onOpenConflictReview();
                      } else if ((syncStatus === 'sync_error' || syncStatus === 'offline_cache') && onRetrySync) {
                        onRetrySync();
                      }
                    }}
                    className={`min-h-[32px] sm:min-h-[34px] px-2 py-1 rounded-xl text-[9px] sm:text-[10px] font-bold flex items-center justify-center gap-1 border transition-colors shrink-0 ${
                      syncStatus === 'sync_error'
                        ? 'bg-red-50 text-red-700 border-red-200 cursor-pointer'
                        : syncStatus === 'offline_cache'
                        ? 'bg-amber-50 text-amber-800 border-amber-200 cursor-pointer'
                        : syncStatus === 'syncing'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                    title={
                      syncStatus === 'sync_error'
                        ? 'Sync Error - Click to retry queued cloud updates'
                        : syncStatus === 'offline_cache'
                        ? 'Offline Cache - Changes queued for sync when online'
                        : syncStatus === 'syncing'
                        ? 'Syncing changes to Firestore...'
                        : 'Synced across devices'
                    }
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        syncStatus === 'sync_error'
                          ? 'bg-red-500'
                          : syncStatus === 'offline_cache'
                          ? 'bg-amber-500'
                          : syncStatus === 'syncing'
                          ? 'bg-blue-500 animate-ping'
                          : 'bg-emerald-500'
                      }`}
                    />
                    <span className="hidden md:inline">
                      {syncStatus === 'sync_error'
                        ? 'Sync Error'
                        : syncStatus === 'offline_cache'
                        ? 'Offline Cache'
                        : syncStatus === 'syncing'
                        ? 'Syncing'
                        : 'Synced'}
                    </span>
                  </button>
                )}

                {/* Visible Admin Portal button for verified owner */}
                {isExactAdmin && onOpenAdminPortal && (
                  <button
                    type="button"
                    data-testid="navbar-admin-portal-btn"
                    onClick={() => {
                      sounds.playClick();
                      onOpenAdminPortal();
                    }}
                    className="min-h-[32px] sm:min-h-[34px] px-2 sm:px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-500 to-[#FF6B00] hover:from-amber-600 hover:to-[#e05e00] text-slate-950 font-black text-[10px] sm:text-xs flex items-center gap-1 shadow-md shadow-orange-500/25 transition-all shrink-0 cursor-pointer active:scale-95"
                    title="Administrator access only"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                    <span>Admin</span>
                  </button>
                )}

                {isPro ? (
                  <button
                    type="button"
                    data-testid="navbar-pro-badge-btn"
                    onClick={onOpenPaywall}
                    className="min-h-[32px] sm:min-h-[34px] px-2 sm:px-2.5 py-1 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] sm:text-xs font-extrabold flex items-center gap-1 transition-all shadow-2xs leading-none shrink-0 cursor-pointer"
                    title="MotoCare Pro Active - Tap to view subscription"
                  >
                    <span className="text-amber-500 text-[11px]">★</span>
                    <span className="tracking-wide">PRO</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="navbar-upgrade-btn"
                    onClick={onOpenPaywall}
                    className="min-h-[32px] sm:min-h-[34px] px-2 sm:px-2.5 py-1 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] sm:text-xs font-extrabold flex items-center gap-1 shadow-2xs transition-all leading-none shrink-0 cursor-pointer"
                    title="Upgrade to MotoCare Pro"
                  >
                    <span className="text-amber-500 text-[11px]">★</span>
                    <span className="tracking-wider">UPGRADE</span>
                  </button>
                )}

                {/* Real Firebase Google User Avatar / Sign-In Button */}
                <div className="relative shrink-0" ref={userContainerRef}>
                  {user ? (
                    <button
                      type="button"
                      data-testid="navbar-user-avatar-btn"
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className="w-8 h-8 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-slate-200 hover:ring-2 hover:ring-[#FF6B00] transition-all shrink-0 cursor-pointer flex items-center justify-center"
                      title={`Signed in as ${user.displayName || user.email}`}
                      aria-label={`Account menu for ${user.displayName || user.email}`}
                    >
                      {user.photoURL ? (
                        <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-cyan-100 text-cyan-800 font-bold text-xs flex items-center justify-center">
                          {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                        </div>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid="navbar-signin-btn"
                      onClick={() => {
                        if (onOpenAuthScreen) {
                          onOpenAuthScreen('signin');
                        } else {
                          signIn();
                        }
                      }}
                      className="min-h-[32px] sm:min-h-[34px] px-2 sm:px-2.5 py-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[10px] sm:text-xs font-bold flex items-center gap-1 shadow-2xs transition-all leading-none shrink-0 cursor-pointer"
                      title="Sign In to sync garage across devices"
                    >
                      <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                      </svg>
                      <span>Sign In</span>
                    </button>
                  )}

                  {/* User Profile Dropdown Menu */}
                  {user && userMenuOpen && (
                    <div className="fixed inset-x-2.5 top-16 md:inset-x-auto md:top-full md:absolute md:right-0 md:mt-2 md:w-60 max-w-[calc(100vw-1.25rem)] bg-white border border-slate-100 rounded-2xl shadow-xl p-3 z-50 text-xs space-y-2 animate-in fade-in">
                      <div className="border-b border-slate-100 pb-2">
                        <div className="font-extrabold text-slate-800 truncate">{user.displayName || 'MotoCare Rider'}</div>
                        <div className="text-[10px] text-slate-400 truncate">{user.email}</div>
                      </div>
                      <div className="text-[11px] text-slate-600 flex justify-between">
                        <span>Status:</span>
                        <span className={`font-bold ${isPro ? 'text-[#FF6B00]' : 'text-slate-600'}`}>
                          {isPro ? '★ Pro Member' : 'Free Tier'}
                        </span>
                      </div>

                      {/* Theme Toggle in User Profile Menu */}
                      <div className="flex items-center justify-between py-1 border-t border-slate-100">
                        <span className="text-[11px] text-slate-600 flex items-center gap-1.5">
                          {currentTheme === 'dark' ? (
                            <Moon className="w-3.5 h-3.5 text-amber-400" />
                          ) : (
                            <Sun className="w-3.5 h-3.5 text-[#FF6B00]" />
                          )}
                          <span>Theme:</span>
                        </span>
                        <button
                          type="button"
                          data-testid="profile-theme-toggle"
                          onClick={handleToggleThemeClick}
                          title={currentTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                          aria-label={currentTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                          className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] transition-colors cursor-pointer"
                        >
                          {currentTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                        </button>
                      </div>

                      {/* Download Printable PDF Report from Profile */}
                      <button
                        type="button"
                        data-testid="profile-download-pdf-report-btn"
                        onClick={() => {
                          handleDownloadPrintablePdf();
                          setUserMenuOpen(false);
                        }}
                        title="Download Printable PDF Maintenance Report"
                        aria-label="Download Printable PDF Maintenance Report"
                        className="w-full py-2 px-2.5 text-left text-xs font-bold bg-orange-50 hover:bg-orange-100 text-[#FF6B00] border border-orange-200/80 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>Download PDF Report</span>
                      </button>

                      {/* Admin Portal quick link for verified owner */}
                      {isExactAdmin && onOpenAdminPortal && (
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            sounds.playClick();
                            onOpenAdminPortal();
                          }}
                          className="w-full py-2 px-2.5 text-left text-xs font-black bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 text-amber-950 border border-amber-300/80 rounded-xl transition-all flex items-center justify-between cursor-pointer shadow-xs my-1"
                        >
                          <div className="flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-[#FF6B00]" />
                            <span>Admin Console</span>
                          </div>
                          <span className="text-[9px] bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                            Admin
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          setConfirmDeleteOpen(false);
                          signOut();
                        }}
                        className="w-full py-1.5 text-center text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                      >
                        Sign Out
                      </button>

                      {/* Permanent Account Deletion */}
                      <div className="pt-1.5 border-t border-slate-100">
                        <button
                          type="button"
                          data-testid="profile-delete-account-btn"
                          onClick={handleOpenDeleteAccountModal}
                          title="Permanently Delete Account"
                          aria-label="Permanently Delete Account"
                          className="w-full py-1.5 px-2 text-center text-[11px] font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Account</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Motorcycle Nickname explicitly anchored directly below the UPGRADE / PRO button on mobile */}
              {activeBike && activeBike.id && (
                <button
                  type="button"
                  data-testid="mobile-bike-switcher-btn"
                  onClick={() => setBikeMenuOpen(!bikeMenuOpen)}
                  className="sm:hidden mt-1 px-2 py-0.5 min-h-[24px] rounded-md bg-orange-50/90 hover:bg-orange-100 border border-orange-200/90 text-[10px] font-bold text-[#FF6B00] hover:text-[#d44d00] transition-all flex items-center gap-1 max-w-[130px] truncate shadow-2xs cursor-pointer active:scale-95 leading-none shrink-0"
                  title="Switch Active Motorcycle"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: activeBike.customColorBadge || '#00C5FF' }}
                  />
                  <span className="truncate font-bold tracking-tight">
                    {activeBike.nickname ? `'${activeBike.nickname}'` : activeBike.model}
                  </span>
                  <ChevronDown className="w-2.5 h-2.5 text-orange-400 shrink-0" />
                </button>
              )}
              </div>

              {/* Desktop-only Garage Switcher Pill */}
              {motorcycles.length > 0 && (
                <div className="hidden sm:block shrink-0">
                  <button
                    type="button"
                    data-testid="desktop-bike-switcher-btn"
                    onClick={() => setBikeMenuOpen(!bikeMenuOpen)}
                    className="flex items-center gap-1.5 px-2 md:px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium border border-slate-200 cursor-pointer"
                    title="Switch Motorcycle"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: activeBike?.customColorBadge || '#00C5FF' }}
                    />
                    <span className="max-w-[78px] md:max-w-[110px] truncate font-bold text-slate-800">
                      {activeBike?.nickname ? `'${activeBike.nickname}'` : activeBike?.model || 'My Bike'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
              )}

              {/* Shared Garage Switcher Dropdown (for mobile & desktop) */}
              {bikeMenuOpen && (
                <div className="fixed inset-x-2.5 top-16 md:inset-x-auto md:top-full md:absolute md:right-0 md:mt-2 md:w-64 max-w-[calc(100vw-1.25rem)] bg-white border border-slate-100 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 flex items-center justify-between">
                    <span>Garage Bikes ({motorcycles.length})</span>
                    {!isPro && <span className="text-[#FF6B00]">Free (1 bike)</span>}
                  </div>

                  <div className="max-h-60 overflow-y-auto py-1">
                    {motorcycles.map((bike) => (
                      <button
                        key={bike.id}
                        onClick={() => {
                          onSelectBike(bike.id);
                          setBikeMenuOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors ${
                          activeBike?.id === bike.id
                            ? 'bg-orange-50 text-[#FF6B00] font-bold'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="truncate pr-2">
                          <div className="font-bold truncate flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 rounded-full inline-block shrink-0"
                              style={{ backgroundColor: bike.customColorBadge || '#00C5FF' }}
                            />
                            {bike.nickname ? `"${bike.nickname}"` : `${bike.brand} ${bike.model}`}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {bike.year} {bike.brand} {bike.model} · {bike.odometer.toLocaleString()} km
                          </div>
                        </div>
                        {activeBike?.id === bike.id && <Check className="w-4 h-4 text-[#FF6B00] shrink-0" />}
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 mt-1 pt-1.5 px-2">
                    <button
                      onClick={() => {
                        setBikeMenuOpen(false);
                        onOpenAddBike();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-[#FF6B00] hover:bg-orange-50 rounded-xl flex items-center gap-1.5 font-bold transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Motorcycle to Garage
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Double-Confirmation Modal Dialog for Permanent Account Deletion */}
      {confirmDeleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-dialog-title"
          data-testid="delete-account-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3.5 sm:p-4 animate-in fade-in duration-150"
        >
          <div
            data-testid="confirm-delete-account-box"
            className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-red-100 p-4 sm:p-6 space-y-4 text-left"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="delete-account-dialog-title"
                    className="text-sm sm:text-base font-black text-slate-900"
                  >
                    Permanently Delete Account?
                  </h2>
                  <p className="text-[10px] sm:text-[11px] font-bold text-red-600 uppercase tracking-wider">
                    Double Confirmation Required
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isDeletingAccount}
                onClick={() => {
                  setConfirmDeleteOpen(false);
                  setDoubleConfirmChecked(false);
                  setDeletePassword('');
                  setDeleteError(null);
                }}
                title="Close dialog"
                aria-label="Close delete account dialog"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 sm:p-3.5 rounded-2xl bg-red-50 border border-red-200 space-y-2 text-xs text-red-900 leading-relaxed">
              <p className="font-extrabold">
                All data (motorcycles, service records, reminders) will be permanently removed and cannot be restored.
              </p>
              <p className="font-medium text-red-800">
                While you can register again later using the same email address, your previous data cannot be restored.
              </p>
            </div>

            {requiresPasswordForDelete && (
              <div className="space-y-1.5">
                <label
                  htmlFor="delete-account-password"
                  className="block text-[11px] font-bold text-slate-700"
                >
                  Confirm Current Password
                </label>
                <input
                  id="delete-account-password"
                  type="password"
                  data-testid="delete-account-password-input"
                  value={deletePassword}
                  onChange={(e) => {
                    setDeletePassword(e.target.value);
                    if (deleteError) setDeleteError(null);
                  }}
                  placeholder="Enter your password to re-authenticate"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-red-500"
                />
              </div>
            )}

            <label
              htmlFor="delete-account-double-confirm"
              className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer select-none"
            >
              <input
                id="delete-account-double-confirm"
                type="checkbox"
                data-testid="delete-account-double-confirm-checkbox"
                checked={doubleConfirmChecked}
                onChange={(e) => setDoubleConfirmChecked(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-red-600 rounded cursor-pointer shrink-0"
              />
              <span className="text-xs font-bold text-slate-700 leading-snug">
                I understand that all my motorcycles, service records, and reminders will be permanently removed and cannot be restored.
              </span>
            </label>

            {deleteError && (
              <div
                role="alert"
                data-testid="delete-account-error-message"
                className="p-2.5 rounded-xl bg-red-100 border border-red-300 text-red-800 text-xs font-bold break-words"
              >
                {deleteError}
              </div>
            )}

            <div className="flex flex-col-reverse xs:flex-row items-stretch xs:items-center gap-2 sm:gap-2.5 pt-1">
              <button
                type="button"
                data-testid="cancel-delete-account-btn"
                disabled={isDeletingAccount}
                onClick={() => {
                  setConfirmDeleteOpen(false);
                  setDoubleConfirmChecked(false);
                  setDeletePassword('');
                  setDeleteError(null);
                }}
                className="flex-1 py-2.5 px-4 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="confirm-permanent-delete-account-btn"
                disabled={
                  !doubleConfirmChecked ||
                  isDeletingAccount ||
                  (requiresPasswordForDelete && !deletePassword.trim())
                }
                onClick={handleExecuteDeleteAccount}
                className="flex-1 py-2.5 px-4 min-h-[40px] rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-red-300 disabled:cursor-not-allowed text-white font-extrabold text-xs shadow-md shadow-red-600/20 transition-colors cursor-pointer"
              >
                {isDeletingAccount ? 'Deleting Account...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

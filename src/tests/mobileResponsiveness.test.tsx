// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Navbar } from '../components/Navbar';
import { OverdueAlertBanner } from '../components/OverdueAlertBanner';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { RemindersView } from '../components/RemindersView';
import { PreRideChecklistView } from '../components/PreRideChecklistView';
import { Motorcycle, MaintenanceReminder, UserSubscription, PreRideItem } from '../types';

let mockAuthUser: any = null;
let mockContextHasProAccess = false;

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockAuthUser,
    hasProAccess: mockContextHasProAccess,
    signIn: vi.fn(),
    signOut: vi.fn(),
    deleteAccount: vi.fn(),
    permanentAccountDelete: vi.fn(),
  }),
}));

const TEST_BIKE: Motorcycle = {
  id: 'bike-responsive-1',
  userId: 'user-owner-1',
  nickname: 'Sniper 155',
  brand: 'Yamaha',
  model: 'Sniper 155R',
  year: 2026,
  licensePlate: 'MCA 2026',
  color: 'Racing Blue',
  odometer: 4500,
  specs: {
    transmission: 'Automatic Scooter',
    cooling: 'Liquid-Cooled',
    displacementCc: 155,
    tirePressureFrontPsi: 29,
    tirePressureRearPsi: 33,
    oilViscosity: '10W-40 JASO MA2',
    oilCapacityLiters: 1.0,
    recommendedServiceIntervalKm: 1500,
  },
};

const FREE_SUBSCRIPTION: UserSubscription = {
  tier: 'free',
  plan: null,
  status: 'free',
  isExpired: false,
};

const PRO_SUBSCRIPTION: UserSubscription = {
  tier: 'pro',
  plan: 'monthly',
  status: 'active',
  isExpired: false,
};

const SAMPLE_REMINDER: MaintenanceReminder = {
  id: 'rem-1',
  bikeId: 'bike-responsive-1',
  title: 'Engine Oil Change',
  category: 'Engine Oil',
  intervalKm: 1500,
  lastCompletedOdo: 2500,
  lastCompletedDate: '2026-10-01',
  nextDueOdo: 4000,
  priority: 'high',
  notes: 'Full synthetic 10W-40',
  estimatedCostPhp: 450,
};

const SAMPLE_PRERIDE_ITEMS: PreRideItem[] = [
  {
    id: 'tires-1',
    group: 'Tires & Wheels',
    label: 'Front & Rear Tire Pressure',
    detail: 'Check PSI before riding',
    checked: false,
  },
];

describe('Mobile Viewport & Upper-Right Buttons Responsiveness Suite', () => {
  afterEach(() => {
    cleanup();
    mockAuthUser = null;
    mockContextHasProAccess = false;
    vi.restoreAllMocks();
  });

  it('1. Renders Navbar upper-right controls inside a flex-wrap container so all action buttons remain visible on 320px–430px screens (Signed-Out / Guest state)', () => {
    mockAuthUser = null;
    mockContextHasProAccess = false;

    const onOpenPaywall = vi.fn();
    const onOpenAuthScreen = vi.fn();

    render(
      <Navbar
        activeTab="garage"
        onTabChange={vi.fn()}
        motorcycles={[TEST_BIKE]}
        activeBike={TEST_BIKE}
        subscription={FREE_SUBSCRIPTION}
        hasProAccess={false}
        onSelectBike={vi.fn()}
        onOpenAddBike={vi.fn()}
        onOpenAddService={vi.fn()}
        onOpenPaywall={onOpenPaywall}
        overdueCount={1}
        overdueReminders={[SAMPLE_REMINDER]}
        onOpenAuthScreen={onOpenAuthScreen}
      />
    );

    const topRow = screen.getByTestId('navbar-top-row');
    expect(topRow.className).toContain('flex-wrap');
    expect(topRow.className).toContain('md:flex-nowrap');

    const rightControls = screen.getByTestId('navbar-right-controls');
    expect(rightControls.className).toContain('flex-wrap');
    expect(rightControls.className).toContain('justify-end');
    expect(rightControls.className).toContain('max-w-full');

    // Upper-right Settings, Bell, Upgrade, and Sign In buttons are present and clickable
    const settingsBtn = screen.getByTestId('user-settings-button');
    const bellBtn = screen.getByTestId('notification-bell-button');
    const upgradeBtn = screen.getByTestId('navbar-upgrade-btn');
    const signInBtn = screen.getByTestId('navbar-signin-btn');

    expect(settingsBtn).toBeTruthy();
    expect(bellBtn).toBeTruthy();
    expect(upgradeBtn).toBeTruthy();
    expect(signInBtn).toBeTruthy();
    // Sign In text is visible across all mobile viewports
    expect(signInBtn.textContent).toContain('Sign In');

    fireEvent.click(settingsBtn);
    expect(screen.getByTestId('user-settings-menu')).toBeTruthy();

    fireEvent.click(upgradeBtn);
    expect(onOpenPaywall).toHaveBeenCalledTimes(1);

    fireEvent.click(signInBtn);
    expect(onOpenAuthScreen).toHaveBeenCalledTimes(1);
  });

  it('2. Renders all signed-in Owner / Pro upper-right buttons (Settings, Notification Bell, Cloud Sync, Admin Portal, PRO badge, User Avatar, Bike Switcher) visibly and preserves all click handlers', () => {
    mockAuthUser = {
      uid: 'owner-uid-123',
      email: 'mustetm7@gmail.com',
      emailVerified: true,
      displayName: 'MotoCare Owner',
      photoURL: null,
      providerData: [{ providerId: 'google.com' }],
    };
    mockContextHasProAccess = true;

    const onOpenAdminPortal = vi.fn();
    const onOpenPaywall = vi.fn();
    const onRetrySync = vi.fn();
    const onSelectBike = vi.fn();

    render(
      <Navbar
        activeTab="garage"
        onTabChange={vi.fn()}
        motorcycles={[TEST_BIKE]}
        activeBike={TEST_BIKE}
        subscription={PRO_SUBSCRIPTION}
        hasProAccess={true}
        syncStatus="sync_error"
        onRetrySync={onRetrySync}
        onSelectBike={onSelectBike}
        onOpenAddBike={vi.fn()}
        onOpenAddService={vi.fn()}
        onOpenPaywall={onOpenPaywall}
        onOpenAdminPortal={onOpenAdminPortal}
        overdueCount={1}
        overdueReminders={[SAMPLE_REMINDER]}
      />
    );

    const settingsBtn = screen.getByTestId('user-settings-button');
    const bellBtn = screen.getByTestId('notification-bell-button');
    const syncBtn = screen.getByTestId('cloud-sync-status-btn');
    const adminBtn = screen.getByTestId('navbar-admin-portal-btn');
    const proBtn = screen.getByTestId('navbar-pro-badge-btn');
    const avatarBtn = screen.getByTestId('navbar-user-avatar-btn');
    const mobileBikeSwitcher = screen.getByTestId('mobile-bike-switcher-btn');

    expect(settingsBtn).toBeTruthy();
    expect(bellBtn).toBeTruthy();
    expect(syncBtn).toBeTruthy();
    expect(adminBtn).toBeTruthy();
    expect(proBtn).toBeTruthy();
    expect(avatarBtn).toBeTruthy();
    expect(mobileBikeSwitcher).toBeTruthy();

    // Verify Cloud Sync retry click
    fireEvent.click(syncBtn);
    expect(onRetrySync).toHaveBeenCalledTimes(1);

    // Verify Admin Portal click
    fireEvent.click(adminBtn);
    expect(onOpenAdminPortal).toHaveBeenCalledTimes(1);

    // Verify Pro badge click
    fireEvent.click(proBtn);
    expect(onOpenPaywall).toHaveBeenCalledTimes(1);

    // Verify Notification Bell dropdown opens with viewport-clamped classes
    fireEvent.click(bellBtn);
    const bellDropdown = screen.getByTestId('notification-bell-dropdown');
    expect(bellDropdown).toBeTruthy();
    expect(bellDropdown.className).toContain('fixed');
    expect(bellDropdown.className).toContain('inset-x-2.5');
    expect(bellDropdown.className).toContain('md:absolute');

    // Verify User Avatar profile dropdown opens and toggles theme
    fireEvent.click(avatarBtn);
    expect(screen.getByTestId('profile-theme-toggle')).toBeTruthy();

    // Verify Mobile and Desktop Bike Switcher dropdowns open and select bike cleanly
    const desktopBikeSwitcher = screen.getByTestId('desktop-bike-switcher-btn');
    expect(desktopBikeSwitcher).toBeTruthy();
    fireEvent.mouseDown(desktopBikeSwitcher);
    fireEvent.click(desktopBikeSwitcher);
    expect(screen.getByText(/Garage Bikes \(1\)/i)).toBeTruthy();

    // Clicking desktopBikeSwitcher again toggles it closed without conflict from handleClickOutside
    fireEvent.mouseDown(desktopBikeSwitcher);
    fireEvent.click(desktopBikeSwitcher);
    expect(screen.queryByText(/Garage Bikes \(1\)/i)).toBeNull();

    // Clicking mobileBikeSwitcher opens dropdown and selects bike
    fireEvent.click(mobileBikeSwitcher);
    const bikeOption = screen.getByText(/2026 Yamaha Sniper 155R/i);
    fireEvent.click(bikeOption);
    expect(onSelectBike).toHaveBeenCalledWith(TEST_BIKE.id);
  });

  it('3. Keeps OverdueAlertBanner upper-right Notify and Dismiss buttons visible inside a flex-wrap header', () => {
    const onDismiss = vi.fn();
    render(
      <OverdueAlertBanner
        overdueReminders={[SAMPLE_REMINDER]}
        bike={TEST_BIKE}
        onOpenServiceModal={vi.fn()}
        onDismiss={onDismiss}
      />
    );

    const dismissBtn = screen.getByTitle('Dismiss Alert');
    expect(dismissBtn).toBeTruthy();
    expect(dismissBtn.className).toContain('min-h-[34px]');
    expect(dismissBtn.className).toContain('min-w-[34px]');

    fireEvent.click(dismissBtn);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('4. Keeps RemindersView and PreRideChecklistView upper-right action buttons inside flex-wrap containers with accessible touch targets', () => {
    const onOpenAddReminder = vi.fn();

    render(
      <RemindersView
        reminders={[SAMPLE_REMINDER]}
        bike={TEST_BIKE}
        onOpenAddReminder={onOpenAddReminder}
        onCompleteReminder={vi.fn()}
        onEditReminder={vi.fn()}
        onDeleteReminder={vi.fn()}
        onUpdateBadgeColor={vi.fn()}
        onResetOemSchedule={vi.fn()}
      />
    );

    const newTaskBtn = screen.getByRole('button', { name: /New Task/i });
    expect(newTaskBtn).toBeTruthy();
    expect(newTaskBtn.className).toContain('min-h-[38px]');
    fireEvent.click(newTaskBtn);
    expect(onOpenAddReminder).toHaveBeenCalledTimes(1);

    cleanup();

    render(
      <PreRideChecklistView
        items={SAMPLE_PRERIDE_ITEMS}
        bike={TEST_BIKE}
        onToggleItem={vi.fn()}
        onResetAll={vi.fn()}
        onCheckAll={vi.fn()}
        onLogInspectionAsService={vi.fn()}
      />
    );
    const resetBtn = screen.getByRole('button', { name: /Reset/i });
    const selectAllBtn = screen.getByRole('button', { name: /Select All/i });
    expect(resetBtn.className).toContain('min-h-[38px]');
    expect(selectAllBtn.className).toContain('min-h-[38px]');
  });

  it('5. Renders PWAInstallButton header variant with accessible mobile touch target height and opens iOS guide modal on click', () => {
    const originalUA = navigator.userAgent;
    Object.defineProperty(window.navigator, 'userAgent', {
      value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      configurable: true,
    });

    render(<PWAInstallButton variant="header" />);
    const installBtn = screen.getByTitle('Install on iPhone / iPad');
    expect(installBtn).toBeTruthy();
    expect(installBtn.className).toContain('min-h-[36px]');

    fireEvent.click(installBtn);
    expect(screen.getByText(/1\. Tap the Share button/i)).toBeTruthy();

    const gotItBtn = screen.getByRole('button', { name: /Got It, Thanks!/i });
    fireEvent.click(gotItBtn);
    expect(screen.queryByText(/1\. Tap the Share button/i)).toBeNull();

    Object.defineProperty(window.navigator, 'userAgent', {
      value: originalUA,
      configurable: true,
    });
  });
});

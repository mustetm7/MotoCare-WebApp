/**
 * Notification & Haptic Vibration Utility for MotoCare PH
 * Handles Web Notifications API, Service Worker push notifications, mobile vibration,
 * audio alerts, and approaching/overdue maintenance reminder alerts based on odometer readings.
 */

import { MaintenanceReminder, Motorcycle } from '../types';
import { sounds } from './audio';

export const APPROACHING_REMINDER_THRESHOLD_KM = 350;
const NOTIFICATIONS_STORAGE_KEY = 'motocare_app_notifications_v4';

export interface OverdueAlertData {
  reminder: MaintenanceReminder;
  bike: Motorcycle;
  overdueKm: number;
  timestamp: number;
}

export interface MaintenancePushNotificationItem {
  id: string;
  type: 'approaching' | 'overdue';
  bikeId: string;
  bikeName: string;
  reminderId: string;
  reminderTitle: string;
  category: string;
  currentOdoKm: number;
  nextDueOdoKm: number;
  remainingKm: number;
  title: string;
  body: string;
  timestamp: number;
}

// Check if browser notifications are supported
export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

// Get current permission status
export function getNotificationPermission(): NotificationPermission {
  if (!isNotificationSupported()) return 'denied';
  return Notification.permission;
}

// Request permission from the user
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) return 'denied';
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      vibratePhone([100, 50, 100]);
      sounds.playSuccess();
    }
    return permission;
  } catch {
    return Notification.permission;
  }
}

// Trigger haptic phone vibration
export function vibratePhone(pattern: number | number[] = [300, 150, 300, 150, 500]): boolean {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      return navigator.vibrate(pattern);
    } catch {
      return false;
    }
  }
  return false;
}

function dispatchPushNotification(title: string, options: NotificationOptions): void {
  if (!isNotificationSupported() || Notification.permission !== 'granted') return;

  try {
    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      navigator.serviceWorker &&
      typeof navigator.serviceWorker.getRegistration === 'function'
    ) {
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (reg && typeof reg.showNotification === 'function') {
            return reg.showNotification(title, options);
          }
          const notification = new Notification(title, options);
          notification.onclick = () => {
            window.focus();
            notification.close();
          };
          return undefined;
        })
        .catch(() => {
          try {
            const notification = new Notification(title, options);
            notification.onclick = () => {
              window.focus();
              notification.close();
            };
          } catch {
            // Ignore notification constructor fallback error
          }
        });
      return;
    }
  } catch {
    // Fallback to direct Notification API below
  }

  try {
    const notification = new Notification(title, options);
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  } catch {
    // Ignore background or notification errors
  }
}

export function loadPersistedPushNotifications(): MaintenancePushNotificationItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function appendPersistedPushNotification(item: MaintenancePushNotificationItem): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = loadPersistedPushNotifications();
    const filtered = existing.filter((x) => x.id !== item.id);
    const updated = [item, ...filtered].slice(0, 30);
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Trigger an Approaching ("Due Soon") Maintenance Alert when the active bike's
 * current odometer reading enters the approaching threshold (e.g. within 350 km of nextDueOdo):
 * 1. Gentle haptic vibration pulse
 * 2. Noticeable audio chime
 * 3. Browser / PWA Service Worker Push Notification
 */
export function triggerApproachingAlert(
  reminder: MaintenanceReminder,
  bike: Motorcycle,
  remainingKm: number
): MaintenancePushNotificationItem {
  vibratePhone([180, 100, 180]);
  sounds.playSuccess();

  const bikeName = bike.nickname ? `"${bike.nickname}"` : `${bike.brand} ${bike.model}`;
  const title = `🔔 MotoCare Reminder Approaching: ${reminder.title}`;
  const body = `${bikeName} is at ${bike.odometer.toLocaleString()} km — ${
    reminder.title
  } is due in ${Math.max(1, remainingKm).toLocaleString()} km (at ${reminder.nextDueOdo.toLocaleString()} km).`;

  dispatchPushNotification(title, {
    body,
    icon: '/logo.png',
    badge: '/logo.png',
    tag: `motocare-approaching-${bike.id}-${reminder.id}-${reminder.nextDueOdo}`,
  });

  const item: MaintenancePushNotificationItem = {
    id: `push_approaching_${bike.id}_${reminder.id}_${reminder.nextDueOdo}`,
    type: 'approaching',
    bikeId: bike.id,
    bikeName,
    reminderId: reminder.id,
    reminderTitle: reminder.title,
    category: reminder.category || 'Maintenance',
    currentOdoKm: bike.odometer,
    nextDueOdoKm: reminder.nextDueOdo,
    remainingKm,
    title,
    body,
    timestamp: Date.now(),
  };
  appendPersistedPushNotification(item);
  return item;
}

/**
 * Trigger an Overdue Alert:
 * 1. Haptic phone vibration
 * 2. Urgent audible buzzer/warning chime
 * 3. Browser-based Push / OS Notification (if permitted)
 */
export function triggerOverdueAlert(
  reminder: MaintenanceReminder,
  bike: Motorcycle,
  overdueKm: number
): MaintenancePushNotificationItem {
  // 1. Vibrate phone with urgent warning pulse (Buzz - Pause - Buzz - Pause - Long Buzz)
  vibratePhone([300, 150, 300, 150, 500]);

  // 2. Play urgent automotive chime
  sounds.playUrgentAlert();

  const bikeName = bike.nickname ? `"${bike.nickname}"` : `${bike.brand} ${bike.model}`;
  const title = `⚠️ MotoCare Alert: ${reminder.title} is OVERDUE!`;
  const body = `${bikeName} odometer reached ${bike.odometer.toLocaleString()} km. This maintenance task is overdue by ${Math.abs(
    overdueKm
  ).toLocaleString()} km! Inspect immediately.`;

  // 3. Fire real browser/OS/SW push notification
  dispatchPushNotification(title, {
    body,
    icon: '/logo.png',
    badge: '/logo.png',
    tag: `motocare-overdue-${reminder.id}`,
    requireInteraction: true,
  });

  const item: MaintenancePushNotificationItem = {
    id: `push_overdue_${bike.id}_${reminder.id}_${reminder.nextDueOdo}`,
    type: 'overdue',
    bikeId: bike.id,
    bikeName,
    reminderId: reminder.id,
    reminderTitle: reminder.title,
    category: reminder.category || 'Maintenance',
    currentOdoKm: bike.odometer,
    nextDueOdoKm: reminder.nextDueOdo,
    remainingKm: overdueKm,
    title,
    body,
    timestamp: Date.now(),
  };
  appendPersistedPushNotification(item);
  return item;
}

/**
 * Test alert to let users preview the vibration and push notification
 */
export async function testOverdueAlert(): Promise<boolean> {
  // Request permission if default
  if (isNotificationSupported() && Notification.permission === 'default') {
    await requestNotificationPermission();
  }

  // Strong vibration pattern
  vibratePhone([350, 150, 350, 150, 600]);
  sounds.playUrgentAlert();

  dispatchPushNotification('🔔 MotoCare Alert Test: Phone Vibration & Push Working!', {
    body: 'Approaching and overdue maintenance alerts will vibrate your phone and pop up as your motorcycle odometer approaches due mileage.',
    icon: '/logo.png',
    badge: '/logo.png',
    tag: 'motocare-test-alert',
  });

  return true;
}

const notifiedMilestoneKeys = new Set<string>();

export function resetNotificationDeduplicationForTest(): void {
  notifiedMilestoneKeys.clear();
}

/**
 * Checks a bike's reminders for both APPROACHING ("due soon", within thresholdKm)
 * and OVERDUE (<= 0 km remaining) items based on the active bike's current odometer reading,
 * triggering a push notification once per milestone.
 */
export function checkAndTriggerOverdueNotifications(
  bike: Motorcycle,
  reminders: MaintenanceReminder[],
  approachingThresholdKm: number = APPROACHING_REMINDER_THRESHOLD_KM
): MaintenancePushNotificationItem[] {
  if (!bike || !Array.isArray(reminders)) return [];
  const triggered: MaintenancePushNotificationItem[] = [];

  for (const rem of reminders) {
    if (rem.bikeId && rem.bikeId !== bike.id) continue;
    const remainingKm = rem.nextDueOdo - bike.odometer;

    if (remainingKm <= 0) {
      const overdueKey = `${bike.id}:${rem.id}:overdue:${rem.nextDueOdo}`;
      if (!notifiedMilestoneKeys.has(overdueKey)) {
        notifiedMilestoneKeys.add(overdueKey);
        triggered.push(triggerOverdueAlert(rem, bike, remainingKm));
      }
    } else if (remainingKm > 0 && remainingKm <= approachingThresholdKm) {
      const approachingKey = `${bike.id}:${rem.id}:approaching:${rem.nextDueOdo}`;
      if (!notifiedMilestoneKeys.has(approachingKey)) {
        notifiedMilestoneKeys.add(approachingKey);
        triggered.push(triggerApproachingAlert(rem, bike, remainingKm));
      }
    }
  }

  return triggered;
}

export const checkAndTriggerMaintenanceNotifications = checkAndTriggerOverdueNotifications;



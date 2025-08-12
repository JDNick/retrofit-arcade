import * as Haptics from 'expo-haptics';
export function hTap(){ Haptics.selectionAsync(); }
export function hSuccess(){ Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }
export function hWarning(){ Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); }
export function hError(){ Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); }

import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

// Asks the phone's own lock (Face ID / passcode) to confirm an action.
// In Expo Go on iPhone, iOS uses the device passcode instead of Face ID.
// Where the phone has no lock set up (or on web), the demo lets the action through.
export async function confirmWithDevice(promptMessage) {
  if (Platform.OS === 'web') return true;
  try {
    const hw = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    const level = await LocalAuthentication.getEnrolledLevelAsync?.();
    if (!hw && !enrolled && !level) return true;
    const r = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'إلغاء',
      fallbackLabel: 'استخدم رمز الجوال',
      disableDeviceFallback: false,
    });
    return !!r.success;
  } catch {
    return true;
  }
}

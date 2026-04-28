/**
 * Simple toast utility.
 *
 * - Web: creates a temporary div at bottom-center, fades in/out
 * - Native: falls back to Alert.alert
 *
 * Usage:
 *   import { showToast } from '../lib/toast';
 *   showToast('Saved successfully');
 */
import { Platform, Alert } from 'react-native';

const TOAST_DURATION = 2500;
const FADE_DURATION = 200;

export function showToast(message: string): void {
  if (Platform.OS !== 'web') {
    Alert.alert('', message);
    return;
  }

  if (typeof document === 'undefined') return;

  const el = document.createElement('div');
  el.textContent = message;

  Object.assign(el.style, {
    position: 'fixed',
    bottom: '32px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#fafafa',
    color: '#09090b',
    padding: '10px 20px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '500',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    zIndex: '10000',
    opacity: '0',
    transition: `opacity ${FADE_DURATION}ms ease`,
    pointerEvents: 'none',
    maxWidth: '90vw',
    textAlign: 'center',
    boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
  });

  document.body.appendChild(el);

  // Trigger reflow then fade in
  requestAnimationFrame(() => {
    el.style.opacity = '1';
  });

  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => {
      el.remove();
    }, FADE_DURATION);
  }, TOAST_DURATION);
}

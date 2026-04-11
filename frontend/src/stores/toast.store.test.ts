import { describe, it, expect, beforeEach } from 'vitest';
import { useToastStore } from './toast.store';

describe('toast.store', () => {
  beforeEach(() => {
    useToastStore.setState({
      message: '',
      type: 'info',
      isVisible: false,
    });
  });

  describe('showToast', () => {
    it('sets message and type', () => {
      useToastStore.getState().showToast('Hello', 'warning');

      expect(useToastStore.getState().message).toBe('Hello');
      expect(useToastStore.getState().type).toBe('warning');
      expect(useToastStore.getState().isVisible).toBe(true);
    });

    it('defaults type to info', () => {
      useToastStore.getState().showToast('Info message');

      expect(useToastStore.getState().type).toBe('info');
      expect(useToastStore.getState().isVisible).toBe(true);
    });
  });

  describe('hideToast', () => {
    it('sets isVisible to false', () => {
      useToastStore.getState().showToast('Visible');
      expect(useToastStore.getState().isVisible).toBe(true);

      useToastStore.getState().hideToast();
      expect(useToastStore.getState().isVisible).toBe(false);
    });
  });

  describe('showSuccess', () => {
    it('sets type to success and shows toast', () => {
      useToastStore.getState().showSuccess('Done!');

      expect(useToastStore.getState().message).toBe('Done!');
      expect(useToastStore.getState().type).toBe('success');
      expect(useToastStore.getState().isVisible).toBe(true);
    });
  });

  describe('showError', () => {
    it('sets type to error and shows toast', () => {
      useToastStore.getState().showError('Oops');

      expect(useToastStore.getState().message).toBe('Oops');
      expect(useToastStore.getState().type).toBe('error');
      expect(useToastStore.getState().isVisible).toBe(true);
    });
  });

  describe('sequential operations', () => {
    it('overrides previous toast with new one', () => {
      useToastStore.getState().showSuccess('First');
      useToastStore.getState().showError('Second');

      expect(useToastStore.getState().message).toBe('Second');
      expect(useToastStore.getState().type).toBe('error');
    });

    it('can show after hide', () => {
      useToastStore.getState().showSuccess('Temp');
      useToastStore.getState().hideToast();
      expect(useToastStore.getState().isVisible).toBe(false);

      useToastStore.getState().showError('New');
      expect(useToastStore.getState().isVisible).toBe(true);
      expect(useToastStore.getState().message).toBe('New');
    });
  });
});

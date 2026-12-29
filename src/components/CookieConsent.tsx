import React, { useEffect, useState } from 'react';
import { CookiePreferences, RoutePath } from '../types';
import { Button, Modal } from './ui';

interface CookieConsentProps {
  preferences: CookiePreferences;
  modalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onSavePreferences: (prefs: CookiePreferences) => void;
  onNavigate: (path: RoutePath) => void;
}

export function CookieConsent({
  preferences,
  modalOpen,
  onOpenModal,
  onCloseModal,
  onSavePreferences,
  onNavigate,
}: CookieConsentProps) {
  const [draftAnalytics, setDraftAnalytics] = useState(preferences.analytics);
  const [draftPreferences, setDraftPreferences] = useState(preferences.preferences);

  useEffect(() => {
    setDraftAnalytics(preferences.analytics);
    setDraftPreferences(preferences.preferences);
  }, [preferences, modalOpen]);

  const handleAcceptAll = () => {
    onSavePreferences({
      decided: true,
      necessary: true,
      analytics: true,
      preferences: true,
      updatedAt: new Date().toISOString(),
    });
    onCloseModal();
  };

  const handleRejectOptional = () => {
    onSavePreferences({
      decided: true,
      necessary: true,
      analytics: false,
      preferences: false,
      updatedAt: new Date().toISOString(),
    });
    onCloseModal();
  };

  const handleSaveCustom = () => {
    onSavePreferences({
      decided: true,
      necessary: true,
      analytics: draftAnalytics,
      preferences: draftPreferences,
      updatedAt: new Date().toISOString(),
    });
    onCloseModal();
  };

  return (
    <>
      {/* Non-blocking compact cookie notice for first-time visitors */}
      {!preferences.decided && (
        <div
          role="region"
          aria-label="Cookie consent notice"
          className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#C6C2B6] shadow-[0_-4px_20px_rgba(20,54,40,0.08)]"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#39423D] leading-snug max-w-2xl">
              PickleReserve uses necessary cookies to keep booking and security features working.
              Optional cookies remain off unless you consent.{' '}
              <button
                type="button"
                onClick={() => onNavigate('/legal/cookie-policy')}
                className="underline underline-offset-2 text-[#1F513D] hover:text-[#143628] cursor-pointer"
              >
                Cookie Policy
              </button>
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button variant="ghost" size="sm" onClick={onOpenModal}>
                Cookie Settings
              </Button>
              <Button variant="outline" size="sm" onClick={handleRejectOptional}>
                Reject Optional
              </Button>
              <Button variant="primary" size="sm" onClick={handleAcceptAll}>
                Accept All
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Cookie Settings Dialog */}
      <Modal
        open={modalOpen}
        onClose={onCloseModal}
        title="Cookie Settings"
        description="Control which cookies and browser storage categories are allowed."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={handleRejectOptional}>
              Reject Optional
            </Button>
            <Button variant="secondary" size="sm" onClick={handleAcceptAll}>
              Accept All
            </Button>
            <Button variant="primary" size="sm" onClick={handleSaveCustom}>
              Save Preferences
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="pb-4 border-b border-[#ECEAE4]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#1E2421]">Necessary Cookies</h3>
                <p className="text-xs text-[#555F59] mt-1 leading-relaxed">
                  Required for session security, form submission protection (CSRF),
                  administrator sign-in, and remembering your cookie choices. These cannot be disabled.
                </p>
              </div>
              <span className="text-xs font-medium text-[#174C35] whitespace-nowrap shrink-0 pt-0.5">
                Always enabled
              </span>
            </div>
          </div>

          <div className="pb-4 border-b border-[#ECEAE4]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <label htmlFor="modal-cookie-prefs" className="text-sm font-semibold text-[#1E2421] cursor-pointer">
                  Preference Cookies
                </label>
                <p className="text-xs text-[#555F59] mt-1 leading-relaxed">
                  Allows saving non-essential interface preferences such as your most recently
                  selected court view. Off by default until you consent.
                </p>
              </div>
              <input
                id="modal-cookie-prefs"
                type="checkbox"
                checked={draftPreferences}
                onChange={(e) => setDraftPreferences(e.target.checked)}
                className="w-5 h-5 mt-0.5 accent-[#1F513D] cursor-pointer shrink-0"
              />
            </div>
          </div>

          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <label htmlFor="modal-cookie-analytics" className="text-sm font-semibold text-[#1E2421] cursor-pointer">
                  Optional Analytics Cookies
                </label>
                <p className="text-xs text-[#555F59] mt-1 leading-relaxed">
                  Reserved for future first-party usage reporting if enabled by club management.
                  No third-party tracking provider is active in this design.
                </p>
              </div>
              <input
                id="modal-cookie-analytics"
                type="checkbox"
                checked={draftAnalytics}
                onChange={(e) => setDraftAnalytics(e.target.checked)}
                className="w-5 h-5 mt-0.5 accent-[#1F513D] cursor-pointer shrink-0"
              />
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}

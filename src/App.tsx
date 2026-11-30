import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { VoiceHero } from './components/VoiceHero';
import { VerificationCard } from './components/VerificationCard';
import { NoiseAlertModal } from './components/NoiseAlertModal';
import { AmbiguityClarifierModal } from './components/AmbiguityClarifierModal';
import { SuccessTicketModal } from './components/SuccessTicketModal';
import { CitizenDashboard } from './components/CitizenDashboard';
import { WisprFlowSettingsModal } from './components/WisprFlowSettingsModal';
import { PermissionModal } from './components/PermissionModal';
import { ProfileScreen } from './components/ProfileScreen';
import { FullscreenMapScreen } from './components/FullscreenMapScreen';
import { BottomNav, NavTab } from './components/BottomNav';
import { ThemeProvider } from './services/themeContext';
import { LocationData, ExtractionResult, Ticket, CivicCategory } from './types/index.ts';
import { GeolocationService } from './services/geolocationService';
import { WisprFlowEngine } from './services/wisprFlowEngine.ts';
import { TicketStore } from './services/ticketStore.ts';
import { SpeechService } from './services/speechService';
import { OfflineSyncService } from './services/offlineSyncService';
import { SUPPORTED_LANGUAGES, SupportedLang } from './services/languageService';

export const App: React.FC = () => {
  // ── Navigation
  const [activeTab, setActiveTab] = useState<NavTab>('report');
  const [currentLang, setCurrentLang] = useState<SupportedLang | 'auto'>('auto');
  const [autoDetectedName, setAutoDetectedName] = useState<string>('हिन्दी / Hinglish');

  // ── Permissions onboarding
  const [showPermissionModal, setShowPermissionModal] = useState<boolean>(false);

  // ── Network state
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);

  // ── Geolocation
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(true);

  // ── Voice / extraction workflow
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [currentExtraction, setCurrentExtraction] = useState<ExtractionResult | null>(null);

  // ── Modals
  const [isNoiseAlertOpen, setIsNoiseAlertOpen] = useState<boolean>(false);
  const [isAmbiguityModalOpen, setIsAmbiguityModalOpen] = useState<boolean>(false);
  const [pendingAmbiguousText, setPendingAmbiguousText] = useState<string>('');
  const [isWisprSettingsOpen, setIsWisprSettingsOpen] = useState<boolean>(false);

  // ── Tickets
  const [createdTicket, setCreatedTicket] = useState<Ticket | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);

  // ── On mount: check permissions, load tickets, wire offline sync
  useEffect(() => {
    const hasAskedPerms = localStorage.getItem('samadhanscan_perms_asked');
    if (!hasAskedPerms) {
      setShowPermissionModal(true);
    } else {
      fetchInitialLocation();
    }

    const stored = TicketStore.getAllTickets();
    setTickets(stored);
    setPendingSyncCount(stored.filter(t => t.isOfflinePending).length);

    const cleanupSync = OfflineSyncService.init((online) => {
      setIsOnline(online);
      if (online) {
        OfflineSyncService.syncPendingTickets().then((count) => {
          if (count > 0) {
            setTickets(TicketStore.getAllTickets());
            setPendingSyncCount(0);
          }
        });
      }
    });

    return () => { cleanupSync(); };
  }, []);

  const handleRequestPermissions = async () => {
    localStorage.setItem('samadhanscan_perms_asked', 'true');
    setShowPermissionModal(false);
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(t => t.stop());
      }
    } catch (e) {
      console.warn('Microphone permission skipped:', e);
    }
    await fetchInitialLocation();
  };

  const handleSkipPermissions = () => {
    localStorage.setItem('samadhanscan_perms_asked', 'true');
    setShowPermissionModal(false);
    fetchInitialLocation();
  };

  const fetchInitialLocation = async () => {
    setIsLocating(true);
    try {
      const loc = await GeolocationService.getCurrentLocation();
      setLocation(loc);
    } catch {
      setLocation(GeolocationService.DEFAULT_LOCATION);
    } finally {
      setIsLocating(false);
    }
  };

  const handleVoiceCaptured = async (
    rawText: string,
    forcedNoise = false,
    audioNoteUrl: string | null = null
  ) => {
    setIsProcessing(true);

    const extraction = await WisprFlowEngine.processVoiceWithWisprFlow(
      audioNoteUrl || rawText,
      location,
      forcedNoise
    );
    extraction.audioNoteUrl = audioNoteUrl;

    if (extraction.detectedLanguageInfo) {
      setAutoDetectedName(extraction.detectedLanguageInfo.nativeName || extraction.detectedLanguageInfo.name);
    }

    setTimeout(() => {
      setIsProcessing(false);

      if (extraction.noiseDetected) {
        setIsNoiseAlertOpen(true);
        return;
      }
      if (extraction.isAmbiguous) {
        setPendingAmbiguousText(rawText);
        setIsAmbiguityModalOpen(true);
        return;
      }

      setCurrentExtraction(extraction);
    }, 400);
  };

  const handleClarifyCategory = (category: CivicCategory) => {
    setIsAmbiguityModalOpen(false);
    const promptWithCategory = `${pendingAmbiguousText} (${category} issue)`;
    const updated = WisprFlowEngine.processVoiceTranscript(promptWithCategory, location);
    updated.category = category;
    updated.isAmbiguous = false;
    updated.suggestedTtsConfirmation = WisprFlowEngine.generateDynamicTtsPrompt(category, updated.detectedDialect);
    setCurrentExtraction(updated);
  };

  const handleConfirmTicket = (photoUrl?: string | null) => {
    if (!currentExtraction) return;
    const loc = location || GeolocationService.DEFAULT_LOCATION;
    const newTicket = TicketStore.createTicket(currentExtraction, loc, photoUrl, !isOnline);
    const updatedTickets = TicketStore.getAllTickets();
    setTickets(updatedTickets);
    setPendingSyncCount(updatedTickets.filter(t => t.isOfflinePending).length);
    setCurrentExtraction(null);
    setCreatedTicket(newTicket);
  };

  const handleUpdateLocation = async (newLat: number, newLng: number) => {
    const reverse = await GeolocationService.reverseGeocode(newLat, newLng);
    setLocation({
      latitude: newLat,
      longitude: newLng,
      neighborhood: reverse.neighborhood,
      city: reverse.city,
      state: reverse.state,
      formattedAddress: reverse.formattedAddress,
      source: 'manual'
    });
  };

  // ── Derived state
  const effectiveLang: SupportedLang = currentLang === 'auto'
    ? (currentExtraction?.detectedLanguageInfo?.code as SupportedLang) || 'hi'
    : currentLang;

  // When an extraction is in-flight, snap the view to 'report' so the
  // VerificationCard appears on the same tab it was triggered from.
  const showVerificationCard = activeTab === 'report' && !!currentExtraction;

  return (
    <div className="min-h-screen bg-[#F2F2F7] text-[#000000] flex flex-col font-sans selection:bg-[#BAE0FF]">

      {/* ── Permission Onboarding ───────────────────────── */}
      <PermissionModal
        isOpen={showPermissionModal}
        onRequestPermissions={handleRequestPermissions}
        onSkip={handleSkipPermissions}
      />

      {/* ── Slim Top Header ────────────────────────────── */}
      <Header
        location={location}
        isLocating={isLocating}
        onRefreshLocation={fetchInitialLocation}
        isOnline={isOnline}
        pendingSyncCount={pendingSyncCount}
        currentLang={currentLang}
        autoDetectedName={autoDetectedName}
        onSelectLang={setCurrentLang}
        onOpenWisprSettings={() => setIsWisprSettingsOpen(true)}
      />

      {/* ── Main Content Area ───────────────────────────── */}
      <main className="flex-1 overflow-y-auto">

        {/* REPORT tab ── voice input or verification */}
        {activeTab === 'report' && (
          showVerificationCard ? (
            <div className="w-full max-w-md mx-auto p-4 pb-24">
              <VerificationCard
                extraction={currentExtraction!}
                location={location || GeolocationService.DEFAULT_LOCATION}
                onConfirm={handleConfirmTicket}
                onDiscard={() => setCurrentExtraction(null)}
                onUpdateLocation={handleUpdateLocation}
                currentLang={effectiveLang}
              />
            </div>
          ) : (
            <VoiceHero
              location={location}
              onVoiceCaptured={handleVoiceCaptured}
              isProcessing={isProcessing}
              currentLang={effectiveLang}
            />
          )
        )}

        {/* CASES tab */}
        {activeTab === 'cases' && (
          <CitizenDashboard
            tickets={tickets}
            onUpdateTickets={setTickets}
            onNewGrievance={() => {
              setCurrentExtraction(null);
              setActiveTab('report');
            }}
          />
        )}

        {/* MAP tab — Interactive civic grievance radar map */}
        {activeTab === 'map' && (
          <div className="w-full max-w-md mx-auto pb-16">
            <FullscreenMapScreen
              tickets={tickets}
              userLocation={location}
              onOpenReport={() => setActiveTab('report')}
            />
          </div>
        )}

        {/* PROFILE tab */}
        {activeTab === 'profile' && (
          <ProfileScreen
            tickets={tickets}
            currentLang={currentLang}
            onSelectLang={setCurrentLang}
          />
        )}
      </main>

      {/* ── Bottom Navigation Bar ──────────────────────── */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => {
          // Switching away from report while verifying — keep extraction in memory
          setActiveTab(tab);
        }}
        pendingCount={pendingSyncCount}
      />

      {/* ── Modals ─────────────────────────────────────── */}
      <NoiseAlertModal
        isOpen={isNoiseAlertOpen}
        onRetry={() => { setIsNoiseAlertOpen(false); SpeechService.playChime('beep'); }}
        onDismiss={() => setIsNoiseAlertOpen(false)}
      />

      <AmbiguityClarifierModal
        isOpen={isAmbiguityModalOpen}
        rawText={pendingAmbiguousText}
        onSelectCategory={handleClarifyCategory}
        onCancel={() => setIsAmbiguityModalOpen(false)}
      />

      <WisprFlowSettingsModal
        isOpen={isWisprSettingsOpen}
        onClose={() => setIsWisprSettingsOpen(false)}
        onSaved={() => {}}
      />

      {createdTicket && (
        <SuccessTicketModal
          ticket={createdTicket}
          onClose={() => setCreatedTicket(null)}
          onViewDashboard={() => {
            setCreatedTicket(null);
            setActiveTab('cases');
          }}
        />
      )}
    </div>
  );
};

export default App;

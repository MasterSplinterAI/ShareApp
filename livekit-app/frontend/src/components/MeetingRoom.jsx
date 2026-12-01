import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { LiveKitRoom, RoomAudioRenderer, StartAudio, useRoomContext, usePreviewTracks, useParticipants } from '@livekit/components-react';
import { ConnectionState, RoomEvent, Track } from 'livekit-client';
import toast from 'react-hot-toast';
import { Loader2, Phone } from 'lucide-react';
import { authService, joinPublicService } from '../services/api';
import { v2Auth, v2Calls, v2Meetings, v2Orgs } from '../services/apiV2';
import { normalizeMeetingBranding } from '../lib/meetingBranding';
import ShareModal from './ShareModal';
import TranscriptionPanel from './TranscriptionPanel';
import ChatPanel from './ChatPanel';
import ParticipantsPanel from './ParticipantsPanel';
import RoomControls from './RoomControls';
import TranslationDebugPanel from './TranslationDebugPanel';
import CustomControlBar from './CustomControlBar';
import TtsAudioController from './TtsAudioController';
import AdminTtsProviderSwitch from './AdminTtsProviderSwitch';
import RoomRecordingBanner from './RoomRecordingBanner';
import RoomConnectionGuard from './RoomConnectionGuard';
import MeetingUsageBanner from './MeetingUsageBanner';
import LocalDisplayNameSync from './LocalDisplayNameSync';
import VideoGrid from './VideoGrid';
import PreJoinScreen from './PreJoinScreen';
import PublishPreviewTracks from './PublishPreviewTracks';
import { MeetingProvider, useMeeting } from '../context/MeetingContext';
import {
  normalizeMeetingLanguageCode,
  resolvePreferredMeetingLanguage,
  writeStoredMeetingLanguage,
} from '../lib/languages';
import {
  parseGuestLanguageFromSearch,
  resolvePreselectedLanguage,
} from '../lib/guestLanguage';
import { autopilotTranslator } from '../lib/autopilot-translator';
import { useRoomControlLabels } from '../hooks/useRoomControlLabels';
import { ROOM_PUBLISH_DEFAULTS, DEFAULT_VIDEO_CAPTURE_RESOLUTION } from '../lib/roomPublishDefaults';
import { getPublicAppOrigin } from '../lib/nativePlatform';
import { useMeetingWakeLock } from '../hooks/useMeetingWakeLock';

function DirectCallRingBanner({ initialDirectCall }) {
  const participants = useParticipants();
  const [callState, setCallState] = useState(initialDirectCall || null);

  const remoteHumans = participants.filter((p) => {
    if (p.isLocal) return false;
    const id = String(p.identity || '').toLowerCase();
    return !(
      id.startsWith('agent-') ||
      id.startsWith('agent_') ||
      id.includes('translation') ||
      id.includes('-agent')
    );
  });

  useEffect(() => {
    if (!callState?.id || callState.status !== 'ringing') return undefined;
    if (remoteHumans.length > 0) {
      setCallState(null);
      return undefined;
    }

    let cancelled = false;
    const poll = async () => {
      try {
        const res = await v2Calls.status(callState.id);
        if (cancelled || !res?.call) return;
        if (res.call.status === 'declined') {
          toast(`${callState.calleeName || 'Contact'} declined the call`);
          setCallState(null);
        } else if (res.call.status === 'missed' || res.call.status === 'canceled') {
          toast(`${callState.calleeName || 'Contact'} didn’t answer — they can still join from the link`);
          setCallState(null);
        } else if (res.call.status === 'accepted') {
          setCallState((prev) => (prev ? { ...prev, status: 'accepted' } : null));
        }
      } catch {
        /* ignore */
      }
    };

    const id = setInterval(poll, 2500);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [callState?.id, callState?.status, callState?.calleeName, remoteHumans.length]);

  if (!callState || remoteHumans.length > 0) return null;

  const handleCancelRing = async () => {
    const id = callState.id;
    setCallState(null);
    try {
      await v2Calls.respond(id, 'cancel');
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="absolute left-1/2 top-3 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-emerald-400/30 bg-slate-950/85 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-md">
      <Phone className="h-3.5 w-3.5 animate-pulse text-emerald-400" />
      <span>
        {callState.status === 'accepted'
          ? `${callState.calleeName || 'Contact'} is joining…`
          : `Ringing ${callState.calleeName || callState.calleeEmail}…`}
      </span>
      {callState.status === 'ringing' && (
        <button
          type="button"
          onClick={handleCancelRing}
          className="ml-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-white/80 transition-colors hover:bg-white/20 hover:text-white"
        >
          Stop ringing
        </button>
      )}
    </div>
  );
}

function HostSessionReporter({ meetingId, isHost }) {
  const room = useRoomContext();
  useEffect(() => {
    if (!room || !isHost || !meetingId) return undefined;
    const markHostPresent = () => {
      v2Meetings.hostSessionOpen(meetingId).catch(() => {});
    };
    if (room.state === ConnectionState.Connected) {
      markHostPresent();
    }
    room.on(RoomEvent.Connected, markHostPresent);
    return () => {
      room.off(RoomEvent.Connected, markHostPresent);
    };
  }, [room, meetingId, isHost]);
  return null;
}

function MeetingRoom() {
  const { roomName } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [token, setToken] = useState(null);
  const [livekitUrl, setLivekitUrl] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const [error, setError] = useState(null);
  const [participantInfo, setParticipantInfo] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  // Device + AV choices from the prejoin lobby; room connects only after this is set.
  const [prejoinChoices, setPrejoinChoices] = useState(null);
  const [meetingBranding, setMeetingBranding] = useState(null);
  const [meetingTitle, setMeetingTitle] = useState(null);
  const [transcriptPersistEnabled, setTranscriptPersistEnabled] = useState(false);
  const [transcriptStorageEnabled, setTranscriptStorageEnabled] = useState(null);
  const [reconnecting, setReconnecting] = useState(false);
  const [guestLeftCall, setGuestLeftCall] = useState(false);
  const intentionalLeaveRef = useRef(false);
  const reconnectingRef = useRef(false);
  const [previewMedia, setPreviewMedia] = useState({
    audioEnabled: true,
    videoEnabled: true,
    audioDeviceId: '',
    videoDeviceId: '',
  });
  // Freeze preview track options at join so usePreviewTracks keeps the same instances
  // (with any attached background processor) through the prejoin → room transition.
  const [frozenPreviewTrackOptions, setFrozenPreviewTrackOptions] = useState(null);
  const [previewMediaError, setPreviewMediaError] = useState(null);

  const previewTrackOptions = useMemo(() => {
    if (!isInitialized) return { audio: false, video: false };
    if (frozenPreviewTrackOptions) return frozenPreviewTrackOptions;
    return {
      audio: previewMedia.audioEnabled
        ? { deviceId: previewMedia.audioDeviceId || undefined }
        : false,
      video: previewMedia.videoEnabled
        ? {
            deviceId: previewMedia.videoDeviceId || undefined,
            resolution: DEFAULT_VIDEO_CAPTURE_RESOLUTION,
          }
        : false,
    };
  }, [isInitialized, frozenPreviewTrackOptions, previewMedia]);

  const onPreviewMediaError = useCallback((err) => {
    setPreviewMediaError(err);
    console.warn('PreJoin media error:', err);
  }, []);

  const previewTracks = usePreviewTracks(previewTrackOptions, onPreviewMediaError);
  useEffect(() => {
    const audioReady = !previewMedia.audioEnabled || previewTracks?.some((track) => track.kind === Track.Kind.Audio);
    const videoReady = !previewMedia.videoEnabled || previewTracks?.some((track) => track.kind === Track.Kind.Video);
    if (audioReady && videoReady) setPreviewMediaError(null);
  }, [previewTracks, previewMedia.audioEnabled, previewMedia.videoEnabled]);

  const handlePreviewMediaChange = useCallback((partial) => {
    setPreviewMedia((prev) => ({ ...prev, ...partial }));
  }, []);

  // Initialize participant info on mount
  useEffect(() => {
    const stateInfo = location.state || {};
    let sessionInfo = {};

    try {
      const sessionData = sessionStorage.getItem('participantInfo');
      if (sessionData) {
        sessionInfo = JSON.parse(sessionData);
      }
    } catch (e) {
      console.error('Error parsing sessionStorage:', e);
    }

    // Check if sessionStorage roomName matches current roomName
    if (sessionInfo.roomName && sessionInfo.roomName !== roomName) {
      sessionStorage.removeItem('participantInfo');
      sessionInfo = {};
    }

    const participantName = stateInfo.participantName || sessionInfo.participantName;
    const isHost = stateInfo.isHost !== undefined ? stateInfo.isHost : (sessionInfo.isHost ?? false);
    const hostCode = stateInfo.hostCode || sessionInfo.hostCode;
    const shareableLink = stateInfo.shareableLink || sessionInfo.shareableLink;
    const meetingId = stateInfo.meetingId || sessionInfo.meetingId;
    const inviteToken = stateInfo.inviteToken || sessionInfo.inviteToken;
    const brandingFromSession = stateInfo.branding || sessionInfo.branding || null;
    const titleFromSession = stateInfo.meetingTitle || sessionInfo.meetingTitle || null;
    const preselectedLanguage =
      parseGuestLanguageFromSearch(location.search) ||
      resolvePreselectedLanguage(stateInfo.preselectedLanguage || sessionInfo.preselectedLanguage) ||
      null;

    if (preselectedLanguage) {
      writeStoredMeetingLanguage(preselectedLanguage);
    }

    const selectedLanguage = resolvePreferredMeetingLanguage(
      preselectedLanguage ||
        stateInfo.selectedLanguage ||
        sessionInfo.selectedLanguage
    );
    const spokenLanguage = normalizeMeetingLanguageCode(
      preselectedLanguage ||
        stateInfo.spokenLanguage ||
        sessionInfo.spokenLanguage ||
        selectedLanguage
    );

    // Bounce to /join only when there's no join context at all (cold hit on /room URL).
    // The prejoin screen collects the display name, so an empty name with valid
    // context (validated invite, host dashboard) is fine.
    const hasJoinContext =
      Boolean(participantName) ||
      stateInfo.roomName === roomName ||
      sessionInfo.roomName === roomName ||
      Boolean(stateInfo.meetingId || sessionInfo.meetingId);
    if (!hasJoinContext) {
      navigate(`/join/${roomName}${location.search || ''}`, { replace: true });
      return;
    }

    setParticipantInfo({
      participantName: participantName || '',
      numParticipants: stateInfo.numParticipants ?? sessionInfo.numParticipants ?? null,
      isHost,
      hostCode,
      shareableLink,
      meetingId,
      inviteToken,
      selectedLanguage,
      spokenLanguage,
      preselectedLanguage,
    });
    setMeetingBranding(normalizeMeetingBranding(brandingFromSession));
    setMeetingTitle(titleFromSession);

    // If the user is signed in to Lalia, pre-populate their display name automatically
    // so they don't have to type it when answering a call or joining a meeting link.
    if (!participantName && typeof localStorage !== 'undefined' && localStorage.getItem('v2_token')) {
      v2Auth
        .me({ skipSessionRedirect: !isHost })
        .then((res) => {
          const u = res?.user;
          const resolvedName = (u?.display_name || u?.displayName || u?.email?.split('@')[0] || '').trim();
          if (resolvedName) {
            setParticipantInfo((prev) => (prev && !prev.participantName ? { ...prev, participantName: resolvedName } : prev));
          }
        })
        .catch(() => {});
    }

    setIsInitialized(true);
  }, [roomName, navigate]);

  // Hosts joining from the dashboard may not have guest-session branding — load org branding.
  useEffect(() => {
    if (meetingBranding || !isInitialized) return;
    if (typeof localStorage === 'undefined' || !localStorage.getItem('v2_token')) return;
    v2Orgs
      .me({ skipSessionRedirect: !participantInfo?.isHost })
      .then((res) => {
        const orgRow = res?.org;
        const configured =
          orgRow?.brand_logo_file || orgRow?.brand_welcome_message || orgRow?.brand_accent_color;
        if (!configured) return;
        setMeetingBranding(
          normalizeMeetingBranding({
            ...res.branding,
            hostName: orgRow?.name || null,
          })
        );
      })
      .catch(() => {});
  }, [isInitialized, meetingBranding, participantInfo?.isHost]);

  // Disclose the current storage policy before any room connection or publishing.
  useEffect(() => {
    if (!participantInfo?.meetingId || prejoinChoices) return;
    let active = true;
    let latestRequest = 0;
    const refreshPolicy = () => {
      const requestId = ++latestRequest;
      setTranscriptStorageEnabled(null);
      const request = participantInfo.isHost
        ? v2Meetings.get(participantInfo.meetingId)
        : joinPublicService.joinInfo(roomName, participantInfo.inviteToken || '');
      request.then((data) => {
        if (active && requestId === latestRequest && typeof data.policy?.store_transcripts === 'boolean') {
          setTranscriptStorageEnabled(data.policy.store_transcripts);
        }
      }).catch(() => { /* Keep the default-storage disclosure if policy is unavailable. */ });
    };
    refreshPolicy();
    // Hosts can change this setting in the linked tab before returning to join.
    window.addEventListener('focus', refreshPolicy);
    return () => { active = false; window.removeEventListener('focus', refreshPolicy); };
  }, [participantInfo?.meetingId, participantInfo?.isHost, participantInfo?.inviteToken, roomName, prejoinChoices]);

  // Connect to room only after the prejoin lobby confirms name/language/devices.
  useEffect(() => {
    if (!isInitialized || !participantInfo || !prejoinChoices) return;
    connectToRoom();
  }, [isInitialized, participantInfo, prejoinChoices]);

  const handlePrejoinJoin = useCallback(
    ({ name, language, audioEnabled, videoEnabled, audioDeviceId, videoDeviceId, videoEffectId }) => {
      setFrozenPreviewTrackOptions({
        audio: audioEnabled ? { deviceId: audioDeviceId || undefined } : false,
        video: videoEnabled
          ? {
              deviceId: videoDeviceId || undefined,
              resolution: DEFAULT_VIDEO_CAPTURE_RESOLUTION,
            }
          : false,
      });
      setParticipantInfo((prev) => {
        const normalizedLang = normalizeMeetingLanguageCode(language);
        writeStoredMeetingLanguage(normalizedLang);
        const next = {
          ...prev,
          participantName: name,
          selectedLanguage: normalizedLang,
          spokenLanguage: normalizedLang,
        };
        try {
          sessionStorage.setItem('participantInfo', JSON.stringify({ ...next, roomName }));
        } catch {
          /* storage unavailable — state alone is enough for this session */
        }
        return next;
      });
      setPrejoinChoices({ audioEnabled, videoEnabled, audioDeviceId, videoDeviceId, videoEffectId });
    },
    [roomName]
  );

  const fetchRoomToken = useCallback(async () => {
    if (!participantInfo) throw new Error('No participant info');
    const v2Tok = typeof localStorage !== 'undefined' ? localStorage.getItem('v2_token') : null;
    let tokenData;
    if (participantInfo.meetingId) {
      if (participantInfo.isHost) {
        if (!v2Tok) {
          throw new Error('Sign in required for host');
        }
        tokenData = await v2Meetings.token(participantInfo.meetingId, {
          participantName: participantInfo.participantName,
          isHost: true,
        });
      } else {
        tokenData = await joinPublicService.guestToken({
          roomName,
          participantName: participantInfo.participantName,
          inviteToken: participantInfo.inviteToken || '',
        });
      }
    } else {
      tokenData = await authService.getToken(
        roomName,
        participantInfo.participantName,
        participantInfo.isHost
      );
    }
    if (!tokenData?.token || typeof tokenData.token !== 'string') {
      throw new Error('Invalid token received from server');
    }
    return tokenData;
  }, [participantInfo, roomName]);

  const connectToRoom = async () => {
    if (!participantInfo) return;

    try {
      const tokenData = await fetchRoomToken();
      const hasV2Token = typeof localStorage !== 'undefined' && Boolean(localStorage.getItem('v2_token'));
      const persist =
        Boolean(participantInfo.meetingId) &&
        (Boolean(participantInfo.isHost) || hasV2Token) &&
        Boolean(tokenData.policy?.store_transcripts);
      setTranscriptPersistEnabled(persist);

      setToken(tokenData.token);
      if (tokenData.url) {
        setLivekitUrl(tokenData.url);
      }
      if (tokenData.qualityEventToken) {
        try {
          const raw = sessionStorage.getItem('participantInfo');
          const prev = raw ? JSON.parse(raw) : {};
          sessionStorage.setItem(
            'participantInfo',
            JSON.stringify({ ...prev, roomName, qualityEventToken: tokenData.qualityEventToken })
          );
        } catch {
          /* ignore */
        }
      }
    } catch (error) {
      console.error('Failed to get token:', error);
      setError(error.response?.data?.error || error.message || 'Failed to connect to room');
      toast.error('Failed to connect to room');
    } finally {
      setIsConnecting(false);
    }
  };

  const navigateAfterLeave = useCallback(() => {
    const hasV2 = typeof localStorage !== 'undefined' && localStorage.getItem('v2_token');
    const mid = participantInfo?.meetingId;
    if (hasV2 && mid) {
      navigate(`/v2/app/meetings/${mid}?tab=insights`);
      return;
    }
    if (hasV2) {
      navigate('/v2/app');
      return;
    }
    if (prejoinChoices) {
      setGuestLeftCall(true);
      return;
    }
    navigate('/');
  }, [navigate, participantInfo?.meetingId, prejoinChoices]);

  const handleGiveUpConnection = useCallback(() => {
    setReconnecting(false);
    navigateAfterLeave();
  }, [navigateAfterLeave]);

  const handleReconnected = useCallback(async () => {
    setReconnecting(false);
    if (participantInfo?.meetingId && participantInfo?.isHost) {
      try {
        await v2Meetings.hostSessionOpen(participantInfo.meetingId);
      } catch {
        /* non-fatal */
      }
    }
  }, [participantInfo?.meetingId, participantInfo?.isHost]);

  // Handle orientation changes
  useEffect(() => {
    let resizeTimer;
    const handleOrientationChange = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 100);
    };

    window.addEventListener('orientationchange', handleOrientationChange);
    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  if (guestLeftCall) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 text-center shadow-lg">
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
            Call ended · Lalia
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Thanks for joining{meetingTitle ? ` “${meetingTitle}”` : ''}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Want your own live translated video room across 61 languages—or an AI Notetaker for Zoom, Google Meet, and Teams? Start free with 60 minutes every month, no credit card needed.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/v2/signup')}
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Create free workspace
            </button>
            <button
              type="button"
              onClick={() => navigate('/demo')}
              className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/50"
            >
              Try live voice demo
            </button>
          </div>
          <div className="mt-5 flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <button
              type="button"
              onClick={() => {
                setGuestLeftCall(false);
                setPrejoinChoices(null);
                setToken(null);
              }}
              className="hover:text-foreground hover:underline"
            >
              Rejoin room
            </button>
            <span>·</span>
            <a href="/" className="hover:text-foreground hover:underline">
              Lalia home
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="text-center">
          <p className="mb-4 text-destructive">{error}</p>
          <button
            type="button"
            onClick={navigateAfterLeave}
            className="rounded-lg bg-primary px-4 py-2 text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {typeof localStorage !== 'undefined' && localStorage.getItem('v2_token')
              ? 'Back to workspace'
              : 'Back to home'}
          </button>
        </div>
      </div>
    );
  }

  if (!isInitialized || !participantInfo) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading participant info…</p>
        </div>
      </div>
    );
  }

  if (!prejoinChoices) {
    return (
      <PreJoinScreen
        roomName={roomName}
        defaultName={participantInfo.participantName}
        defaultLanguage={participantInfo.selectedLanguage}
        preselectedLanguage={participantInfo.preselectedLanguage}
        participantCount={participantInfo.numParticipants}
        meetingTitle={meetingTitle}
        branding={meetingBranding}
        previewTracks={previewTracks}
        mediaError={previewMediaError}
        transcriptStorageEnabled={transcriptStorageEnabled}
        transcriptSettingsUrl={participantInfo.isHost && participantInfo.meetingId ? `/v2/app/meetings/${participantInfo.meetingId}` : null}
        media={previewMedia}
        onMediaChange={handlePreviewMediaChange}
        onJoin={handlePrejoinJoin}
      />
    );
  }

  if (isConnecting || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">Connecting to room…</p>
        </div>
      </div>
    );
  }

  return (
    <MeetingProvider
      initialState={{
        roomName,
        meetingId: participantInfo.meetingId || '',
        transcriptPersistEnabled,
        isHost: participantInfo.isHost,
        participantName: participantInfo.participantName,
        selectedLanguage: participantInfo.selectedLanguage,
        spokenLanguage: participantInfo.spokenLanguage,
        translationEnabled: true,
        voiceTranslationEnabled: false,
        meetingMode: 'translation',
      }}
    >
      <MeetingRoomInner
        token={token}
        livekitUrl={livekitUrl}
        prejoinChoices={prejoinChoices}
        previewTracks={previewTracks}
        participantInfo={participantInfo}
        roomName={roomName}
        meetingId={participantInfo.meetingId}
        directCall={location.state?.directCall || null}
        intentionalLeaveRef={intentionalLeaveRef}
        reconnectingRef={reconnectingRef}
        reconnecting={reconnecting}
        setReconnecting={setReconnecting}
        fetchRoomToken={fetchRoomToken}
        onGiveUpConnection={handleGiveUpConnection}
        onReconnected={handleReconnected}
        onNavigateAfterLeave={navigateAfterLeave}
      />
    </MeetingProvider>
  );
}

function MeetingRoomInner({
  token,
  livekitUrl,
  prejoinChoices,
  previewTracks,
  participantInfo,
  roomName,
  meetingId,
  directCall,
  intentionalLeaveRef,
  reconnectingRef,
  reconnecting,
  setReconnecting,
  fetchRoomToken,
  onGiveUpConnection,
  onReconnected,
  onNavigateAfterLeave,
}) {
  const {
    selectedLanguage,
    setSelectedLanguage,
    translationEnabled,
    setTranslationEnabled,
    voiceTranslationEnabled,
    setVoiceTranslationEnabled,
    ttsVoiceId,
    setTtsVoiceId,
    isPanelOpen,
  } = useMeeting();
  const t = useRoomControlLabels(selectedLanguage);
  useMeetingWakeLock(true);

  const [showShareModal, setShowShareModal] = useState(false);

  // Live meetings are React-heavy (captions, chat, video tiles). AutopilotTranslator
  // mutates text nodes in the DOM and causes React removeChild crashes when users pick
  // a non-English caption language. Caption/translation is handled by the agent; UI
  // chrome uses room-label translations instead.
  useEffect(() => {
    autopilotTranslator.destroy();
    const html = document.documentElement;
    html.setAttribute('translate', 'no');
    html.classList.add('notranslate');
    let meta = document.querySelector('meta[name="google"]');
    const createdMeta = !meta;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'google');
      document.head.appendChild(meta);
    }
    const previousContent = meta.getAttribute('content');
    meta.setAttribute('content', 'notranslate');
    return () => {
      html.removeAttribute('translate');
      html.classList.remove('notranslate');
      if (createdMeta) meta.remove();
      else if (previousContent == null) meta.removeAttribute('content');
      else meta.setAttribute('content', previousContent);
    };
  }, []);

  const handleFetchTokenForReconnect = useCallback(async () => {
    setReconnecting(true);
    const tokenData = await fetchRoomToken();
    return { token: tokenData.token, url: tokenData.url };
  }, [fetchRoomToken, setReconnecting]);

  return (
    <div translate="no" className="meeting-surface meeting-room-root notranslate relative h-[100dvh] w-full overflow-hidden pt-[var(--safe-top)]">
      <LiveKitRoom
        video={false}
        audio={false}
        token={token}
        serverUrl={livekitUrl || import.meta.env.VITE_LIVEKIT_URL || 'wss://production-uiycx4ku.livekit.cloud'}
        onDisconnected={() => {
          if (intentionalLeaveRef?.current) {
            onNavigateAfterLeave();
          }
        }}
        options={{
          disconnectOnPageLeave: false,
          adaptiveStream: true,
          dynacast: true,
          audioCaptureDefaults: prejoinChoices?.audioDeviceId
            ? { deviceId: prejoinChoices.audioDeviceId }
            : undefined,
          videoCaptureDefaults: {
            resolution: DEFAULT_VIDEO_CAPTURE_RESOLUTION,
            ...(prejoinChoices?.videoDeviceId ? { deviceId: prejoinChoices.videoDeviceId } : {}),
          },
          publishDefaults: ROOM_PUBLISH_DEFAULTS,
        }}
        className="h-full flex flex-col"
      >
        <PublishPreviewTracks
          tracks={previewTracks}
          videoEnabled={prejoinChoices?.videoEnabled ?? false}
          audioEnabled={prejoinChoices?.audioEnabled ?? false}
          publishOptions={ROOM_PUBLISH_DEFAULTS}
        />
        <RoomConnectionGuard
          intentionalLeaveRef={intentionalLeaveRef}
          reconnectingRef={reconnectingRef}
          onFetchToken={handleFetchTokenForReconnect}
          onReconnected={onReconnected}
          onGiveUp={onGiveUpConnection}
          onReconnectingChange={setReconnecting}
        />
        <HostSessionReporter meetingId={meetingId} isHost={participantInfo?.isHost} />
        <LocalDisplayNameSync displayName={participantInfo?.participantName} />
        <MeetingUsageBanner meetingId={meetingId} isHost={participantInfo?.isHost} />
        {/* Main content: column on mobile portrait (video + in-flow sheet), row on desktop & mobile landscape */}
        <div className="meeting-stage-layout flex min-h-0 flex-1 flex-col overflow-hidden sm:flex-row">
          <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
            <DirectCallRingBanner initialDirectCall={directCall} />
            <RoomRecordingBanner />
            <AdminTtsProviderSwitch />
            <VideoGrid />
            {reconnecting && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                <div className="text-center px-4">
                  <Loader2 className="mx-auto mb-3 h-10 w-10 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Reconnecting to meeting…</p>
                </div>
              </div>
            )}
          </div>

          {/* Captions / chat / people — side rail on desktop, in-flow bottom region on mobile */}
          <TranscriptionPanel />
          <ChatPanel />
          <ParticipantsPanel meetingId={meetingId} />
        </div>

        {/* Room controls for broadcasting language preferences */}
        <RoomControls
          selectedLanguage={selectedLanguage}
          translationEnabled={translationEnabled}
          voiceTranslationEnabled={voiceTranslationEnabled}
          ttsVoiceId={ttsVoiceId}
          participantName={participantInfo?.participantName || ''}
          isHost={participantInfo?.isHost || false}
        />

        {/* Control bar */}
        <CustomControlBar
          selectedLanguage={selectedLanguage}
          setSelectedLanguage={setSelectedLanguage}
          translationEnabled={translationEnabled}
          setTranslationEnabled={setTranslationEnabled}
          voiceTranslationEnabled={voiceTranslationEnabled}
          setVoiceTranslationEnabled={setVoiceTranslationEnabled}
          ttsVoiceId={ttsVoiceId}
          setTtsVoiceId={setTtsVoiceId}
          isHost={participantInfo?.isHost || false}
          onShareClick={() => setShowShareModal(true)}
          intentionalLeaveRef={intentionalLeaveRef}
          onNavigateAfterLeave={onNavigateAfterLeave}
          initialVideoEffectId={prejoinChoices?.videoEffectId ?? null}
          meetingId={meetingId}
        />

        {/* Debug panel — only mount when ?debug=1 is in URL */}
        {typeof window !== 'undefined' &&
          new URLSearchParams(window.location.search).get('debug') === '1' && (
            <TranslationDebugPanel
              selectedLanguage={selectedLanguage}
              spokenLanguage={selectedLanguage}
              translationEnabled={translationEnabled}
              voiceTranslationEnabled={voiceTranslationEnabled}
              participantName={participantInfo?.participantName || ''}
              meetingId={meetingId}
              isHost={participantInfo?.isHost || false}
            />
          )}

        <TtsAudioController
          selectedLanguage={selectedLanguage}
          translationEnabled={translationEnabled}
          voiceTranslationEnabled={voiceTranslationEnabled}
        />
        <div className="pointer-events-none fixed inset-x-0 bottom-[var(--control-bar-h)] z-[60] flex justify-center px-3 pb-2">
          <div className="pointer-events-auto">
            <StartAudio label={t('startAudio')} />
          </div>
        </div>
      </LiveKitRoom>

      {/* Share Modal */}
      {showShareModal && (
        <ShareModal
          shareableLink={participantInfo?.shareableLink || `${getPublicAppOrigin()}/join/${roomName}`}
          hostCode={participantInfo?.hostCode}
          meetingId={meetingId}
          roomName={roomName}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
}

export default MeetingRoom;

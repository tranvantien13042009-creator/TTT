import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Monitor,
  MonitorOff,
  MonitorUp,
  MessageSquare,
  MessageCircle,
  User,
  Users,
  Send,
  Copy,
  Check,
  LogOut,
  Plus,
  Settings,
  AlertCircle,
  RefreshCw,
  Hand,
  Smile,
  LayoutGrid,
  Presentation,
  Maximize2,
  PenTool,
  Pencil,
  Highlighter,
  Minus,
  Square,
  Circle,
  Type,
  Eraser,
  Undo2,
  Trash2,
  Download,
  Lock,
  Unlock,
  BarChart2,
  FileText,
  Pin,
  Crown,
  Search,
  ExternalLink,
  VolumeX,
  UserX,
  Clock,
  X,
  Sparkles,
  CheckCircle2,
  CalendarDays,
  CalendarPlus,
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneMissed,
  PhoneOff,
  Star,
  Paperclip,
  AtSign,
  Code,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogIn,
  SlidersHorizontal,
  FolderOpen,
  Image as ImageIcon,
  Upload,
  Layers,
  Play,
  Shield,
  UserPlus,
  AlertTriangle,
  Shuffle,
  DoorOpen,
  Megaphone,
  HelpCircle,
  ArrowRightLeft,
  Volume2,
  Sticker
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { io, Socket } from 'socket.io-client';
import { Avatar } from './Avatar';
import { EduFlowAnimatedLogo, EduFlowLogoOverlay } from './EduFlowAnimatedLogo';
import { CalendarEvent, StudentProfile } from '../types';
import { useLanguage } from '../services/languageService';
import { isTactileSoundEnabled, playTactileFeedback, playToggleChime } from '../utils/tactileAudio';
import { loadUiPreferences, updateUiPreferences } from '../utils/uiPreferences';

const ZoomIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M4.5 5A2.5 2.5 0 0 0 2 7.5v9A2.5 2.5 0 0 0 4.5 19h10a2.5 2.5 0 0 0 2.5-2.5v-2.2l3.4 2.267A1 1 0 0 0 22 17.2V6.8a1 1 0 0 0-1.6-.8L17 8.267V7.5A2.5 2.5 0 0 0 14.5 5h-10z" />
  </svg>
);

const GoogleMeetIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path d="M12 5.5v13l7.5-6.5L12 5.5z" fill="#00832d" />
    <path d="M4.5 6A2.5 2.5 0 0 0 2 8.5v7A2.5 2.5 0 0 0 4.5 18h7.5V6H4.5z" fill="#00ac47" />
    <path d="M12 11.5l7.5-6.5v14L12 12.5v-1z" fill="#0066da" opacity="0.9" />
    <path d="M16 8.5L19.5 6v12l-3.5-2.5v-7z" fill="#ffba00" />
    <path d="M12 18h-7.5A2.5 2.5 0 0 1 2 15.5v-1h10v3.5z" fill="#2684fc" />
    <path d="M12 6H4.5A2.5 2.5 0 0 0 2 8.5v1h10V6z" fill="#ea4335" />
  </svg>
);

const CallIllustration: React.FC = () => (
  <svg viewBox="0 0 140 140" className="w-28 h-28 mx-auto drop-shadow-[0_0_22px_rgba(34,211,238,0.28)]" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="eduflowCallGrad" x1="18" y1="18" x2="124" y2="124" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#22d3ee" />
        <stop offset="50%" stopColor="#6366f1" />
        <stop offset="100%" stopColor="#34d399" />
      </linearGradient>
    </defs>
    <circle cx="70" cy="70" r="56" stroke="url(#eduflowCallGrad)" strokeWidth="2.5" />
    {/* Handset */}
    <path
      d="M78 40c2-2 5.5-2 7.5 0l5 5c2 2 2 5 0 7l-3.5 3.5c4.5 5 9 9.5 14 14l3.5-3.5c2-2 5-2 7 0l5 5c2 2 2 5.5 0 7.5l-4 4c-5 5-13 5-20 0-8-5.5-15.5-13-21-21-5-7-5-15 0-20l4-4z"
      stroke="url(#eduflowCallGrad)"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      transform="translate(-14, -4) scale(0.9)"
    />
    {/* Person */}
    <circle cx="54" cy="74" r="11" stroke="url(#eduflowCallGrad)" strokeWidth="2.5" />
    <path
      d="M34 106c2-11 10-16 20-16s18 5 20 16"
      stroke="url(#eduflowCallGrad)"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    {/* Laptop */}
    <path
      d="M68 106h34l6-17H74l-6 17z"
      stroke="url(#eduflowCallGrad)"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  </svg>
);

export interface EduFlowViewProps {
  isOpen?: boolean;
  onClose?: () => void;
  studentProfile?: StudentProfile;
  isView?: boolean;
  onScheduleToCalendar?: (event: CalendarEvent) => void;
}

type EduFlowNavSection = 'messaging' | 'meetings' | 'calls';

interface EduFlowParticipant {
  id: string;
  socketId: string;
  name: string;
  avatar?: string;
  role: 'host' | 'participant';
  micOn: boolean;
  camOn: boolean;
  handRaised: boolean;
  screenSharing: boolean;
  onStage: boolean;
  joinedAt: number;
  currentBreakoutId?: string | null;
}

interface EduFlowMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  timestamp: string;
  type?: 'chat' | 'system';
}

type WhiteboardTool = 'pen' | 'highlighter' | 'line' | 'rect' | 'circle' | 'eraser' | 'text';

interface EduFlowStroke {
  id: string;
  authorId: string;
  tool: WhiteboardTool;
  color: string;
  size: number;
  points?: Array<{ x: number; y: number }>;
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  text?: string;
}

interface EduFlowPoll {
  id: string;
  question: string;
  createdBy: string;
  isOpen: boolean;
  options: Array<{ id: string; text: string; voterIds: string[] }>;
}

interface EduFlowSlide {
  id: string;
  title: string;
  content?: string;
  imageUrl?: string;
}

interface EduFlowSlideDeck {
  title: string;
  presenterId: string;
  presenterName: string;
  currentIndex: number;
  slides: EduFlowSlide[];
}

interface EduFlowBreakoutGroup {
  id: string;
  name: string;
  topic?: string;
  memberIds: string[];
  activeParticipantIds: string[];
  messages: EduFlowMessage[];
  helpRequestedBy?: string | null;
}

interface EduFlowBreakoutState {
  isOpen: boolean;
  startedAt: number | null;
  durationMins: number;
  endsAt: number | null;
  allowSelfSelect: boolean;
  groups: EduFlowBreakoutGroup[];
  lastBroadcast?: {
    id: string;
    text: string;
    senderName: string;
    timestamp: string;
  } | null;
}

interface EduFlowRoom {
  roomId: string;
  meetingNumber?: string;
  hostKey?: string;
  title: string;
  subject: string;
  isPublic: boolean;
  hostId: string;
  hostName: string;
  allowStudentDraw: boolean;
  createdAt: number;
  sharedNotes: string;
  users: EduFlowParticipant[];
  messages: EduFlowMessage[];
  strokes: EduFlowStroke[];
  activePoll: EduFlowPoll | null;
  slideDeck?: EduFlowSlideDeck | null;
  breakoutState?: EduFlowBreakoutState | null;
  spaceId?: string;
  spaceMessageId?: string;
  peakParticipants?: number;
}

interface PublicRoomSummary {
  roomId: string;
  title: string;
  subject: string;
  hostName: string;
  participantCount: number;
  createdAt: number;
}

interface EduFlowSpaceAttachment {
  name: string;
  url: string;
  size?: string;
  kind: 'file' | 'gif' | 'image';
}

interface EduFlowSpaceMeetingInfo {
  roomId: string;
  title: string;
  status: 'in_progress' | 'ended';
  startedAt: number;
  endedAt?: number;
  hostId: string;
  hostName: string;
  participantCount: number;
  peakParticipants: number;
}

interface EduFlowSpaceMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  timestamp: string;
  attachment?: EduFlowSpaceAttachment;
  meetingInfo?: EduFlowSpaceMeetingInfo;
}

interface EduFlowSpaceMember {
  id: string;
  name: string;
  avatar?: string;
  online?: boolean;
}

interface EduFlowSpace {
  id: string;
  name: string;
  type: 'space' | 'direct';
  description?: string;
  createdAt: number;
  members: EduFlowSpaceMember[];
  messages: EduFlowSpaceMessage[];
}

interface EduFlowScheduledMeeting {
  id: string;
  roomId: string;
  title: string;
  subject: string;
  date: string;
  time: string;
  durationMins: number;
  hostName: string;
  spaceId?: string;
  createdAt: number;
}

interface EduFlowOnlineUser {
  socketId: string;
  userId: string;
  name: string;
  avatar?: string;
  status: 'online' | 'in-call';
}

interface CallLogItem {
  id: string;
  peerName: string;
  peerSocketId?: string;
  callType: 'audio' | 'video';
  direction: 'outgoing' | 'incoming' | 'missed';
  roomId: string;
  timestamp: string;
}

interface IncomingCallPayload {
  fromSocketId: string;
  callType: 'audio' | 'video';
  roomId: string;
  caller: { name: string; avatar?: string };
}

interface FloatingReaction {
  id: string;
  emoji: string;
  senderName: string;
  offsetX: number;
}

const SUBJECT_OPTIONS = [
  'Tổng hợp',
  'Toán học',
  'Vật lý',
  'Hóa học',
  'Sinh học',
  'Ngữ văn',
  'Tiếng Anh',
  'Lịch sử',
  'Địa lý',
  'Tin học'
];

const QUICK_STICKERS = [
  { label: 'Chào cả lớp!', emoji: '👋', bg: 'from-blue-600 to-cyan-500' },
  { label: 'Đã hiểu bài!', emoji: '💡', bg: 'from-emerald-600 to-teal-500' },
  { label: 'Tuyệt vời!', emoji: '🎉', bg: 'from-indigo-600 to-violet-500' },
  { label: 'Cố lên nhé!', emoji: '🔥', bg: 'from-orange-500 to-amber-500' },
  { label: 'Đồng ý 100%', emoji: '👍', bg: 'from-sky-600 to-blue-600' },
  { label: 'Đang tập trung', emoji: '📚', bg: 'from-rose-600 to-pink-500' }
];

const QUICK_EMOJIS = ['👍', '👏', '❤️', '😂', '🎉', '💡', '📚', '🔥', '✅', '🙋'];
const BOARD_COLORS_LIGHT = ['#0f172a', '#dc2626', '#2563eb', '#059669', '#d97706', '#7c3aed'];
const BOARD_COLORS_DARK = ['#f8fafc', '#fb7185', '#38bdf8', '#34d399', '#fbbf24', '#c084fc'];
const REACTION_EMOJIS = ['👍', '👏', '❤️', '🎉', '💡'];

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};

const RemoteVideoTile: React.FC<{
  stream?: MediaStream;
  mirrored?: boolean;
  muted?: boolean;
  fit?: 'cover' | 'contain';
  className?: string;
}> = ({ stream, mirrored = false, muted = false, fit = 'cover', className = '' }) => {
  const ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.srcObject !== (stream || null)) {
      el.srcObject = stream || null;
    }
  }, [stream]);

  if (!stream) return null;

  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted={muted}
      className={`w-full h-full ${fit === 'contain' ? 'object-contain bg-black' : 'object-cover'} ${mirrored ? 'scale-x-[-1]' : ''} ${className}`}
    />
  );
};

export const EduFlowView: React.FC<EduFlowViewProps> = ({
  isOpen = true,
  onClose,
  studentProfile,
  isView = true,
  onScheduleToCalendar
}) => {
  const lang = useLanguage();
  const isEn = lang === 'en';

  const clientSessionId = useMemo(
    () => `stu_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`,
    []
  );

  // Socket & connection state
  const socketRef = useRef<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [selfSocketId, setSelfSocketId] = useState<string>('');

  // Top-level 3 EduFlow Sections: Messaging | Meetings | Calls
  const [activeSection, setActiveSection] = useState<EduFlowNavSection>('messaging');

  // Custom Animated EduFlow Logo Transition Splash (appears on EduFlow entry & Meet button clicks)
  const [logoSplash, setLogoSplash] = useState<{ visible: boolean; label: string }>({
    visible: true,
    label: 'EduFlow'
  });
  const logoSplashTimerRef = useRef<number | null>(null);

  const triggerLogoSplash = useCallback((label = 'EduFlow', durationMs = 950) => {
    if (logoSplashTimerRef.current) {
      window.clearTimeout(logoSplashTimerRef.current);
    }
    setLogoSplash({ visible: true, label });
    logoSplashTimerRef.current = window.setTimeout(() => {
      setLogoSplash((prev) => ({ ...prev, visible: false }));
      logoSplashTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    logoSplashTimerRef.current = window.setTimeout(() => {
      setLogoSplash((prev) => ({ ...prev, visible: false }));
      logoSplashTimerRef.current = null;
    }, 950);

    const handleReplayIntro = (ev: Event) => {
      const customEv = ev as CustomEvent<{ label?: string }>;
      triggerLogoSplash(customEv.detail?.label || 'EduFlow', 950);
    };
    window.addEventListener('eduflow:play-logo-intro', handleReplayIntro);
    return () => {
      window.removeEventListener('eduflow:play-logo-intro', handleReplayIntro);
      if (logoSplashTimerRef.current) {
        window.clearTimeout(logoSplashTimerRef.current);
      }
    };
  }, [triggerLogoSplash]);

  // --- MESSAGING STATE ---
  const [spaces, setSpaces] = useState<EduFlowSpace[]>([
    {
      id: 'WELCOME',
      name: 'Welcome Space',
      type: 'space',
      description: 'Không gian chào mừng chung để nhắn tin, chia sẻ tài liệu và họp nhóm trên EduFlow.',
      createdAt: Date.now(),
      members: studentProfile
        ? [{ id: clientSessionId, name: studentProfile.name, avatar: studentProfile.avatar, online: true }]
        : [],
      messages: [
        {
          id: 'welcome_msg_1',
          senderId: 'eduflow-system',
          senderName: 'EduFlow',
          text: 'Chào mừng đến với EduFlow! Trong Spaces, bạn có thể nhắn tin, chia sẻ tài liệu, GIF và bấm nút Meet để mở lớp học trực tuyến cùng bạn bè.',
          timestamp: 'Hôm nay'
        }
      ]
    }
  ]);
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>('WELCOME');
  const [messagingFilter, setMessagingFilter] = useState<'all' | 'direct' | 'spaces'>('all');
  const [messagingSearch, setMessagingSearch] = useState('');
  const [showMessagingSearch, setShowMessagingSearch] = useState(false);
  const [spaceSubTab, setSpaceSubTab] = useState<'messages' | 'people' | 'content' | 'meetings'>('messages');
  const [starredSpaces, setStarredSpaces] = useState<Record<string, boolean>>({ WELCOME: true });
  const [spaceDraft, setSpaceDraft] = useState('');
  const [showCreateSpaceModal, setShowCreateSpaceModal] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [newSpaceType, setNewSpaceType] = useState<'space' | 'direct'>('space');
  const [showAddPeopleModal, setShowAddPeopleModal] = useState(false);
  const [addPeopleQuery, setAddPeopleQuery] = useState('');
  const [addPeopleError, setAddPeopleError] = useState<string | null>(null);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const spaceMessagesEndRef = useRef<HTMLDivElement | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => isTactileSoundEnabled());

  useEffect(() => {
    const syncSoundPref = () => setSoundEnabled(isTactileSoundEnabled());
    window.addEventListener('studyflow_ui_preferences_updated', syncSoundPref);
    return () => window.removeEventListener('studyflow_ui_preferences_updated', syncSoundPref);
  }, []);

  const handleToggleSound = () => {
    const current = loadUiPreferences();
    const next = current.soundEnabled === false;
    updateUiPreferences((prev) => ({ ...prev, soundEnabled: next }));
    setSoundEnabled(next);
    if (next) playToggleChime(true);
  };

  // --- MEETINGS STATE ---
  const [meetingsCollapsed, setMeetingsCollapsed] = useState(false);
  const [publicRooms, setPublicRooms] = useState<PublicRoomSummary[]>([]);
  const [scheduledMeetings, setScheduledMeetings] = useState<EduFlowScheduledMeeting[]>([]);
  const [meetingModalMode, setMeetingModalMode] = useState<'none' | 'start' | 'join' | 'schedule' | 'avcheck' | 'screenshare'>('none');
  const [newMeetingTitle, setNewMeetingTitle] = useState('');
  const [newMeetingSubject, setNewMeetingSubject] = useState('Toán học');
  const [newMeetingPublic, setNewMeetingPublic] = useState(true);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [scheduleDate, setScheduleDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [scheduleTime, setScheduleTime] = useState('19:30');
  const [scheduleDuration, setScheduleDuration] = useState(45);
  const [syncToCalendar, setSyncToCalendar] = useState(true);
  const [meetingError, setMeetingError] = useState<string | null>(null);
  const [editingScheduledId, setEditingScheduledId] = useState<string | null>(null);
  const [editingScheduledTitle, setEditingScheduledTitle] = useState('');
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // --- SCREEN SHARE & SLIDE PRESENTATION STUDIO STATE ---
  const [screenShareModalTab, setScreenShareModalTab] = useState<'screen' | 'slides'>('screen');
  const [shareSystemAudio, setShareSystemAudio] = useState(true);
  const [screenPreviewStream, setScreenPreviewStream] = useState<MediaStream | null>(null);
  const screenPreviewVideoRef = useRef<HTMLVideoElement | null>(null);
  const slideFileInputRef = useRef<HTMLInputElement | null>(null);
  const [draftDeckTitle, setDraftDeckTitle] = useState('Bài giảng trực tuyến');
  const [draftSlides, setDraftSlides] = useState<EduFlowSlide[]>([]);
  const [newSlideTitle, setNewSlideTitle] = useState('');
  const [newSlideContent, setNewSlideContent] = useState('');
  const [uploadingSlides, setUploadingSlides] = useState(false);

  // --- CALLS STATE ---
  const [callsFilter, setCallsFilter] = useState<'all' | 'missed'>('all');
  const [callSearchQuery, setCallSearchQuery] = useState('');
  const [onlineUsers, setOnlineUsers] = useState<EduFlowOnlineUser[]>([]);
  const [callHistory, setCallHistory] = useState<CallLogItem[]>(() => {
    try {
      const saved = localStorage.getItem('eduflow_call_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [incomingCall, setIncomingCall] = useState<IncomingCallPayload | null>(null);

  // --- ACTIVE CLASSROOM / CALL STATE ---
  const [activeRoom, setActiveRoom] = useState<EduFlowRoom | null>(null);
  const [isCallMinimized, setIsCallMinimized] = useState(false);
  const [stageMode, setStageMode] = useState<'gallery' | 'whiteboard' | 'presentation' | 'speaker'>('gallery');
  const [meetingLayout, setMeetingLayout] = useState<'grid' | 'stack' | 'side_by_side'>('grid');
  const [isFullScreenView, setIsFullScreenView] = useState(false);
  const [autoHideNames, setAutoHideNames] = useState(true);
  const [showLayoutPopover, setShowLayoutPopover] = useState(false);
  const [showMeetingInfoPopover, setShowMeetingInfoPopover] = useState(false);
  const [dismissedMicCamBanner, setDismissedMicCamBanner] = useState(false);
  const classroomContainerRef = useRef<HTMLDivElement | null>(null);
  const popoverWrapperRef = useRef<HTMLDivElement | null>(null);
  const [pinnedSocketId, setPinnedSocketId] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [drawerTab, setDrawerTab] = useState<'chat' | 'participants' | 'interact'>('chat');
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [participantFilter, setParticipantFilter] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [copiedType, setCopiedType] = useState<'code' | 'link' | 'notes' | 'info' | 'number' | 'hostkey' | 'sip' | null>(null);
  const [showLeaveMenu, setShowLeaveMenu] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Breakout Rooms state
  const [showBreakoutModal, setShowBreakoutModal] = useState(false);
  const [breakoutDraftCount, setBreakoutDraftCount] = useState(2);
  const [breakoutDurationMins, setBreakoutDurationMins] = useState(10);
  const [breakoutAllowSelfSelect, setBreakoutAllowSelfSelect] = useState(true);
  const [breakoutDraftGroups, setBreakoutDraftGroups] = useState<
    Array<{ id: string; name: string; topic: string; memberIds: string[] }>
  >([]);
  const [breakoutBroadcastInput, setBreakoutBroadcastInput] = useState('');
  const [activeBroadcastNotice, setActiveBroadcastNotice] = useState<{
    id: string;
    text: string;
    senderName: string;
    timestamp: string;
  } | null>(null);
  const [chatScope, setChatScope] = useState<string>('main');
  const [breakoutRemainingSecs, setBreakoutRemainingSecs] = useState<number | null>(null);
  const chatScopeRef = useRef<string>('main');

  // Poll creation state
  const [showPollForm, setShowPollForm] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptionsInput, setPollOptionsInput] = useState(['Đã hiểu bài', 'Cần giải thích thêm', 'Tốc độ vừa phải']);

  // Media & WebRTC state
  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);
  const [showDeviceSettings, setShowDeviceSettings] = useState(false);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState('');
  const [selectedAudioId, setSelectedAudioId] = useState('');

  const localStreamRef = useRef<MediaStream | null>(null);
  const cameraStreamBackupRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Record<string, RTCPeerConnection>>({});
  const pendingIceRef = useRef<Record<string, RTCIceCandidateInit[]>>({});
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const isDrawerOpenRef = useRef(isDrawerOpen);
  const drawerTabRef = useRef(drawerTab);

  // Collaborative Whiteboard state
  const [wbTool, setWbTool] = useState<WhiteboardTool>('pen');
  const [wbColor, setWbColor] = useState('#2563eb');
  const [wbSize, setWbSize] = useState(4);
  const [wbTheme, setWbTheme] = useState<'light' | 'chalk'>('light');
  const [strokes, setStrokes] = useState<EduFlowStroke[]>([]);
  const [textDraft, setTextDraft] = useState<{ x: number; y: number; value: string } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<EduFlowStroke | null>(null);
  const isPointerDownRef = useRef(false);

  const appendCallLog = useCallback((item: CallLogItem) => {
    setCallHistory((prev) => {
      const next = [item, ...prev].slice(0, 30);
      try {
        localStorage.setItem('eduflow_call_history', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  useEffect(() => {
    isDrawerOpenRef.current = isDrawerOpen;
    drawerTabRef.current = drawerTab;
    chatScopeRef.current = chatScope;
    if (isDrawerOpen && drawerTab === 'chat') {
      setUnreadChatCount(0);
    }
  }, [isDrawerOpen, drawerTab, chatScope]);

  // Extract invite code from URL if present (?eduflow=CODE)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('eduflow');
      if (code && code.trim().length >= 4) {
        setJoinCodeInput(code.trim().toUpperCase());
        setActiveSection('meetings');
        setMeetingModalMode('join');
      }
    } catch {
      // ignore
    }
  }, []);

  // Sync browser fullscreen state and close popovers on outside click / Escape
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullScreenView(Boolean(document.fullscreenElement));
    };
    const handlePointerDown = (event: MouseEvent) => {
      if (popoverWrapperRef.current && !popoverWrapperRef.current.contains(event.target as Node)) {
        setShowLayoutPopover(false);
        setShowMeetingInfoPopover(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowLayoutPopover(false);
        setShowMeetingInfoPopover(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Device enumeration
  const refreshDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const devices = await navigator.mediaDevices.enumerateDevices();
      setVideoDevices(devices.filter((d) => d.kind === 'videoinput'));
      setAudioDevices(devices.filter((d) => d.kind === 'audioinput'));
    } catch {
      // ignore
    }
  }, []);

  // Acquire or update local camera/mic stream safely
  const acquireMedia = useCallback(
    async (wantVideo: boolean, wantAudio: boolean, vId?: string, aId?: string) => {
      if (!wantVideo && !wantAudio) {
        if (localStreamRef.current && !isScreenSharing) {
          localStreamRef.current.getTracks().forEach((t) => t.stop());
          localStreamRef.current = null;
          setLocalStream(null);
        }
        setMediaNotice(null);
        return null;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setMediaNotice('Trình duyệt không hỗ trợ Camera/Micro. Bạn vẫn có thể dùng Bảng trắng, Chat và Bình chọn.');
        return null;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: wantVideo ? (vId ? { deviceId: { exact: vId } } : true) : false,
          audio: wantAudio ? (aId ? { deviceId: { exact: aId } } : true) : false
        });

        if (localStreamRef.current && !isScreenSharing) {
          localStreamRef.current.getTracks().forEach((t) => t.stop());
        }

        localStreamRef.current = stream;
        setLocalStream(stream);
        setMediaNotice(null);
        await refreshDevices();

        Object.values(peerConnectionsRef.current).forEach((pc: RTCPeerConnection) => {
          const senders = pc.getSenders();
          stream.getTracks().forEach((track) => {
            const matchingSender = senders.find((s) => s.track?.kind === track.kind);
            if (matchingSender) {
              void matchingSender.replaceTrack(track);
            } else {
              pc.addTrack(track, stream);
            }
          });
        });

        return stream;
      } catch (err: any) {
        const name = String(err?.name || '');
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setMediaNotice(
            window.self !== window.top
              ? 'Khung xem trước (iframe) đang hạn chế Camera/Micro. Bạn vẫn có thể tham gia lớp học (Bảng trắng, Chat, Bình chọn) hoặc mở tab mới.'
              : 'Quyền Camera/Micro đang bị chặn. Hãy cấp quyền trên thanh địa chỉ trình duyệt hoặc tiếp tục ở chế độ chỉ nghe.'
          );
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setMediaNotice('Không tìm thấy thiết bị Camera/Micro trên máy. Bạn vẫn có thể tham gia lớp học bình thường.');
        } else {
          setMediaNotice('Thiết bị Camera/Micro đang bận hoặc không khả dụng.');
        }
        return null;
      }
    },
    [isScreenSharing, refreshDevices]
  );

  useEffect(() => {
    void refreshDevices();
  }, [refreshDevices]);

  useEffect(() => {
    if (previewVideoRef.current && !activeRoom) {
      previewVideoRef.current.srcObject = camOn ? localStream : null;
    }
  }, [localStream, camOn, activeRoom, meetingModalMode]);

  useEffect(() => {
    if (screenPreviewVideoRef.current) {
      screenPreviewVideoRef.current.srcObject = screenPreviewStream;
    }
  }, [screenPreviewStream, meetingModalMode, screenShareModalTab]);

  // Cleanup WebRTC peer connections
  const closeAllPeerConnections = useCallback(() => {
    Object.values(peerConnectionsRef.current).forEach((pc: RTCPeerConnection) => {
      try {
        pc.close();
      } catch {
        // ignore
      }
    });
    peerConnectionsRef.current = {};
    pendingIceRef.current = {};
    setRemoteStreams({});
  }, []);

  const closePeerConnection = useCallback((targetSocketId: string) => {
    const pc = peerConnectionsRef.current[targetSocketId];
    if (pc) {
      try {
        pc.close();
      } catch {
        // ignore
      }
      delete peerConnectionsRef.current[targetSocketId];
    }
    delete pendingIceRef.current[targetSocketId];
    setRemoteStreams((prev) => {
      if (!prev[targetSocketId]) return prev;
      const next = { ...prev };
      delete next[targetSocketId];
      return next;
    });
  }, []);

  const createPeerConnection = useCallback(
    (targetSocketId: string, roomId: string) => {
      if (peerConnectionsRef.current[targetSocketId]) {
        return peerConnectionsRef.current[targetSocketId];
      }

      const pc = new RTCPeerConnection(ICE_SERVERS);
      peerConnectionsRef.current[targetSocketId] = pc;

      const stream = localStreamRef.current;
      if (stream) {
        stream.getTracks().forEach((track) => {
          pc.addTrack(track, stream);
        });
      } else {
        try {
          pc.addTransceiver('video', { direction: 'recvonly' });
          pc.addTransceiver('audio', { direction: 'recvonly' });
        } catch {
          // ignore
        }
      }

      pc.onicecandidate = (event) => {
        if (event.candidate && socketRef.current) {
          socketRef.current.emit('eduflow:webrtc-signal', {
            roomId,
            toSocketId: targetSocketId,
            type: 'ice',
            payload: event.candidate
          });
        }
      };

      pc.ontrack = (event) => {
        const [remoteStream] = event.streams;
        if (remoteStream) {
          setRemoteStreams((prev) => ({
            ...prev,
            [targetSocketId]: remoteStream
          }));
        }
      };

      pc.onnegotiationneeded = async () => {
        try {
          if (pc.signalingState !== 'stable') return;
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socketRef.current?.emit('eduflow:webrtc-signal', {
            roomId,
            toSocketId: targetSocketId,
            type: 'offer',
            payload: offer
          });
        } catch {
          // ignore
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          closePeerConnection(targetSocketId);
        }
      };

      return pc;
    },
    [closePeerConnection]
  );

  // Sync WebRTC mesh whenever visible stage participants (Main room or current Breakout group) change
  useEffect(() => {
    if (!activeRoom || !selfSocketId || !socketRef.current) return;

    const myUser = activeRoom.users.find((u) => u.socketId === selfSocketId);
    const myBreakoutId = activeRoom.breakoutState?.isOpen ? (myUser?.currentBreakoutId || null) : null;
    const scopedUsers = activeRoom.breakoutState?.isOpen
      ? activeRoom.users.filter((u) => (u.currentBreakoutId || null) === myBreakoutId)
      : activeRoom.users;

    const others = scopedUsers.filter((u) => u.socketId !== selfSocketId);
    const otherIds = new Set(others.map((u) => u.socketId));

    Object.keys(peerConnectionsRef.current).forEach((sid) => {
      if (!otherIds.has(sid)) {
        closePeerConnection(sid);
      }
    });

    others.forEach(async (other) => {
      if (!peerConnectionsRef.current[other.socketId] && selfSocketId > other.socketId) {
        try {
          const pc = createPeerConnection(other.socketId, activeRoom.roomId);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socketRef.current?.emit('eduflow:webrtc-signal', {
            roomId: activeRoom.roomId,
            toSocketId: other.socketId,
            type: 'offer',
            payload: offer
          });
        } catch {
          // ignore
        }
      }
    });
  }, [activeRoom, selfSocketId, createPeerConnection, closePeerConnection]);

  // Socket.IO connection & real-time listeners
  useEffect(() => {
    if (!isOpen) return;

    const socket = io(window.location.origin, {
      transports: ['websocket', 'polling']
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setSocketConnected(true);
      setSelfSocketId(socket.id || '');
      socket.emit('eduflow:presence', {
        user: {
          id: clientSessionId,
          name: studentProfile?.name || 'Học sinh',
          avatar: studentProfile?.avatar
        }
      });
      socket.emit('eduflow:get-rooms');
      socket.emit('eduflow:get-spaces');
      socket.emit('eduflow:get-scheduled');
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('eduflow:spaces-sync', (list: EduFlowSpace[]) => {
      if (Array.isArray(list) && list.length > 0) {
        setSpaces(list);
      }
    });

    socket.on('eduflow:space-created', (space: EduFlowSpace) => {
      if (space?.id) {
        setSelectedSpaceId(space.id);
        setSpaceSubTab('messages');
      }
    });

    socket.on(
      'eduflow:space-message',
      ({ spaceId, message, members }: { spaceId: string; message: EduFlowSpaceMessage; members?: EduFlowSpaceMember[] }) => {
        setSpaces((prev) =>
          prev.map((sp) => {
            if (sp.id !== spaceId) return sp;
            const exists = sp.messages.some((m) => m.id === message.id);
            return {
              ...sp,
              members: members || sp.members,
              messages: exists ? sp.messages : [...sp.messages, message]
            };
          })
        );
      }
    );

    socket.on(
      'eduflow:space-message-updated',
      ({ spaceId, message }: { spaceId: string; message: EduFlowSpaceMessage }) => {
        setSpaces((prev) =>
          prev.map((sp) => {
            if (sp.id !== spaceId) return sp;
            const exists = sp.messages.some((m) => m.id === message.id);
            return {
              ...sp,
              messages: exists
                ? sp.messages.map((m) => (m.id === message.id ? message : m))
                : [...sp.messages, message]
            };
          })
        );
      }
    );

    socket.on('eduflow:scheduled-sync', (list: EduFlowScheduledMeeting[]) => {
      setScheduledMeetings(Array.isArray(list) ? list : []);
    });

    socket.on('eduflow:online-users', (users: EduFlowOnlineUser[]) => {
      setOnlineUsers(Array.isArray(users) ? users : []);
    });

    socket.on('eduflow:incoming-call', (payload: IncomingCallPayload) => {
      setIncomingCall(payload);
    });

    socket.on('eduflow:call-response', ({ accepted, responderName }: { accepted: boolean; responderName?: string }) => {
      if (!accepted) {
        setMediaNotice(`${responderName || 'Người nhận'} đã từ chối cuộc gọi.`);
      }
    });

    socket.on('eduflow:rooms-list', (list: PublicRoomSummary[]) => {
      setPublicRooms(Array.isArray(list) ? list : []);
    });

    socket.on('eduflow:error', ({ message }: { message: string }) => {
      setMeetingError(message || 'Không thể vào lớp học.');
    });

    socket.on('eduflow:joined', ({ room, selfSocketId: sid }: { room: EduFlowRoom; selfSocketId: string }) => {
      setMeetingError(null);
      setMeetingModalMode('none');
      setSelfSocketId(sid);
      setIsCallMinimized(false);
      setActiveRoom(room);
      const joinedSelf = room.users.find((u) => u.socketId === sid);
      setChatScope(room.breakoutState?.isOpen && joinedSelf?.currentBreakoutId ? joinedSelf.currentBreakoutId : 'main');
      setActiveBroadcastNotice(room.breakoutState?.isOpen ? room.breakoutState.lastBroadcast || null : null);
      if (room.spaceId) {
        setSelectedSpaceId(room.spaceId);
      }
      setStrokes(Array.isArray(room.strokes) ? room.strokes : []);
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - room.createdAt) / 1000)));
      setHandRaised(false);
      setUnreadChatCount(0);
      if (room.slideDeck || room.users.some((u) => u.screenSharing)) {
        setStageMode('presentation');
      }
    });

    socket.on('eduflow:room-updated', (room: EduFlowRoom) => {
      setActiveRoom(room);
      if (!room.breakoutState?.isOpen) {
        setActiveBroadcastNotice(null);
        setChatScope('main');
      }
    });

    socket.on('eduflow:user-left', ({ socketId }: { socketId: string }) => {
      closePeerConnection(socketId);
    });

    socket.on('eduflow:new-message', (msg: EduFlowMessage) => {
      setActiveRoom((prev) => {
        if (!prev) return prev;
        if (prev.messages.some((m) => m.id === msg.id)) return prev;
        return { ...prev, messages: [...prev.messages, msg] };
      });
      if (!isDrawerOpenRef.current || drawerTabRef.current !== 'chat' || chatScopeRef.current !== 'main') {
        setUnreadChatCount((c) => c + 1);
      }
    });

    socket.on('eduflow:breakout-message', ({ groupId, message }: { groupId: string; message: EduFlowMessage }) => {
      setActiveRoom((prev) => {
        if (!prev || !prev.breakoutState) return prev;
        return {
          ...prev,
          breakoutState: {
            ...prev.breakoutState,
            groups: prev.breakoutState.groups.map((g) => {
              if (g.id !== groupId) return g;
              if (g.messages.some((m) => m.id === message.id)) return g;
              return { ...g, messages: [...g.messages, message] };
            })
          }
        };
      });
      if (!isDrawerOpenRef.current || drawerTabRef.current !== 'chat' || chatScopeRef.current !== groupId) {
        setUnreadChatCount((c) => c + 1);
      }
    });

    socket.on('eduflow:breakout-broadcast', (payload: { id: string; text: string; senderName: string; timestamp: string }) => {
      setActiveBroadcastNotice(payload);
    });

    socket.on('eduflow:reaction', ({ id, emoji, senderName }: { id: string; emoji: string; senderName: string }) => {
      const rx: FloatingReaction = {
        id,
        emoji,
        senderName,
        offsetX: 12 + Math.floor(Math.random() * 70)
      };
      setFloatingReactions((prev) => [...prev.slice(-12), rx]);
      setTimeout(() => {
        setFloatingReactions((prev) => prev.filter((item) => item.id !== id));
      }, 2600);
    });

    socket.on('eduflow:wb-stroke', (stroke: EduFlowStroke) => {
      setStrokes((prev) => {
        if (prev.some((s) => s.id === stroke.id)) return prev;
        return [...prev, stroke];
      });
    });

    socket.on('eduflow:wb-sync', (serverStrokes: EduFlowStroke[]) => {
      setStrokes(Array.isArray(serverStrokes) ? serverStrokes : []);
    });

    socket.on('eduflow:poll-updated', (poll: EduFlowPoll | null) => {
      setActiveRoom((prev) => (prev ? { ...prev, activePoll: poll } : prev));
    });

    socket.on('eduflow:notes-updated', (notes: string) => {
      setActiveRoom((prev) => (prev ? { ...prev, sharedNotes: notes } : prev));
    });

    socket.on('eduflow:slides-updated', (slideDeck: EduFlowSlideDeck | null) => {
      setActiveRoom((prev) => (prev ? { ...prev, slideDeck } : prev));
      if (slideDeck) {
        setStageMode('presentation');
      }
    });

    socket.on('eduflow:force-mute', ({ by }: { by: string }) => {
      if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach((t) => {
          t.enabled = false;
        });
      }
      setMicOn(false);
      setMediaNotice(`Chủ phòng ${by} đã tắt micro của bạn.`);
    });

    socket.on('eduflow:kicked', ({ by }: { by: string }) => {
      closeAllPeerConnections();
      setIsCallMinimized(false);
      setActiveRoom(null);
      setMeetingError(`Bạn đã được ${by} mời ra khỏi lớp học.`);
    });

    socket.on('eduflow:class-ended', ({ by }: { by: string }) => {
      closeAllPeerConnections();
      setIsCallMinimized(false);
      setActiveRoom(null);
      setMeetingError(`Lớp học đã kết thúc bởi chủ phòng ${by}.`);
    });

    socket.on('eduflow:webrtc-signal', async ({ roomId, fromSocketId, type, payload }: any) => {
      try {
        const pc = createPeerConnection(fromSocketId, roomId);
        if (type === 'offer') {
          await pc.setRemoteDescription(new RTCSessionDescription(payload));
          const queued = pendingIceRef.current[fromSocketId] || [];
          for (const cand of queued) {
            await pc.addIceCandidate(new RTCIceCandidate(cand));
          }
          delete pendingIceRef.current[fromSocketId];
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('eduflow:webrtc-signal', {
            roomId,
            toSocketId: fromSocketId,
            type: 'answer',
            payload: answer
          });
        } else if (type === 'answer') {
          if (pc.signalingState === 'have-local-offer') {
            await pc.setRemoteDescription(new RTCSessionDescription(payload));
            const queued = pendingIceRef.current[fromSocketId] || [];
            for (const cand of queued) {
              await pc.addIceCandidate(new RTCIceCandidate(cand));
            }
            delete pendingIceRef.current[fromSocketId];
          }
        } else if (type === 'ice' && payload) {
          if (pc.remoteDescription) {
            await pc.addIceCandidate(new RTCIceCandidate(payload));
          } else {
            pendingIceRef.current[fromSocketId] = [...(pendingIceRef.current[fromSocketId] || []), payload];
          }
        }
      } catch {
        // ignore
      }
    });

    return () => {
      socket.emit('eduflow:leave-room');
      socket.disconnect();
      socketRef.current = null;
      closeAllPeerConnections();
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
    };
  }, [isOpen, clientSessionId, studentProfile?.name, studentProfile?.avatar, closeAllPeerConnections, closePeerConnection, createPeerConnection]);

  // Live timer inside classroom & breakout countdown
  useEffect(() => {
    if (!activeRoom) {
      setBreakoutRemainingSecs(null);
      return;
    }
    const updateTimers = () => {
      setElapsedSeconds((s) => s + 1);
      const endsAt = activeRoom.breakoutState?.isOpen ? activeRoom.breakoutState.endsAt : null;
      if (endsAt) {
        setBreakoutRemainingSecs(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
      } else {
        setBreakoutRemainingSecs(null);
      }
    };
    const endsAtInit = activeRoom.breakoutState?.isOpen ? activeRoom.breakoutState.endsAt : null;
    setBreakoutRemainingSecs(endsAtInit ? Math.max(0, Math.ceil((endsAtInit - Date.now()) / 1000)) : null);
    const timer = setInterval(updateTimers, 1000);
    return () => clearInterval(timer);
  }, [activeRoom]);

  // Keep chat space synced automatically when switching between Main Room and a Breakout Group
  const selfCurrentBreakoutId =
    activeRoom?.breakoutState?.isOpen
      ? activeRoom.users.find((u) => u.socketId === selfSocketId)?.currentBreakoutId || null
      : null;

  useEffect(() => {
    if (!activeRoom?.breakoutState?.isOpen) {
      setChatScope('main');
      return;
    }
    setChatScope(selfCurrentBreakoutId || 'main');
  }, [activeRoom?.breakoutState?.isOpen, selfCurrentBreakoutId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeRoom?.messages.length, activeRoom?.breakoutState, chatScope]);

  useEffect(() => {
    spaceMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [spaces, selectedSpaceId]);

  const formatDuration = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const mm = String(mins).padStart(2, '0');
    const ss = String(secs).padStart(2, '0');
    return hrs > 0 ? `${String(hrs).padStart(2, '0')}:${mm}:${ss}` : `${mm}:${ss}`;
  };

  const formatClock12h = (ts: number) =>
    new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  const formatMeetingRange = (startedAt: number, endedAt: number) => {
    const dateLabel = new Date(startedAt).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
    return `${dateLabel} · ${formatClock12h(startedAt)} - ${formatClock12h(endedAt)}`;
  };

  const selectedSpace = useMemo(
    () => spaces.find((s) => s.id === selectedSpaceId) || spaces[0],
    [spaces, selectedSpaceId]
  );

  const filteredSpaces = useMemo(() => {
    const q = messagingSearch.trim().toLowerCase();
    return spaces.filter((sp) => {
      if (messagingFilter === 'direct' && sp.type !== 'direct') return false;
      if (messagingFilter === 'spaces' && sp.type !== 'space') return false;
      if (q && !sp.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [spaces, messagingFilter, messagingSearch]);

  const spaceSharedAttachments = useMemo(() => {
    if (!selectedSpace) return [];
    return selectedSpace.messages.filter((m) => Boolean(m.attachment));
  }, [selectedSpace]);

  // --- MESSAGING HANDLERS ---
  const handleSendSpaceMessage = (attachment?: EduFlowSpaceAttachment, overrideText?: string) => {
    if (!selectedSpace || !socketRef.current) return;
    const text = (overrideText !== undefined ? overrideText : spaceDraft).trim();
    if (!text && !attachment) return;

    const now = new Date();
    const msg: EduFlowSpaceMessage = {
      id: `spmsg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      senderId: clientSessionId,
      senderName: studentProfile?.name || 'Bạn',
      senderAvatar: studentProfile?.avatar,
      text: text.slice(0, 5000),
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachment
    };

    setSpaces((prev) =>
      prev.map((sp) => (sp.id === selectedSpace.id ? { ...sp, messages: [...sp.messages, msg] } : sp))
    );
    socketRef.current.emit('eduflow:space-message', {
      spaceId: selectedSpace.id,
      message: msg,
      user: {
        id: clientSessionId,
        name: studentProfile?.name || 'Bạn',
        avatar: studentProfile?.avatar
      }
    });
    if (overrideText === undefined) {
      setSpaceDraft('');
    }
    setShowEmojiPicker(false);
    setShowGifPicker(false);
  };

  const uploadSpaceFile = async (file: File) => {
    setUploadingFile(true);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const res = String(reader.result || '');
          resolve(res.includes(',') ? res.split(',')[1] : res);
        };
        reader.onerror = () => reject(new Error('Không đọc được file'));
        reader.readAsDataURL(file);
      });

      const resp = await fetch('/api/upload-assignment-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name || `image_${Date.now()}.png`,
          mimeType: file.type,
          fileBase64: base64
        })
      });
      const data = await resp.json();
      if (resp.ok && data?.success && data?.fileUrl) {
        const sizeLabel =
          file.size > 1024 * 1024
            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
            : `${Math.max(1, Math.round(file.size / 1024))} KB`;
        const isImg =
          file.type.startsWith('image/') ||
          /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(file.name);
        handleSendSpaceMessage(
          {
            name: file.name || `image_${Date.now()}.png`,
            url: data.fileUrl,
            size: sizeLabel,
            kind: isImg ? 'image' : 'file'
          },
          isImg ? '' : `Đã chia sẻ tệp: ${file.name}`
        );
      } else {
        setMediaNotice(data?.error || 'Không thể tải tệp lên lúc này.');
      }
    } catch {
      setMediaNotice('Không thể tải tệp lên lúc này.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleUploadSpaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await uploadSpaceFile(file);
  };

  const handleCreateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpaceName.trim() || !socketRef.current) return;
    socketRef.current.emit('eduflow:create-space', {
      name: newSpaceName.trim(),
      type: newSpaceType,
      user: {
        id: clientSessionId,
        name: studentProfile?.name || 'Bạn',
        avatar: studentProfile?.avatar
      }
    });
    setNewSpaceName('');
    setShowCreateSpaceModal(false);
  };

  const handleAddMemberToSpace = (member: { id?: string; name: string; avatar?: string }) => {
    if (!selectedSpace || !socketRef.current) return;
    const cleanName = member.name.trim();
    if (!cleanName) {
      setAddPeopleError('Vui lòng nhập tên hoặc email thành viên.');
      return;
    }
    const alreadyExists = selectedSpace.members.some(
      (m) =>
        (member.id && m.id === member.id) ||
        m.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (alreadyExists) {
      setAddPeopleError(`${cleanName} đã là thành viên trong ${selectedSpace.name}.`);
      return;
    }
    setAddPeopleError(null);
    socketRef.current.emit('eduflow:add-space-member', {
      spaceId: selectedSpace.id,
      member: {
        id: member.id,
        name: cleanName,
        avatar: member.avatar
      },
      addedBy: studentProfile?.name || 'Bạn'
    });
    setAddPeopleQuery('');
    setShowAddPeopleModal(false);
  };

  // --- MEETING / CLASSROOM HANDLERS ---
  const startMeetingRoom = (opts?: {
    roomId?: string;
    title?: string;
    subject?: string;
    isPublic?: boolean;
    screenSharing?: boolean;
    slideDeck?: EduFlowSlideDeck | null;
    spaceId?: string;
  }) => {
    if (!socketRef.current) return;
    setMeetingError(null);
    triggerLogoSplash('Đang kết nối EduFlow Meet...', 950);
    socketRef.current.emit('eduflow:create-room', {
      roomId: opts?.roomId,
      title: opts?.title || newMeetingTitle.trim() || `Lớp học ${opts?.subject || newMeetingSubject}`,
      subject: opts?.subject || newMeetingSubject,
      isPublic: opts?.isPublic !== undefined ? opts.isPublic : newMeetingPublic,
      micOn,
      camOn,
      screenSharing: Boolean(opts?.screenSharing),
      slideDeck: opts?.slideDeck || null,
      spaceId: opts?.spaceId || selectedSpace?.id || 'WELCOME',
      user: {
        id: clientSessionId,
        name: studentProfile?.name || 'Học sinh',
        avatar: studentProfile?.avatar
      }
    });
  };

  const getSpaceRoomCode = (spaceId: string) =>
    `SP-${spaceId.replace(/[^A-Z0-9]/gi, '').slice(0, 6).toUpperCase()}`;

  const handleCopyCode = (code: string, tagId: string) => {
    if (!code) return;
    void navigator.clipboard.writeText(code);
    playTactileFeedback('success');
    setCopiedCodeId(tagId);
    setTimeout(() => {
      setCopiedCodeId((prev) => (prev === tagId ? null : prev));
    }, 2000);
  };

  const handleSaveScheduledTitle = (id: string) => {
    const cleanTitle = editingScheduledTitle.trim();
    if (!cleanTitle || !socketRef.current) {
      setEditingScheduledId(null);
      return;
    }
    socketRef.current.emit('eduflow:update-scheduled-meeting', { id, title: cleanTitle });
    setScheduledMeetings((prev) => prev.map((m) => (m.id === id ? { ...m, title: cleanTitle } : m)));
    setEditingScheduledId(null);
    setEditingScheduledTitle('');
  };

  const joinMeetingRoom = (targetCode?: string) => {
    if (!socketRef.current) return;
    let raw = (targetCode ?? joinCodeInput).trim();
    if (raw.includes('eduflow=')) {
      try {
        const parsed = new URL(raw, window.location.origin);
        raw = parsed.searchParams.get('eduflow') || raw;
      } catch {
        const match = raw.match(/eduflow=([A-Za-z0-9-]+)/i);
        if (match) raw = match[1];
      }
    }
    const cleanCode = raw.toUpperCase().replace(/[^A-Z0-9-\s]/g, '').trim();
    if (cleanCode.replace(/\s+/g, '').length < 4) {
      setMeetingError('Vui lòng nhập mã lớp hợp lệ (tối thiểu 4 ký tự).');
      return;
    }
    setMeetingError(null);
    triggerLogoSplash('Đang kết nối EduFlow Meet...', 950);
    socketRef.current.emit('eduflow:join-room', {
      roomId: cleanCode,
      micOn,
      camOn,
      user: {
        id: clientSessionId,
        name: studentProfile?.name || 'Học sinh',
        avatar: studentProfile?.avatar
      }
    });
  };

  const restoreMinimizedMeet = () => {
    triggerLogoSplash('Đang quay lại EduFlow Meet...', 750);
    setIsCallMinimized(false);
  };

  const handleStartMeetFromSpace = () => {
    if (!selectedSpace) return;
    const spaceRoomCode = getSpaceRoomCode(selectedSpace.id);
    if (activeRoom?.roomId === spaceRoomCode) {
      restoreMinimizedMeet();
      return;
    }
    const existing = publicRooms.find((r) => r.roomId === spaceRoomCode);
    if (existing) {
      joinMeetingRoom(spaceRoomCode);
    } else {
      startMeetingRoom({
        roomId: spaceRoomCode,
        title: selectedSpace.name,
        subject: 'Tổng hợp',
        isPublic: true,
        spaceId: selectedSpace.id
      });
    }
  };

  const handleScheduleMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMeetingTitle.trim() || !socketRef.current) return;
    socketRef.current.emit('eduflow:schedule-meeting', {
      title: newMeetingTitle.trim(),
      subject: newMeetingSubject,
      date: scheduleDate,
      time: scheduleTime,
      durationMins: scheduleDuration,
      hostName: studentProfile?.name || 'Học sinh',
      spaceId: selectedSpace?.id || 'WELCOME'
    });

    if (syncToCalendar && onScheduleToCalendar) {
      const [hh, mm] = scheduleTime.split(':').map((n) => parseInt(n, 10) || 0);
      onScheduleToCalendar({
        id: Date.now(),
        t: `EduFlow: ${newMeetingTitle.trim()}`,
        type: 'class',
        date: scheduleDate,
        h: hh + mm / 60,
        d: Math.max(0.5, Number((scheduleDuration / 60).toFixed(2))),
        room: `EduFlow · ${newMeetingSubject}`
      });
    }

    setNewMeetingTitle('');
    setMeetingModalMode('none');
  };

  // --- CALL HANDLERS ---
  const handleStartCall = async (targetUser: EduFlowOnlineUser | null, callType: 'audio' | 'video', manualInput?: string) => {
    const query = (manualInput ?? callSearchQuery).trim();
    const callCode = `CALL-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (callType === 'video' && !camOn) {
      const stream = await acquireMedia(true, true, selectedVideoId || undefined, selectedAudioId || undefined);
      if (stream) {
        setCamOn(Boolean(stream.getVideoTracks().length));
        setMicOn(Boolean(stream.getAudioTracks().length));
      }
    } else if (!micOn) {
      const stream = await acquireMedia(false, true, selectedVideoId || undefined, selectedAudioId || undefined);
      if (stream) {
        setMicOn(Boolean(stream.getAudioTracks().length));
      }
    }

    if (targetUser) {
      appendCallLog({
        id: `call_${Date.now()}`,
        peerName: targetUser.name,
        peerSocketId: targetUser.socketId,
        callType,
        direction: 'outgoing',
        roomId: callCode,
        timestamp: nowLabel
      });

      startMeetingRoom({
        roomId: callCode,
        title: `Cuộc gọi với ${targetUser.name}`,
        subject: callType === 'video' ? 'Video Call' : 'Voice Call',
        isPublic: false
      });

      socketRef.current?.emit('eduflow:call-invite', {
        toSocketId: targetUser.socketId,
        callType,
        roomId: callCode,
        caller: {
          name: studentProfile?.name || 'Học sinh',
          avatar: studentProfile?.avatar
        }
      });
      return;
    }

    // Check if query matches an online user by name
    const matchedUser = onlineUsers.find(
      (u) => u.socketId !== selfSocketId && u.name.toLowerCase().includes(query.toLowerCase())
    );
    if (matchedUser) {
      void handleStartCall(matchedUser, callType);
      return;
    }

    // Or if query looks like a room code / meeting ID, join it
    if (query.length >= 4) {
      appendCallLog({
        id: `call_${Date.now()}`,
        peerName: `Phòng ${query.toUpperCase()}`,
        callType,
        direction: 'outgoing',
        roomId: query.toUpperCase(),
        timestamp: nowLabel
      });
      joinMeetingRoom(query);
    } else {
      setMediaNotice('Nhập tên bạn học đang trực tuyến hoặc mã phòng (tối thiểu 4 ký tự) để bắt đầu cuộc gọi.');
    }
  };

  const handleRespondIncomingCall = async (accept: boolean) => {
    if (!incomingCall || !socketRef.current) return;
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    socketRef.current.emit('eduflow:call-respond', {
      toSocketId: incomingCall.fromSocketId,
      roomId: incomingCall.roomId,
      accepted: accept,
      responderName: studentProfile?.name || 'Học sinh'
    });

    if (accept) {
      appendCallLog({
        id: `call_${Date.now()}`,
        peerName: incomingCall.caller.name,
        peerSocketId: incomingCall.fromSocketId,
        callType: incomingCall.callType,
        direction: 'incoming',
        roomId: incomingCall.roomId,
        timestamp: nowLabel
      });
      if (incomingCall.callType === 'video') {
        const s = await acquireMedia(true, true);
        if (s) {
          setCamOn(Boolean(s.getVideoTracks().length));
          setMicOn(Boolean(s.getAudioTracks().length));
        }
      } else {
        const s = await acquireMedia(false, true);
        if (s) setMicOn(Boolean(s.getAudioTracks().length));
      }
      joinMeetingRoom(incomingCall.roomId);
    } else {
      appendCallLog({
        id: `call_${Date.now()}`,
        peerName: incomingCall.caller.name,
        peerSocketId: incomingCall.fromSocketId,
        callType: incomingCall.callType,
        direction: 'missed',
        roomId: incomingCall.roomId,
        timestamp: nowLabel
      });
    }
    setIncomingCall(null);
  };

  // --- ACTIVE ROOM MEDIA CONTROLS ---
  const selfUser = useMemo(
    () => activeRoom?.users.find((u) => u.socketId === selfSocketId) || null,
    [activeRoom, selfSocketId]
  );
  const isHost = selfUser?.role === 'host';
  const canDraw = Boolean(isHost || activeRoom?.allowStudentDraw);

  const handleToggleCam = async () => {
    if (camOn) {
      if (localStreamRef.current && !isScreenSharing) {
        localStreamRef.current.getVideoTracks().forEach((t) => {
          t.enabled = false;
        });
      }
      setCamOn(false);
      if (activeRoom) {
        socketRef.current?.emit('eduflow:media-update', { roomId: activeRoom.roomId, camOn: false });
      }
      return;
    }

    const existingVideoTrack = localStreamRef.current?.getVideoTracks()[0];
    if (existingVideoTrack && existingVideoTrack.readyState === 'live' && !isScreenSharing) {
      existingVideoTrack.enabled = true;
      setCamOn(true);
      if (activeRoom) {
        socketRef.current?.emit('eduflow:media-update', { roomId: activeRoom.roomId, camOn: true });
      }
    } else {
      const stream = await acquireMedia(true, micOn, selectedVideoId || undefined, selectedAudioId || undefined);
      const nextCam = Boolean(stream?.getVideoTracks().length);
      setCamOn(nextCam);
      if (activeRoom) {
        socketRef.current?.emit('eduflow:media-update', { roomId: activeRoom.roomId, camOn: nextCam });
      }
    }
  };

  const handleToggleMic = async () => {
    if (micOn) {
      if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach((t) => {
          t.enabled = false;
        });
      }
      setMicOn(false);
      if (activeRoom) {
        socketRef.current?.emit('eduflow:media-update', { roomId: activeRoom.roomId, micOn: false });
      }
      return;
    }

    const existingAudioTrack = localStreamRef.current?.getAudioTracks()[0];
    if (existingAudioTrack && existingAudioTrack.readyState === 'live') {
      existingAudioTrack.enabled = true;
      setMicOn(true);
      if (activeRoom) {
        socketRef.current?.emit('eduflow:media-update', { roomId: activeRoom.roomId, micOn: true });
      }
    } else {
      const stream = await acquireMedia(camOn, true, selectedVideoId || undefined, selectedAudioId || undefined);
      const nextMic = Boolean(stream?.getAudioTracks().length);
      setMicOn(nextMic);
      if (activeRoom) {
        socketRef.current?.emit('eduflow:media-update', { roomId: activeRoom.roomId, micOn: nextMic });
      }
    }
  };

  const attachScreenStreamToRoom = useCallback(
    (screenStream: MediaStream, targetRoomId?: string) => {
      const screenTrack = screenStream.getVideoTracks()[0];
      if (!screenTrack) return;

      if (localStreamRef.current && localStreamRef.current !== screenStream) {
        cameraStreamBackupRef.current = localStreamRef.current;
      }

      const combinedTracks: MediaStreamTrack[] = [screenTrack];
      const screenAudio = screenStream.getAudioTracks()[0];
      const existingAudio = localStreamRef.current?.getAudioTracks()[0];
      if (screenAudio && screenAudio.readyState === 'live') {
        combinedTracks.push(screenAudio);
      } else if (existingAudio && existingAudio.readyState === 'live') {
        combinedTracks.push(existingAudio);
      }

      const combined = new MediaStream(combinedTracks);
      localStreamRef.current = combined;
      setLocalStream(combined);
      setIsScreenSharing(true);
      setStageMode('presentation');
      setPinnedSocketId(selfSocketId);
      setScreenPreviewStream(null);

      Object.values(peerConnectionsRef.current).forEach((pc: RTCPeerConnection) => {
        const videoSender = pc.getSenders().find((s) => s.track?.kind === 'video');
        if (videoSender) {
          void videoSender.replaceTrack(screenTrack);
        } else {
          pc.addTrack(screenTrack, combined);
        }
        if (screenAudio && screenAudio.readyState === 'live') {
          const audioSender = pc.getSenders().find((s) => s.track?.kind === 'audio');
          if (!audioSender) {
            pc.addTrack(screenAudio, combined);
          }
        }
      });

      const rId = targetRoomId || activeRoom?.roomId;
      if (rId) {
        socketRef.current?.emit('eduflow:media-update', {
          roomId: rId,
          screenSharing: true
        });
      }

      screenTrack.onended = () => {
        setIsScreenSharing(false);
        const currentRId = targetRoomId || activeRoom?.roomId;
        if (currentRId) {
          socketRef.current?.emit('eduflow:media-update', {
            roomId: currentRId,
            screenSharing: false
          });
        }
        if (cameraStreamBackupRef.current) {
          localStreamRef.current = cameraStreamBackupRef.current;
          setLocalStream(cameraStreamBackupRef.current);
          const camTrack = cameraStreamBackupRef.current.getVideoTracks()[0];
          if (camTrack) {
            Object.values(peerConnectionsRef.current).forEach((pc: RTCPeerConnection) => {
              const vs = pc.getSenders().find((s) => s.track?.kind === 'video');
              if (vs) void vs.replaceTrack(camTrack);
            });
          }
          cameraStreamBackupRef.current = null;
        } else {
          localStreamRef.current = null;
          setLocalStream(null);
        }
      };
    },
    [activeRoom?.roomId, selfSocketId]
  );

  const handleToggleScreenShare = async () => {
    if (!activeRoom) return;

    if (isScreenSharing) {
      if (localStreamRef.current) {
        localStreamRef.current.getVideoTracks().forEach((t) => t.stop());
      }
      setIsScreenSharing(false);
      socketRef.current?.emit('eduflow:media-update', {
        roomId: activeRoom.roomId,
        screenSharing: false
      });

      if (cameraStreamBackupRef.current) {
        localStreamRef.current = cameraStreamBackupRef.current;
        setLocalStream(cameraStreamBackupRef.current);
        cameraStreamBackupRef.current = null;
      } else if (camOn || micOn) {
        await acquireMedia(camOn, micOn, selectedVideoId || undefined, selectedAudioId || undefined);
      } else {
        localStreamRef.current = null;
        setLocalStream(null);
      }
      return;
    }

    if (!navigator.mediaDevices?.getDisplayMedia) {
      setMediaNotice('Trình duyệt hiện tại không hỗ trợ chia sẻ màn hình trực tiếp. Hãy dùng Trình chiếu Slide hoặc Bảng trắng.');
      setMeetingModalMode('screenshare');
      setScreenShareModalTab('slides');
      return;
    }

    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30 } },
        audio: shareSystemAudio
      });
      attachScreenStreamToRoom(screenStream, activeRoom.roomId);
      setMediaNotice(null);
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('policy') || msg.toLowerCase().includes('display-capture') || window.self !== window.top) {
        setMediaNotice('Khung xem trước (iframe) đang chặn chia sẻ màn hình. Bạn có thể mở Tab mới hoặc chọn Trình chiếu Slide trực tiếp.');
        setMeetingModalMode('screenshare');
        setScreenShareModalTab('slides');
      } else if (err?.name !== 'NotAllowedError' && err?.name !== 'AbortError') {
        setMediaNotice('Không thể chia sẻ màn hình lúc này.');
      }
    }
  };

  const handleCaptureScreenPreview = async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setMediaNotice('Trình duyệt không hỗ trợ chia sẻ màn hình. Bạn có thể chuyển sang tab Trình chiếu Slide.');
      return;
    }
    try {
      if (screenPreviewStream) {
        screenPreviewStream.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30 } },
        audio: shareSystemAudio
      });
      setMediaNotice(null);
      setScreenPreviewStream(stream);
      const track = stream.getVideoTracks()[0];
      if (track) {
        track.onended = () => setScreenPreviewStream(null);
      }
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('policy') || msg.toLowerCase().includes('display-capture') || window.self !== window.top) {
        setMediaNotice('Trình duyệt đang chạy trong khung nhúng nên không cấp quyền chụp màn hình. Hãy mở ở Tab mới hoặc dùng tab Trình chiếu Slide.');
      } else if (err?.name !== 'NotAllowedError' && err?.name !== 'AbortError') {
        setMediaNotice('Không thể chọn nguồn chia sẻ màn hình.');
      }
    }
  };

  const handleCloseScreenShareModal = () => {
    if (screenPreviewStream) {
      screenPreviewStream.getTracks().forEach((t) => t.stop());
      setScreenPreviewStream(null);
    }
    setMeetingModalMode('none');
  };

  const handleLaunchScreenShareMeeting = async () => {
    let streamToUse = screenPreviewStream;
    if (!streamToUse) {
      if (!navigator.mediaDevices?.getDisplayMedia) {
        setMediaNotice('Trình duyệt không hỗ trợ chụp màn hình. Vui lòng chuyển sang tab Trình chiếu Slide.');
        return;
      }
      try {
        streamToUse = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: { ideal: 30 } },
          audio: shareSystemAudio
        });
      } catch (err: any) {
        const msg = String(err?.message || '');
        if (msg.toLowerCase().includes('policy') || msg.toLowerCase().includes('display-capture') || window.self !== window.top) {
          setMediaNotice('Khung nhúng (iframe) đang chặn quyền chia sẻ màn hình. Hãy mở Tab mới hoặc trình chiếu Slide trực tiếp.');
        } else if (err?.name !== 'NotAllowedError' && err?.name !== 'AbortError') {
          setMediaNotice('Không thể bắt đầu chia sẻ màn hình.');
        }
        return;
      }
    }

    if (activeRoom) {
      attachScreenStreamToRoom(streamToUse, activeRoom.roomId);
      setMeetingModalMode('none');
    } else {
      attachScreenStreamToRoom(streamToUse);
      startMeetingRoom({
        title: newMeetingTitle.trim() || `Bài giảng trực tiếp · ${newMeetingSubject}`,
        subject: newMeetingSubject,
        isPublic: newMeetingPublic,
        screenSharing: true
      });
    }
  };

  const handleUploadSlideImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingSlides(true);
    setMediaNotice(null);

    const addedSlides: EduFlowSlide[] = [];
    for (const file of files.slice(0, 20)) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || '').split(',')[1] || '');
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const res = await fetch('/api/upload-assignment-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: file.name, mimeType: file.type, fileBase64: base64 })
        });
        const data = await res.json();
        if (data?.success && data.fileUrl) {
          addedSlides.push({
            id: `slide_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title: file.name.replace(/\.[^.]+$/, ''),
            imageUrl: data.fileUrl
          });
        }
      } catch {
        // ignore single file error
      }
    }

    if (addedSlides.length > 0) {
      setDraftSlides((prev) => [...prev, ...addedSlides]);
    } else {
      setMediaNotice('Vui lòng chọn tệp hình ảnh slide (PNG, JPG, WEBP).');
    }
    setUploadingSlides(false);
    e.target.value = '';
  };

  const handleAddDraftSlide = () => {
    if (!newSlideTitle.trim() && !newSlideContent.trim()) return;
    setDraftSlides((prev) => [
      ...prev,
      {
        id: `slide_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: newSlideTitle.trim() || `Slide ${prev.length + 1}`,
        content: newSlideContent.trim()
      }
    ]);
    setNewSlideTitle('');
    setNewSlideContent('');
  };

  const handleLoadSampleLectureSlides = () => {
    setDraftDeckTitle(`Bài giảng ${newMeetingSubject}`);
    setDraftSlides([
      {
        id: `slide_sample_1_${Date.now()}`,
        title: `Chuyên đề ${newMeetingSubject} · Mục tiêu bài học`,
        content:
          '1. Nắm vững khái niệm cốt lõi và bản chất kiến thức\n2. Phân tích ví dụ minh họa từng bước\n3. Luyện tập bài toán thực tế & hỏi đáp trực tiếp'
      },
      {
        id: `slide_sample_2_${Date.now()}`,
        title: 'Nội dung trọng tâm & Phương pháp giải',
        content:
          '• Bước 1: Đọc kỹ dữ kiện và xác định yêu cầu đề bài\n• Bước 2: Thiết lập mô hình hoặc công thức liên quan\n• Bước 3: Kiểm tra lại điều kiện biên và kết luận'
      },
      {
        id: `slide_sample_3_${Date.now()}`,
        title: 'Thảo luận nhóm & Kiểm tra nhanh',
        content:
          'Học sinh giơ tay phát biểu hoặc trả lời trong ô chat & bảng bình chọn trực tiếp!'
      }
    ]);
  };

  const handleLaunchSlidePresentation = () => {
    if (draftSlides.length === 0) return;
    const deck: EduFlowSlideDeck = {
      title: draftDeckTitle.trim() || 'Bài giảng trình chiếu',
      presenterId: clientSessionId,
      presenterName: studentProfile?.name || 'Người hướng dẫn',
      currentIndex: 0,
      slides: draftSlides
    };

    if (activeRoom) {
      socketRef.current?.emit('eduflow:slides-update', {
        roomId: activeRoom.roomId,
        slideDeck: deck
      });
      setStageMode('presentation');
      setMeetingModalMode('none');
    } else {
      startMeetingRoom({
        title: newMeetingTitle.trim() || deck.title,
        subject: newMeetingSubject,
        isPublic: newMeetingPublic,
        slideDeck: deck
      });
    }
  };

  const handleNavigateSlide = (nextIndex: number) => {
    if (!activeRoom?.slideDeck) return;
    socketRef.current?.emit('eduflow:slides-update', {
      roomId: activeRoom.roomId,
      currentIndex: nextIndex
    });
  };

  const handleStopSlidePresentation = () => {
    if (!activeRoom) return;
    socketRef.current?.emit('eduflow:slides-update', {
      roomId: activeRoom.roomId,
      slideDeck: null
    });
    if (!isScreenSharing) {
      setStageMode('gallery');
    }
  };

  const handleToggleHand = () => {
    if (!activeRoom) return;
    const next = !handRaised;
    setHandRaised(next);
    socketRef.current?.emit('eduflow:media-update', {
      roomId: activeRoom.roomId,
      handRaised: next
    });
  };

  const handleMinimizeClassroom = async () => {
    setShowLayoutPopover(false);
    setShowMeetingInfoPopover(false);
    setShowLeaveMenu(false);
    setIsFullScreenView(false);
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
    if (activeRoom?.spaceId) {
      setSelectedSpaceId(activeRoom.spaceId);
    }
    setSpaceSubTab('messages');
    setIsCallMinimized(true);
    setActiveSection('messaging');
  };

  const handleLeaveClassroom = (endForAll = false) => {
    const prevRoom = activeRoom;
    const wasMinimized = isCallMinimized;
    if (endForAll && prevRoom && isHost) {
      socketRef.current?.emit('eduflow:host-action', {
        roomId: prevRoom.roomId,
        action: 'end-class'
      });
    } else {
      socketRef.current?.emit('eduflow:leave-room');
    }
    closeAllPeerConnections();
    if (isScreenSharing && localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
      setLocalStream(null);
      setIsScreenSharing(false);
    }
    setIsCallMinimized(false);
    setActiveRoom(null);
    setShowBreakoutModal(false);
    setActiveBroadcastNotice(null);
    setChatScope('main');
    setShowLeaveMenu(false);
    setHandRaised(false);
    setStageMode('gallery');
    setPinnedSocketId(null);
    if (prevRoom?.spaceId) {
      setSelectedSpaceId(prevRoom.spaceId);
      setSpaceSubTab('messages');
      if (wasMinimized || prevRoom.roomId.startsWith('SP-')) {
        setActiveSection('messaging');
      }
    }
  };

  const handleSendRoomMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeRoom || !chatInput.trim() || !socketRef.current) return;
    const now = new Date();
    const targetGroupId =
      activeRoom.breakoutState?.isOpen && chatScope !== 'main' && activeRoom.breakoutState.groups.some((g) => g.id === chatScope)
        ? chatScope
        : null;
    const msg: EduFlowMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      senderId: clientSessionId,
      senderName: studentProfile?.name || 'Học sinh',
      senderAvatar: studentProfile?.avatar,
      text: chatInput.trim(),
      timestamp: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      type: 'chat'
    };

    if (targetGroupId) {
      setActiveRoom((prev) => {
        if (!prev || !prev.breakoutState) return prev;
        return {
          ...prev,
          breakoutState: {
            ...prev.breakoutState,
            groups: prev.breakoutState.groups.map((g) =>
              g.id === targetGroupId ? { ...g, messages: [...g.messages, msg] } : g
            )
          }
        };
      });
      socketRef.current.emit('eduflow:send-message', {
        roomId: activeRoom.roomId,
        message: msg,
        breakoutGroupId: targetGroupId
      });
    } else {
      setActiveRoom((prev) => (prev ? { ...prev, messages: [...prev.messages, msg] } : prev));
      socketRef.current.emit('eduflow:send-message', { roomId: activeRoom.roomId, message: msg });
    }
    setChatInput('');
  };

  // --- BREAKOUT ROOMS HANDLERS ---
  const buildDistributedBreakoutDraft = useCallback(
    (count: number, preserveNamesFrom?: Array<{ id: string; name: string; topic: string; memberIds: string[] }>) => {
      const safeCount = Math.max(1, Math.min(10, count));
      const nonHostUsers = (activeRoom?.users || []).filter((u) => u.role !== 'host');
      const groups: Array<{ id: string; name: string; topic: string; memberIds: string[] }> = Array.from(
        { length: safeCount },
        (_, idx) => {
          const prev = preserveNamesFrom?.[idx];
          return {
            id: prev?.id || `br_${idx + 1}`,
            name: prev?.name || `Nhóm ${idx + 1}`,
            topic: prev?.topic || '',
            memberIds: []
          };
        }
      );
      nonHostUsers.forEach((u, idx) => {
        groups[idx % safeCount].memberIds.push(u.id);
      });
      return groups;
    },
    [activeRoom?.users]
  );

  const openBreakoutModal = () => {
    if (!activeRoom) return;
    if (activeRoom.breakoutState && activeRoom.breakoutState.groups.length > 0) {
      setBreakoutDraftCount(activeRoom.breakoutState.groups.length);
      setBreakoutDurationMins(activeRoom.breakoutState.durationMins ?? 10);
      setBreakoutAllowSelfSelect(Boolean(activeRoom.breakoutState.allowSelfSelect));
      setBreakoutDraftGroups(
        activeRoom.breakoutState.groups.map((g) => ({
          id: g.id,
          name: g.name,
          topic: g.topic || '',
          memberIds: [...g.memberIds]
        }))
      );
    } else {
      const initialCount = 2;
      setBreakoutDraftCount(initialCount);
      setBreakoutDurationMins(10);
      setBreakoutAllowSelfSelect(true);
      setBreakoutDraftGroups(buildDistributedBreakoutDraft(initialCount));
    }
    setShowBreakoutModal(true);
  };

  const handleResizeDraftBreakoutGroups = (nextCount: number) => {
    const safeCount = Math.max(1, Math.min(10, nextCount));
    setBreakoutDraftCount(safeCount);
    setBreakoutDraftGroups((prev) => buildDistributedBreakoutDraft(safeCount, prev));
  };

  const handleShuffleDraftBreakoutGroups = () => {
    if (!activeRoom) return;
    const nonHostUsers = activeRoom.users.filter((u) => u.role !== 'host');
    const shuffled = [...nonHostUsers].sort(() => Math.random() - 0.5);
    setBreakoutDraftGroups((prev) => {
      const base = prev.length > 0 ? prev.map((g) => ({ ...g, memberIds: [] as string[] })) : buildDistributedBreakoutDraft(breakoutDraftCount);
      shuffled.forEach((u, idx) => {
        base[idx % base.length].memberIds.push(u.id);
      });
      return base;
    });
  };

  const handleAssignDraftMember = (userId: string, targetGroupId: string) => {
    if (activeRoom?.breakoutState?.isOpen) {
      socketRef.current?.emit('eduflow:breakout-move-user', {
        roomId: activeRoom.roomId,
        targetUserId: userId,
        targetGroupId: targetGroupId || null
      });
    }
    setBreakoutDraftGroups((prev) =>
      prev.map((g) => {
        const cleaned = g.memberIds.filter((id) => id !== userId);
        if (targetGroupId && g.id === targetGroupId) {
          return { ...g, memberIds: [...cleaned, userId] };
        }
        return { ...g, memberIds: cleaned };
      })
    );
  };

  const handleSaveBreakoutConfig = (openImmediately: boolean) => {
    if (!activeRoom || !socketRef.current || breakoutDraftGroups.length === 0) return;
    socketRef.current.emit('eduflow:breakout-configure', {
      roomId: activeRoom.roomId,
      groups: breakoutDraftGroups,
      durationMins: breakoutDurationMins,
      allowSelfSelect: breakoutAllowSelfSelect,
      openImmediately
    });
    if (openImmediately) {
      setShowBreakoutModal(false);
    }
  };

  const handleCloseBreakoutRooms = () => {
    if (!activeRoom || !socketRef.current) return;
    socketRef.current.emit('eduflow:breakout-close', { roomId: activeRoom.roomId });
    setShowBreakoutModal(false);
  };

  const handleEnterBreakoutGroup = (groupId: string) => {
    if (!activeRoom || !socketRef.current) return;
    socketRef.current.emit('eduflow:breakout-enter', { roomId: activeRoom.roomId, groupId });
    setChatScope(groupId);
    setDrawerTab('chat');
    setIsDrawerOpen(true);
    setShowBreakoutModal(false);
  };

  const handleLeaveBreakoutGroup = () => {
    if (!activeRoom || !socketRef.current) return;
    socketRef.current.emit('eduflow:breakout-leave', { roomId: activeRoom.roomId });
    setChatScope('main');
  };

  const handleSendBreakoutBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !socketRef.current || !breakoutBroadcastInput.trim()) return;
    socketRef.current.emit('eduflow:breakout-broadcast', {
      roomId: activeRoom.roomId,
      text: breakoutBroadcastInput.trim()
    });
    setBreakoutBroadcastInput('');
  };

  const handleRequestBreakoutHelp = () => {
    if (!activeRoom || !socketRef.current || !selfUser?.currentBreakoutId) return;
    socketRef.current.emit('eduflow:breakout-help', {
      roomId: activeRoom.roomId,
      groupId: selfUser.currentBreakoutId
    });
  };

  const handleSendReaction = (emoji: string) => {
    if (!activeRoom || !socketRef.current) return;
    socketRef.current.emit('eduflow:reaction', {
      roomId: activeRoom.roomId,
      emoji,
      senderName: studentProfile?.name || 'Học sinh'
    });
    setShowReactionPicker(false);
  };

  const getMeetingJoinUrl = () => {
    if (!activeRoom) return window.location.href;
    const url = new URL(window.location.href);
    url.searchParams.set('eduflow', activeRoom.roomId);
    return url.toString();
  };

  const getVideoSystemUri = () => {
    if (!activeRoom) return '';
    const cleanNum = (activeRoom.meetingNumber || activeRoom.roomId).replace(/\s+/g, '');
    return `${cleanNum.toLowerCase()}@meet.eduflow.vn`;
  };

  const handleCopy = (type: 'code' | 'link' | 'notes' | 'info' | 'number' | 'hostkey' | 'sip') => {
    if (!activeRoom) return;
    let text = activeRoom.roomId;
    if (type === 'link') {
      text = getMeetingJoinUrl();
    } else if (type === 'notes') {
      text = activeRoom.sharedNotes || '';
    } else if (type === 'number') {
      text = activeRoom.meetingNumber || activeRoom.roomId;
    } else if (type === 'hostkey') {
      text = activeRoom.hostKey || '—';
    } else if (type === 'sip') {
      text = getVideoSystemUri();
    } else if (type === 'info') {
      text = [
        `${activeRoom.title}`,
        `Host: ${activeRoom.hostName}`,
        `Meeting link: ${getMeetingJoinUrl()}`,
        `Meeting number: ${activeRoom.meetingNumber || activeRoom.roomId}`,
        `Host key: ${activeRoom.hostKey || '—'}`,
        `Join by video system: ${getVideoSystemUri()}`
      ].join('\n');
    }
    void navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleToggleFullScreenView = async () => {
    const next = !isFullScreenView;
    setIsFullScreenView(next);
    try {
      if (next && classroomContainerRef.current?.requestFullscreen && !document.fullscreenElement) {
        await classroomContainerRef.current.requestFullscreen();
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback uses fixed inset-0 expanded view via isFullScreenView state
    }
  };

  const handleUseMicAndCamBanner = async () => {
    const stream = await acquireMedia(true, true, selectedVideoId || undefined, selectedAudioId || undefined);
    if (stream) {
      const hasMic = stream.getAudioTracks().length > 0;
      const hasCam = stream.getVideoTracks().length > 0;
      setMicOn(hasMic);
      setCamOn(hasCam);
      setDismissedMicCamBanner(true);
      if (activeRoom) {
        socketRef.current?.emit('eduflow:media-update', {
          roomId: activeRoom.roomId,
          micOn: hasMic,
          camOn: hasCam
        });
      }
    }
  };

  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !pollQuestion.trim()) return;
    const valid = pollOptionsInput.map((o) => o.trim()).filter(Boolean);
    if (valid.length < 2) return;
    socketRef.current?.emit('eduflow:poll-create', {
      roomId: activeRoom.roomId,
      question: pollQuestion.trim(),
      options: valid
    });
    setPollQuestion('');
    setShowPollForm(false);
  };

  const handleVotePoll = (optionId: string) => {
    if (!activeRoom) return;
    socketRef.current?.emit('eduflow:poll-vote', {
      roomId: activeRoom.roomId,
      optionId
    });
  };

  // --- WHITEBOARD RENDERING ---
  const drawStrokeOnCtx = useCallback(
    (ctx: CanvasRenderingContext2D, stroke: EduFlowStroke, w: number, h: number, boardTheme: 'light' | 'chalk') => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (stroke.tool === 'eraser') {
        ctx.strokeStyle = boardTheme === 'chalk' ? '#0f3b2e' : '#f8fafc';
        ctx.lineWidth = stroke.size * 3.2;
      } else if (stroke.tool === 'highlighter') {
        ctx.globalAlpha = 0.32;
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.size * 3.5;
      } else {
        ctx.strokeStyle = stroke.color;
        ctx.fillStyle = stroke.color;
        ctx.lineWidth = stroke.size;
      }

      if ((stroke.tool === 'pen' || stroke.tool === 'highlighter' || stroke.tool === 'eraser') && stroke.points && stroke.points.length > 0) {
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x * w, stroke.points[0].y * h);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x * w, stroke.points[i].y * h);
        }
        if (stroke.points.length === 1) {
          ctx.lineTo(stroke.points[0].x * w + 0.5, stroke.points[0].y * h + 0.5);
        }
        ctx.stroke();
      } else if (stroke.tool === 'line' && stroke.start && stroke.end) {
        ctx.beginPath();
        ctx.moveTo(stroke.start.x * w, stroke.start.y * h);
        ctx.lineTo(stroke.end.x * w, stroke.end.y * h);
        ctx.stroke();
      } else if (stroke.tool === 'rect' && stroke.start && stroke.end) {
        const rx = stroke.start.x * w;
        const ry = stroke.start.y * h;
        const rw = (stroke.end.x - stroke.start.x) * w;
        const rh = (stroke.end.y - stroke.start.y) * h;
        ctx.strokeRect(rx, ry, rw, rh);
      } else if (stroke.tool === 'circle' && stroke.start && stroke.end) {
        const cx = ((stroke.start.x + stroke.end.x) / 2) * w;
        const cy = ((stroke.start.y + stroke.end.y) / 2) * h;
        const rx = Math.abs(stroke.end.x - stroke.start.x) * w * 0.5;
        const ry = Math.abs(stroke.end.y - stroke.start.y) * h * 0.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(2, rx), Math.max(2, ry), 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (stroke.tool === 'text' && stroke.start && stroke.text) {
        const fontSize = Math.max(16, stroke.size * 4.5);
        ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(stroke.text, stroke.start.x * w, stroke.start.y * h);
      }

      ctx.restore();
    },
    []
  );

  const renderCanvas = useCallback(
    (previewStroke?: EduFlowStroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = wbTheme === 'chalk' ? '#0f3b2e' : '#f8fafc';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = wbTheme === 'chalk' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
      const step = 32;
      for (let gx = step; gx < w; gx += step) {
        for (let gy = step; gy < h; gy += step) {
          ctx.fillRect(gx, gy, 1.5, 1.5);
        }
      }

      strokes.forEach((s) => drawStrokeOnCtx(ctx, s, w, h, wbTheme));
      if (previewStroke) {
        drawStrokeOnCtx(ctx, previewStroke, w, h, wbTheme);
      }
    },
    [strokes, wbTheme, drawStrokeOnCtx]
  );

  useEffect(() => {
    if (stageMode === 'whiteboard') {
      renderCanvas(drawingRef.current);
    }
  }, [stageMode, renderCanvas]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDraw || !activeRoom) return;
    const pt = getNormalizedPoint(e);

    if (wbTool === 'text') {
      setTextDraft({ x: pt.x, y: pt.y, value: '' });
      return;
    }

    isPointerDownRef.current = true;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);

    const effectiveColor =
      wbTheme === 'chalk' && wbColor === '#0f172a'
        ? '#f8fafc'
        : wbTheme === 'light' && wbColor === '#f8fafc'
        ? '#0f172a'
        : wbColor;

    const stroke: EduFlowStroke = {
      id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      authorId: clientSessionId,
      tool: wbTool,
      color: effectiveColor,
      size: wbSize,
      ...(wbTool === 'pen' || wbTool === 'highlighter' || wbTool === 'eraser'
        ? { points: [pt] }
        : { start: pt, end: pt })
    };
    drawingRef.current = stroke;
    renderCanvas(stroke);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPointerDownRef.current || !drawingRef.current) return;
    const pt = getNormalizedPoint(e);
    const current = drawingRef.current;
    if (current.points) {
      current.points.push(pt);
    } else {
      current.end = pt;
    }
    renderCanvas(current);
  };

  const handleCanvasPointerUp = () => {
    if (!isPointerDownRef.current || !drawingRef.current || !activeRoom) return;
    isPointerDownRef.current = false;
    const finished = drawingRef.current;
    drawingRef.current = null;
    setStrokes((prev) => [...prev, finished]);
    socketRef.current?.emit('eduflow:wb-stroke', {
      roomId: activeRoom.roomId,
      stroke: finished
    });
  };

  const commitTextDraft = () => {
    if (!textDraft || !textDraft.value.trim() || !activeRoom || !canDraw) {
      setTextDraft(null);
      return;
    }
    const effectiveColor =
      wbTheme === 'chalk' && wbColor === '#0f172a'
        ? '#f8fafc'
        : wbTheme === 'light' && wbColor === '#f8fafc'
        ? '#0f172a'
        : wbColor;
    const stroke: EduFlowStroke = {
      id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      authorId: clientSessionId,
      tool: 'text',
      color: effectiveColor,
      size: wbSize,
      start: { x: textDraft.x, y: textDraft.y },
      text: textDraft.value.trim()
    };
    setStrokes((prev) => [...prev, stroke]);
    socketRef.current?.emit('eduflow:wb-stroke', {
      roomId: activeRoom.roomId,
      stroke
    });
    setTextDraft(null);
  };

  const handleDownloadBoard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `eduflow-board-${activeRoom?.roomId || 'note'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (!isOpen && !isView) return null;

  const breakoutState = activeRoom?.breakoutState || null;
  const isBreakoutActive = Boolean(breakoutState?.isOpen);
  const myCurrentBreakoutId = isBreakoutActive ? (selfUser?.currentBreakoutId || null) : null;
  const activeBreakoutGroup = isBreakoutActive && myCurrentBreakoutId
    ? breakoutState?.groups.find((g) => g.id === myCurrentBreakoutId) || null
    : null;
  const myAssignedBreakoutGroup = isBreakoutActive
    ? breakoutState?.groups.find((g) => g.memberIds.includes(clientSessionId)) || null
    : null;

  const stageUsers = activeRoom
    ? isBreakoutActive
      ? activeRoom.users.filter((u) => (u.currentBreakoutId || null) === myCurrentBreakoutId)
      : activeRoom.users
    : [];

  const sortedParticipants = [...stageUsers].sort((a, b) => {
    if (a.role === 'host' && b.role !== 'host') return -1;
    if (b.role === 'host' && a.role !== 'host') return 1;
    if (a.handRaised && !b.handRaised) return -1;
    if (b.handRaised && !a.handRaised) return 1;
    return a.joinedAt - b.joinedAt;
  });

  const allSortedParticipants = activeRoom
    ? [...activeRoom.users].sort((a, b) => {
        if (a.role === 'host' && b.role !== 'host') return -1;
        if (b.role === 'host' && a.role !== 'host') return 1;
        if (a.handRaised && !b.handRaised) return -1;
        if (b.handRaised && !a.handRaised) return 1;
        return a.joinedAt - b.joinedAt;
      })
    : [];

  const raisedHandCount = activeRoom ? activeRoom.users.filter((u) => u.handRaised).length : 0;

  const focalUser =
    stageUsers.find((u) => u.screenSharing) ||
    stageUsers.find((u) => u.socketId === pinnedSocketId) ||
    stageUsers.find((u) => u.role === 'host') ||
    stageUsers[0] ||
    null;

  const getGalleryGridClass = (count: number) => {
    if (count <= 1) return 'grid-cols-1 max-w-4xl mx-auto w-full';
    if (count === 2) return 'grid-cols-1 md:grid-cols-2';
    if (count <= 4) return 'grid-cols-1 sm:grid-cols-2';
    if (count <= 6) return 'grid-cols-2 lg:grid-cols-3';
    return 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4';
  };

  const renderParticipantTile = (user: EduFlowParticipant, compact = false) => {
    const isMe = user.socketId === selfSocketId;
    const stream = isMe ? localStream : remoteStreams[user.socketId];
    const showVideo = isMe ? Boolean((camOn || isScreenSharing) && localStream) : Boolean((user.camOn || user.screenSharing) && stream);
    const isPinned = pinnedSocketId === user.socketId;

    return (
      <motion.div
        key={user.socketId}
        layout="position"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className={`eduflow-video-tile relative rounded-2xl overflow-hidden group ${
          compact ? 'w-44 h-28 shrink-0 border' : 'w-full h-full min-h-[200px] border'
        } ${
          user.handRaised
            ? 'border-amber-400/80 ring-2 ring-amber-400/30 shadow-[0_0_28px_rgba(251,191,36,0.22)]'
            : user.screenSharing
            ? 'border-cyan-400/80 ring-2 ring-cyan-400/30 shadow-[0_0_28px_rgba(34,211,238,0.25)]'
            : isMe
            ? 'border-cyan-400/25'
            : 'border-indigo-400/25'
        }`}
      >
        {showVideo ? (
          <RemoteVideoTile
            stream={stream || undefined}
            mirrored={isMe && !isScreenSharing}
            fit={user.screenSharing ? 'contain' : 'cover'}
            muted={isMe}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-4 relative overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(280px_circle_at_50%_40%,rgba(34,211,238,0.12),transparent_65%)]" />
            {!compact ? (
              <div className="relative flex flex-col items-center gap-3">
                <div className="p-1 rounded-full bg-gradient-to-br from-cyan-400/35 via-indigo-500/30 to-emerald-400/25 shadow-[0_0_26px_rgba(34,211,238,0.22)]">
                  <Avatar
                    src={user.avatar}
                    fallbackText={user.name || 'H'}
                    sizeClassName="w-16 h-16 sm:w-20 sm:h-20 rounded-full ring-2 ring-[#07142e]"
                    bgClassName="bg-gradient-to-br from-cyan-500/90 to-indigo-600/90"
                    textClassName="text-xl sm:text-2xl font-bold text-white font-['Outfit']"
                  />
                </div>
                <span className="font-['Outfit'] text-2xl sm:text-3xl font-semibold text-white tracking-tight text-center drop-shadow-[0_2px_10px_rgba(2,6,23,0.75)]">
                  {user.name}
                </span>
              </div>
            ) : (
              <Avatar
                src={user.avatar}
                fallbackText={user.name || 'H'}
                sizeClassName="w-11 h-11 rounded-full ring-2 ring-cyan-400/30"
                bgClassName="bg-gradient-to-br from-cyan-500 to-indigo-600"
                textClassName="text-sm font-bold text-white font-['Outfit']"
              />
            )}
          </div>
        )}

        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {user.role === 'host' && !compact && sortedParticipants.length > 1 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#040c1f]/85 text-amber-300 text-[10px] font-semibold backdrop-blur-md border border-amber-400/35">
              <Crown className="w-3 h-3" />
              <span>Chủ phòng</span>
            </span>
          )}
          {user.screenSharing && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r from-cyan-500 to-sky-600 text-white text-[10px] font-semibold backdrop-blur-md shadow-[0_0_12px_rgba(34,211,238,0.35)]">
              <Monitor className="w-3 h-3" />
              {!compact && <span>Đang trình chiếu</span>}
            </span>
          )}
        </div>

        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {user.handRaised && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-[10px] font-bold shadow-[0_0_14px_rgba(251,191,36,0.4)]">
              <Hand className="w-3 h-3" />
              {!compact && <span>Giơ tay</span>}
            </span>
          )}
          {sortedParticipants.length > 1 && (
            <motion.button
              type="button"
              data-sound="tap"
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                if (isPinned && stageMode === 'speaker') {
                  setPinnedSocketId(null);
                  setStageMode('gallery');
                  setMeetingLayout('grid');
                } else {
                  setPinnedSocketId(user.socketId);
                  setStageMode('speaker');
                  setMeetingLayout('stack');
                }
              }}
              title={isPinned ? 'Bỏ ghim' : 'Ghim lên màn hình chính'}
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-[#040c1f]/85 hover:bg-cyan-500/20 border border-cyan-400/25 text-slate-100 transition cursor-pointer"
            >
              <Pin className={`w-3.5 h-3.5 ${isPinned ? 'text-cyan-300 fill-current' : ''}`} />
            </motion.button>
          )}
        </div>

        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium max-w-full truncate transition-opacity ${
              autoHideNames && !showVideo && sortedParticipants.length === 1
                ? 'bg-transparent text-white'
                : autoHideNames
                ? 'bg-[#040c1f]/80 text-white opacity-0 group-hover:opacity-100 border border-cyan-400/20'
                : 'bg-[#040c1f]/80 backdrop-blur-md text-white border border-cyan-400/25 shadow-lg'
            }`}
          >
            {user.micOn ? (
              <Mic className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <MicOff className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            )}
            {(!autoHideNames || sortedParticipants.length > 1) && (
              <span className={`truncate ${autoHideNames ? 'hidden group-hover:inline' : ''}`}>
                {user.name} {isMe ? '(Bạn)' : ''}
              </span>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  // ============================================================================
  // ACTIVE CLASSROOM OVERLAY (When inside a live Meeting / Space Meet / Call)
  // ============================================================================
  if (activeRoom && !isCallMinimized) {
    const meetingLinkFull = getMeetingJoinUrl();
    const meetingNumberText = activeRoom.meetingNumber || activeRoom.roomId;
    const hostKeyText = activeRoom.hostKey || '—';
    const videoSystemText = getVideoSystemUri();

    return (
      <motion.div
        ref={classroomContainerRef}
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className={`${
          isFullScreenView
            ? 'fixed inset-0 z-[90] w-screen h-screen rounded-none'
            : 'w-full h-[calc(100vh-116px)] min-h-[640px] rounded-2xl'
        } eduflow-classroom-stage overflow-hidden flex flex-col text-slate-100 select-none font-['Plus_Jakarta_Sans']`}
      >
        <EduFlowLogoOverlay visible={logoSplash.visible} label={logoSplash.label} />
        {/* Top Classroom Bar */}
        <div className="eduflow-classroom-bar h-14 px-4 flex items-center justify-between gap-3 shrink-0 relative z-40">
          {/* Left: Back button (minimizes without ending call) + EduFlow brand mark */}
          <div className="flex items-center gap-2.5 min-w-0">
            <EduFlowAnimatedLogo size="xs" className="hidden sm:inline-flex" />
            <motion.button
              type="button"
              data-sound="nav"
              whileTap={{ scale: 0.95 }}
              onClick={() => void handleMinimizeClassroom()}
              title="Thu nhỏ cuộc gọi ra màn hình chính"
              className="eduflow-control-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-cyan-500/15 border border-cyan-400/25 hover:border-cyan-400/45 text-cyan-50 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-cyan-300" />
              <span>Back</span>
            </motion.button>
            <span
              title={socketConnected ? 'Kết nối ổn định' : 'Đang kết nối lại'}
              className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono font-medium text-cyan-200/85 tabular-nums"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${socketConnected ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-rose-400'}`} />
              <span>{formatDuration(elapsedSeconds)}</span>
            </span>
          </div>

          {/* Center: Meeting Title, Copyable Room Code & Compact Stage Mode Toggle */}
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 className="font-['Outfit'] text-sm sm:text-base font-bold text-white tracking-tight truncate max-w-[160px] sm:max-w-[260px]">
              {activeRoom.title}
            </h2>
            <motion.button
              type="button"
              data-sound="success"
              whileTap={{ scale: 0.95 }}
              onClick={() => handleCopyCode(activeRoom.roomId, 'active-room-code')}
              title="Sao chép mã lớp học để tham gia qua Join"
              className="eduflow-control-btn hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/30 text-[11px] font-mono font-semibold text-cyan-200 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <span>Mã: {activeRoom.roomId}</span>
              {copiedCodeId === 'active-room-code' ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : (
                <Copy className="w-3 h-3 text-cyan-300/80" />
              )}
            </motion.button>
            {isBreakoutActive && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-[11px] text-indigo-100 shrink-0 shadow-[0_0_16px_rgba(99,102,241,0.2)]">
                <span className="font-semibold">
                  {activeBreakoutGroup ? activeBreakoutGroup.name : `Phòng chính (${breakoutState?.groups.length} nhóm)`}
                </span>
                {breakoutRemainingSecs !== null && (
                  <span className="font-mono tabular-nums text-cyan-200">
                    · {formatDuration(breakoutRemainingSecs)}
                  </span>
                )}
                {activeBreakoutGroup ? (
                  <button
                    type="button"
                    data-sound="nav"
                    onClick={handleLeaveBreakoutGroup}
                    className="ml-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Về phòng chính
                  </button>
                ) : !isHost && myAssignedBreakoutGroup ? (
                  <button
                    type="button"
                    data-sound="nav"
                    onClick={() => handleEnterBreakoutGroup(myAssignedBreakoutGroup.id)}
                    className="ml-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Vào {myAssignedBreakoutGroup.name}
                  </button>
                ) : null}
              </div>
            )}
            {(stageMode === 'presentation' || stageMode === 'whiteboard' || activeRoom.slideDeck || isScreenSharing) && (
              <div className="hidden sm:flex items-center gap-1 p-0.5 rounded-full bg-[#040b19]/85 border border-cyan-400/20">
                <button
                  type="button"
                  data-sound="nav"
                  onClick={() => {
                    setStageMode('gallery');
                    setMeetingLayout('grid');
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                    stageMode === 'gallery'
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-[0_0_12px_rgba(34,211,238,0.28)]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Lưới
                </button>
                <button
                  type="button"
                  data-sound="nav"
                  onClick={() => setStageMode('presentation')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                    stageMode === 'presentation'
                      ? 'bg-gradient-to-r from-cyan-500 to-sky-600 text-white shadow-[0_0_12px_rgba(34,211,238,0.28)]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Trình chiếu
                </button>
                <button
                  type="button"
                  data-sound="nav"
                  onClick={() => setStageMode('whiteboard')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                    stageMode === 'whiteboard'
                      ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.28)]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Bảng trắng
                </button>
              </div>
            )}
          </div>

          {/* Right: Layout + Meeting info pill buttons & anchored popovers */}
          <div ref={popoverWrapperRef} className="flex items-center gap-2 shrink-0 relative">
            {isHost && stageMode === 'whiteboard' && (
              <motion.button
                type="button"
                data-sound="toggle"
                whileTap={{ scale: 0.95 }}
                onClick={() =>
                  socketRef.current?.emit('eduflow:host-action', {
                    roomId: activeRoom.roomId,
                    action: 'toggle-allow-draw'
                  })
                }
                className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                  activeRoom.allowStudentDraw
                    ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200 shadow-[0_0_14px_rgba(16,185,129,0.2)]'
                    : 'bg-amber-500/15 border-amber-400/45 text-amber-200 shadow-[0_0_14px_rgba(245,158,11,0.2)]'
                }`}
              >
                {activeRoom.allowStudentDraw ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{activeRoom.allowStudentDraw ? 'Học sinh được vẽ' : 'Khóa bảng'}</span>
              </motion.button>
            )}

            {/* Layout Button */}
            <div className="relative">
              <motion.button
                type="button"
                data-sound="tap"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowLayoutPopover((v) => !v);
                  setShowMeetingInfoPopover(false);
                }}
                className={`eduflow-control-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  showLayoutPopover
                    ? 'bg-cyan-500/20 border-cyan-400/55 text-white shadow-[0_0_16px_rgba(34,211,238,0.25)]'
                    : 'bg-white/[0.06] border-cyan-400/25 hover:bg-cyan-500/15 hover:border-cyan-400/45 text-slate-100'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-cyan-300" />
                <span>Layout</span>
              </motion.button>

              {/* Layout Popover */}
              <AnimatePresence>
                {showLayoutPopover && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.96 }}
                    transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="eduflow-popover-glass absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl p-4 space-y-4 z-50 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-['Outfit'] text-sm font-bold text-white">Layout</h3>
                      <button
                        type="button"
                        data-sound="tap"
                        onClick={() => setShowLayoutPopover(false)}
                        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {/* Grid Option */}
                      <motion.button
                        type="button"
                        data-sound="nav"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setMeetingLayout('grid');
                          setStageMode('gallery');
                        }}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition cursor-pointer ${
                          meetingLayout === 'grid' && stageMode === 'gallery'
                            ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                            : 'bg-white/[0.03] border-cyan-400/10 hover:bg-white/[0.08] text-slate-200'
                        }`}
                      >
                        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.75">
                          <rect x="3" y="4" width="8" height="7" rx="1.5" fill={meetingLayout === 'grid' ? 'currentColor' : 'none'} />
                          <rect x="13" y="4" width="8" height="7" rx="1.5" fill={meetingLayout === 'grid' ? 'currentColor' : 'none'} />
                          <rect x="3" y="13" width="8" height="7" rx="1.5" fill={meetingLayout === 'grid' ? 'currentColor' : 'none'} />
                          <rect x="13" y="13" width="8" height="7" rx="1.5" fill={meetingLayout === 'grid' ? 'currentColor' : 'none'} />
                        </svg>
                        <span className="text-xs font-medium">Grid</span>
                      </motion.button>

                      {/* Stack Option */}
                      <motion.button
                        type="button"
                        data-sound="nav"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setMeetingLayout('stack');
                          setStageMode('speaker');
                        }}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition cursor-pointer ${
                          meetingLayout === 'stack' && stageMode === 'speaker'
                            ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                            : 'bg-white/[0.03] border-cyan-400/10 hover:bg-white/[0.08] text-slate-200'
                        }`}
                      >
                        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.75">
                          <rect x="3" y="4" width="18" height="16" rx="2" />
                          <path d="M3 10h18M9 4v6M15 4v6" />
                        </svg>
                        <span className="text-xs font-medium">Stack</span>
                      </motion.button>

                      {/* Side by side Option */}
                      <motion.button
                        type="button"
                        data-sound="nav"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setMeetingLayout('side_by_side');
                          setStageMode('speaker');
                        }}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition cursor-pointer ${
                          meetingLayout === 'side_by_side' && stageMode === 'speaker'
                            ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                            : 'bg-white/[0.03] border-cyan-400/10 hover:bg-white/[0.08] text-slate-200'
                        }`}
                      >
                        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.75">
                          <rect x="3" y="4" width="18" height="16" rx="2" />
                          <path d="M14 4v16M14 12h7" />
                        </svg>
                        <span className="text-xs font-medium whitespace-nowrap">Side by side</span>
                      </motion.button>
                    </div>

                    <div className="border-t border-cyan-400/15 pt-3 space-y-3">
                      <p className="text-xs font-bold text-cyan-100">Layout options</p>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-slate-200">Full-screen view</span>
                        <button
                          type="button"
                          data-sound="toggle"
                          role="switch"
                          aria-checked={isFullScreenView}
                          onClick={() => void handleToggleFullScreenView()}
                          className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center ${
                            isFullScreenView
                              ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 justify-end shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                              : 'bg-[#040b19] border border-cyan-400/35 justify-start'
                          }`}
                        >
                          <span className="w-4.5 h-4.5 rounded-full bg-white text-slate-900 flex items-center justify-center text-[10px] font-bold">
                            {isFullScreenView ? '✓' : '×'}
                          </span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-slate-200">Automatically hide names</span>
                        <button
                          type="button"
                          data-sound="toggle"
                          role="switch"
                          aria-checked={autoHideNames}
                          onClick={() => setAutoHideNames((v) => !v)}
                          className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center ${
                            autoHideNames
                              ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 justify-end shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                              : 'bg-[#040b19] border border-cyan-400/35 justify-start'
                          }`}
                        >
                          <span className="w-4.5 h-4.5 rounded-full bg-white text-slate-900 flex items-center justify-center text-[10px] font-bold">
                            {autoHideNames ? '✓' : '×'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Meeting info Button */}
            <div className="relative">
              <motion.button
                type="button"
                data-sound="tap"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowMeetingInfoPopover((v) => !v);
                  setShowLayoutPopover(false);
                }}
                className={`eduflow-control-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  showMeetingInfoPopover
                    ? 'bg-indigo-500/25 border-indigo-400/55 text-white shadow-[0_0_16px_rgba(99,102,241,0.28)]'
                    : 'bg-white/[0.06] border-cyan-400/25 hover:bg-indigo-500/15 hover:border-indigo-400/45 text-slate-100'
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-cyan-300" />
                <span>Meeting info</span>
              </motion.button>

              {/* Meeting info Popover */}
              <AnimatePresence>
                {showMeetingInfoPopover && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.96 }}
                    transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="eduflow-popover-glass absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl p-4 space-y-3.5 z-50 text-left"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-['Outfit'] text-sm font-bold text-white truncate">{activeRoom.title}</h3>
                        <button
                          type="button"
                          data-sound="tap"
                          onClick={() => setShowMeetingInfoPopover(false)}
                          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-300">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-500 to-indigo-600 text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                          {activeRoom.hostName.charAt(0).toUpperCase()}
                        </div>
                        <span>
                          Host: <strong className="font-semibold text-white">{activeRoom.hostName}</strong>
                        </span>
                      </div>
                      <motion.button
                        type="button"
                        data-sound="success"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleCopy('info')}
                        className="w-full py-2 px-3 rounded-full border border-cyan-400/35 bg-cyan-500/10 hover:bg-gradient-to-r hover:from-cyan-500/25 hover:to-indigo-500/25 text-xs font-semibold text-cyan-100 hover:text-white transition cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        {copiedType === 'info' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Copied meeting information</span>
                          </>
                        ) : (
                          <span>Copy meeting information</span>
                        )}
                      </motion.button>
                    </div>

                    <div className="border-t border-cyan-400/15 pt-3 space-y-3 max-h-64 overflow-y-auto custom-scrollbar pr-1">
                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] text-cyan-200/75 mb-0.5">
                          <span>Meeting link</span>
                          <button
                            type="button"
                            data-sound="success"
                            onClick={() => handleCopy('link')}
                            title="Copy meeting link"
                            className="hover:text-white cursor-pointer"
                          >
                            {copiedType === 'link' ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs font-semibold text-white break-all leading-relaxed">{meetingLinkFull}</p>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] text-cyan-200/75 mb-0.5">
                          <span>Mã lớp học (Room code)</span>
                          <button
                            type="button"
                            data-sound="success"
                            onClick={() => handleCopy('code')}
                            title="Copy room code"
                            className="hover:text-white cursor-pointer"
                          >
                            {copiedType === 'code' ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs font-mono font-semibold text-cyan-200">{activeRoom.roomId}</p>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] text-cyan-200/75 mb-0.5">
                          <span>Meeting number</span>
                          <button
                            type="button"
                            data-sound="success"
                            onClick={() => handleCopy('number')}
                            title="Copy meeting number"
                            className="hover:text-white cursor-pointer"
                          >
                            {copiedType === 'number' ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs font-mono font-semibold text-white tabular-nums">{meetingNumberText}</p>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] text-cyan-200/75 mb-0.5">
                          <span>Host key</span>
                          <button
                            type="button"
                            data-sound="success"
                            onClick={() => handleCopy('hostkey')}
                            title="Copy host key"
                            className="hover:text-white cursor-pointer"
                          >
                            {copiedType === 'hostkey' ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs font-mono font-semibold text-white tabular-nums">{hostKeyText}</p>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] text-cyan-200/75 mb-0.5">
                          <span>Join by video system</span>
                          <button
                            type="button"
                            data-sound="success"
                            onClick={() => handleCopy('sip')}
                            title="Copy video address"
                            className="hover:text-white cursor-pointer"
                          >
                            {copiedType === 'sip' ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs font-semibold text-white break-all">{videoSystemText}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Allow Microphone & Camera Banner */}
        <AnimatePresence>
          {!micOn && !camOn && !isScreenSharing && !dismissedMicCamBanner && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="px-4 pt-2.5 flex justify-center shrink-0 z-20"
            >
              <div className="eduflow-popover-glass inline-flex items-center gap-3 flex-wrap justify-center px-4 py-1.5 rounded-xl text-xs">
                <div className="flex items-center gap-2 text-slate-100">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Allow EduFlow to use your microphone and camera.</span>
                </div>
                <motion.button
                  type="button"
                  data-sound="success"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => void handleUseMicAndCamBanner()}
                  className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-semibold shadow-[0_0_16px_rgba(34,211,238,0.3)] transition cursor-pointer whitespace-nowrap"
                >
                  Use microphone and camera
                </motion.button>
                <button
                  type="button"
                  data-sound="tap"
                  onClick={() => setDismissedMicCamBanner(true)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                  title="Ẩn thông báo"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {mediaNotice && (
          <div className="px-4 py-2 bg-amber-950/65 border-b border-amber-400/35 flex items-center justify-between gap-3 text-xs text-amber-100 shrink-0 backdrop-blur-md">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="truncate">{mediaNotice}</span>
            </div>
            <button type="button" data-sound="tap" onClick={() => setMediaNotice(null)} className="text-amber-300 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeBroadcastNotice && isBreakoutActive && (
          <div className="px-4 py-2 bg-indigo-950/75 border-b border-cyan-400/35 flex items-center justify-between gap-3 text-xs text-cyan-100 shrink-0 backdrop-blur-md">
            <div className="flex items-center gap-2 min-w-0">
              <Megaphone className="w-4 h-4 text-cyan-300 shrink-0" />
              <span className="font-semibold text-cyan-300 shrink-0">Thông báo từ {activeBroadcastNotice.senderName}:</span>
              <span className="truncate">{activeBroadcastNotice.text}</span>
            </div>
            <button type="button" data-sound="tap" onClick={() => setActiveBroadcastNotice(null)} className="text-cyan-300 hover:text-white cursor-pointer shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {isHost && isBreakoutActive && (() => {
          const helpGroup = breakoutState?.groups.find((g) => Boolean(g.helpRequestedBy));
          if (!helpGroup) return null;
          return (
            <div className="px-4 py-2 bg-amber-950/75 border-b border-amber-400/40 flex items-center justify-between gap-3 text-xs text-amber-100 shrink-0 backdrop-blur-md">
              <div className="flex items-center gap-2 min-w-0">
                <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="truncate">
                  <strong>{helpGroup.name}</strong> ({helpGroup.helpRequestedBy}) đang yêu cầu người hướng dẫn hỗ trợ.
                </span>
              </div>
              <button
                type="button"
                data-sound="nav"
                onClick={() => handleEnterBreakoutGroup(helpGroup.id)}
                className="px-3 py-1 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-semibold cursor-pointer shrink-0 whitespace-nowrap"
              >
                Vào {helpGroup.name}
              </button>
            </div>
          );
        })()}

        {/* Main Stage + Unified Drawer */}
        <div className="flex-1 flex min-h-0 overflow-hidden relative">
          <div className="flex-1 flex flex-col min-w-0 p-3 sm:p-5 relative overflow-hidden">
            {/* Floating Reactions */}
            <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 overflow-hidden h-44">
              {floatingReactions.map((rx) => (
                <div
                  key={rx.id}
                  style={{ left: `${rx.offsetX}%` }}
                  className="absolute bottom-0 flex flex-col items-center animate-bounce"
                >
                  <span className="text-2xl drop-shadow-lg">{rx.emoji}</span>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-black/60 text-white whitespace-nowrap">
                    {rx.senderName}
                  </span>
                </div>
              ))}
            </div>

            {stageMode === 'gallery' && (
              sortedParticipants.length === 1 ? (
                <div className="flex-1 min-h-0 flex items-center justify-center max-w-4xl mx-auto w-full py-2">
                  <div className="w-full max-w-3xl aspect-video max-h-[480px]">
                    {renderParticipantTile(sortedParticipants[0], false)}
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-center min-h-0 gap-3 overflow-y-auto custom-scrollbar">
                  <div className={`grid gap-3 flex-1 min-h-0 ${getGalleryGridClass(sortedParticipants.length)}`}>
                    {sortedParticipants.map((u) => renderParticipantTile(u, false))}
                  </div>
                </div>
              )
            )}

            {stageMode === 'speaker' && (
              meetingLayout === 'side_by_side' ? (
                <div className="flex-1 flex flex-col md:flex-row gap-3 min-h-0">
                  <div className="flex-1 min-h-0">{focalUser && renderParticipantTile(focalUser, false)}</div>
                  {sortedParticipants.length > 1 && (
                    <div className="flex md:flex-col items-center gap-2.5 overflow-x-auto md:overflow-y-auto pb-1 shrink-0 custom-scrollbar">
                      {sortedParticipants
                        .filter((u) => u.socketId !== focalUser?.socketId)
                        .map((u) => renderParticipantTile(u, true))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 flex flex-col gap-3 min-h-0">
                  {sortedParticipants.length > 1 && (
                    <div className="flex items-center gap-2.5 overflow-x-auto pb-1 shrink-0 custom-scrollbar">
                      {sortedParticipants
                        .filter((u) => u.socketId !== focalUser?.socketId)
                        .map((u) => renderParticipantTile(u, true))}
                    </div>
                  )}
                  <div className="flex-1 min-h-0">{focalUser && renderParticipantTile(focalUser, false)}</div>
                </div>
              )
            )}

            {stageMode === 'presentation' && (
              <div className="flex-1 flex flex-col gap-3 min-h-0">
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1 shrink-0 custom-scrollbar">
                  {sortedParticipants.map((u) => renderParticipantTile(u, true))}
                </div>

                {(() => {
                  const screenPresenter = activeRoom.users.find((u) => u.screenSharing);
                  const deck = activeRoom.slideDeck;

                  if (screenPresenter) {
                    const isSelfPresenter = screenPresenter.socketId === selfSocketId;
                    const screenStream = isSelfPresenter ? localStream : remoteStreams[screenPresenter.socketId];
                    return (
                      <div className="flex-1 min-h-0 flex flex-col rounded-2xl overflow-hidden border border-cyan-400/40 bg-[#040a1a] shadow-[0_0_32px_rgba(34,211,238,0.16)] relative">
                        <div className="px-4 py-2 bg-[#06132b]/95 border-b border-cyan-400/20 flex items-center justify-between gap-3 shrink-0">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-cyan-500 to-sky-600 text-white font-semibold shadow-[0_0_12px_rgba(34,211,238,0.3)]">
                              <MonitorUp className="w-3.5 h-3.5" />
                              <span>Đang chia sẻ màn hình</span>
                            </span>
                            <span className="text-cyan-100 font-medium">{screenPresenter.name}</span>
                          </div>
                          {isSelfPresenter && (
                            <motion.button
                              type="button"
                              data-sound="tap"
                              whileTap={{ scale: 0.95 }}
                              onClick={handleToggleScreenShare}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white text-xs font-semibold cursor-pointer"
                            >
                              <MonitorOff className="w-3.5 h-3.5" />
                              <span>Dừng chia sẻ</span>
                            </motion.button>
                          )}
                        </div>
                        <div className="flex-1 min-h-0 flex items-center justify-center bg-[#020612]">
                          {screenStream ? (
                            <RemoteVideoTile stream={screenStream} mirrored={false} fit="contain" muted={isSelfPresenter} />
                          ) : (
                            <div className="text-center space-y-2 text-slate-300">
                              <Monitor className="w-10 h-10 mx-auto text-cyan-300" />
                              <p className="text-xs">Đang đồng bộ luồng chia sẻ màn hình từ {screenPresenter.name}...</p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  if (deck && deck.slides.length > 0) {
                    const currentSlide = deck.slides[deck.currentIndex] || deck.slides[0];
                    const canControlSlides = isHost || deck.presenterId === clientSessionId;
                    return (
                      <div className="flex-1 min-h-0 flex flex-col rounded-2xl overflow-hidden border border-cyan-400/25 bg-[#040c1f] shadow-2xl">
                        <div className="px-4 py-2 bg-[#071530] border-b border-cyan-400/20 flex items-center justify-between gap-3 shrink-0">
                          <div className="flex items-center gap-2 min-w-0">
                            <Layers className="w-4 h-4 text-cyan-300 shrink-0" />
                            <span className="font-['Outfit'] text-xs font-semibold text-white truncate">{deck.title}</span>
                            <span className="text-[11px] text-cyan-200/70 hidden sm:inline">· Trình bày bởi {deck.presenterName}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/25 text-cyan-200 text-xs font-mono font-semibold tabular-nums">
                              {deck.currentIndex + 1} / {deck.slides.length}
                            </span>
                            {canControlSlides && (
                              <>
                                <button
                                  type="button"
                                  data-sound="tap"
                                  onClick={() => {
                                    setDraftDeckTitle(deck.title);
                                    setDraftSlides(deck.slides);
                                    setScreenShareModalTab('slides');
                                    setMeetingModalMode('screenshare');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-cyan-400/20 text-slate-100 text-xs font-medium transition cursor-pointer"
                                >
                                  Sửa Slide
                                </button>
                                <button
                                  type="button"
                                  data-sound="tap"
                                  onClick={handleStopSlidePresentation}
                                  className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white text-xs font-semibold cursor-pointer"
                                >
                                  Dừng trình chiếu
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex-1 min-h-0 flex items-center justify-center p-4 sm:p-6 bg-gradient-to-br from-[#07142e] via-[#040c1f] to-[#081736] overflow-y-auto">
                          {currentSlide.imageUrl ? (
                            <img
                              src={currentSlide.imageUrl}
                              alt={currentSlide.title}
                              className="max-w-full max-h-full object-contain rounded-xl shadow-2xl border border-cyan-400/25"
                            />
                          ) : (
                            <div className="eduflow-glass-card w-full max-w-3xl rounded-2xl p-6 sm:p-10 space-y-5">
                              <div className="flex items-center justify-between gap-3 border-b border-cyan-400/15 pb-4">
                                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                                  Slide {deck.currentIndex + 1}
                                </span>
                                <span className="text-xs text-slate-300/80">{activeRoom.subject}</span>
                              </div>
                              <h3 className="font-['Outfit'] text-xl sm:text-2xl font-bold text-white leading-snug">
                                {currentSlide.title}
                              </h3>
                              {currentSlide.content && (
                                <div className="text-sm sm:text-base text-slate-100 whitespace-pre-wrap leading-relaxed">
                                  {currentSlide.content}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="px-4 py-2 bg-[#071530] border-t border-cyan-400/20 flex items-center justify-between gap-3 shrink-0">
                          <motion.button
                            type="button"
                            data-sound="nav"
                            whileTap={{ scale: 0.95 }}
                            disabled={!canControlSlides || deck.currentIndex <= 0}
                            onClick={() => handleNavigateSlide(deck.currentIndex - 1)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-cyan-400/20 disabled:opacity-35 text-xs font-semibold text-white transition cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            <span>Slide trước</span>
                          </motion.button>

                          <div className="flex items-center gap-1.5 overflow-x-auto max-w-md custom-scrollbar">
                            {deck.slides.map((sl, idx) => (
                              <button
                                key={sl.id}
                                type="button"
                                data-sound="nav"
                                disabled={!canControlSlides}
                                onClick={() => handleNavigateSlide(idx)}
                                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer shrink-0 ${
                                  idx === deck.currentIndex
                                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-[0_0_12px_rgba(34,211,238,0.28)]'
                                    : 'bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/[0.1]'
                                }`}
                              >
                                {idx + 1}
                              </button>
                            ))}
                          </div>

                          <motion.button
                            type="button"
                            data-sound="nav"
                            whileTap={{ scale: 0.95 }}
                            disabled={!canControlSlides || deck.currentIndex >= deck.slides.length - 1}
                            onClick={() => handleNavigateSlide(deck.currentIndex + 1)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-35 text-xs font-semibold text-white transition cursor-pointer"
                          >
                            <span>Slide tiếp theo</span>
                            <ChevronRight className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div className="eduflow-glass-card flex-1 min-h-0 rounded-2xl border-dashed border-cyan-400/30 flex flex-col items-center justify-center p-6 text-center space-y-4">
                      <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.22)]">
                        <MonitorUp className="w-7 h-7" />
                      </div>
                      <div className="space-y-1 max-w-md">
                        <h3 className="font-['Outfit'] text-base font-bold text-white">Sẵn sàng chia sẻ màn hình & trình bày bài giảng</h3>
                        <p className="text-xs text-slate-300/80 leading-relaxed">
                          Người hướng dẫn có thể chia sẻ trực tiếp màn hình máy tính, cửa sổ PowerPoint hoặc tải bộ slide bài giảng để cả lớp cùng theo dõi.
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 flex-wrap justify-center">
                        <motion.button
                          type="button"
                          data-sound="success"
                          whileTap={{ scale: 0.96 }}
                          onClick={handleToggleScreenShare}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-400 hover:to-sky-500 text-white text-xs font-semibold shadow-[0_8px_20px_rgba(34,211,238,0.28)] cursor-pointer"
                        >
                          <MonitorUp className="w-4 h-4" />
                          <span>Chia sẻ màn hình ngay</span>
                        </motion.button>
                        <motion.button
                          type="button"
                          data-sound="tap"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            setScreenShareModalTab('slides');
                            setMeetingModalMode('screenshare');
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-cyan-100 text-xs font-semibold border border-cyan-400/25 cursor-pointer"
                        >
                          <Layers className="w-4 h-4 text-indigo-300" />
                          <span>Trình chiếu Slide bài giảng</span>
                        </motion.button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {stageMode === 'whiteboard' && (
              <div className="flex-1 flex flex-col gap-3 min-h-0">
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1 shrink-0 custom-scrollbar">
                  {sortedParticipants.map((u) => renderParticipantTile(u, true))}
                </div>

                <div className="flex-1 min-h-0 flex flex-col rounded-2xl overflow-hidden border border-cyan-400/25 bg-[#050d20] shadow-2xl">
                  <div className="px-3 py-2 bg-[#071530] border-b border-cyan-400/20 flex items-center justify-between gap-2 flex-wrap shrink-0">
                    <div className="flex items-center gap-1 flex-wrap">
                      {(
                        [
                          { id: 'pen', icon: PenTool, label: 'Bút vẽ' },
                          { id: 'highlighter', icon: Highlighter, label: 'Bút nhớ' },
                          { id: 'line', icon: Minus, label: 'Đường thẳng' },
                          { id: 'rect', icon: Square, label: 'Hình chữ nhật' },
                          { id: 'circle', icon: Circle, label: 'Hình tròn' },
                          { id: 'text', icon: Type, label: 'Chữ viết' },
                          { id: 'eraser', icon: Eraser, label: 'Tẩy' }
                        ] as Array<{ id: WhiteboardTool; icon: any; label: string }>
                      ).map((t) => {
                        const Icon = t.icon;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            data-sound="tap"
                            disabled={!canDraw}
                            onClick={() => setWbTool(t.id)}
                            title={t.label}
                            className={`p-2 rounded-lg text-xs transition cursor-pointer disabled:opacity-40 ${
                              wbTool === t.id
                                ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-[0_0_12px_rgba(34,211,238,0.28)]'
                                : 'text-slate-300 hover:bg-white/[0.08] hover:text-white'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </button>
                        );
                      })}
                      <div className="w-px h-5 bg-cyan-400/20 mx-1" />
                      {(wbTheme === 'chalk' ? BOARD_COLORS_DARK : BOARD_COLORS_LIGHT).map((c) => (
                        <button
                          key={c}
                          type="button"
                          data-sound="tap"
                          disabled={!canDraw}
                          onClick={() => setWbColor(c)}
                          className={`w-5 h-5 rounded-full border-2 transition cursor-pointer ${
                            wbColor === c ? 'border-cyan-300 scale-110 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'border-slate-600'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                      <div className="w-px h-5 bg-cyan-400/20 mx-1" />
                      <select
                        value={wbSize}
                        onChange={(e) => setWbSize(Number(e.target.value))}
                        disabled={!canDraw}
                        className="px-2 py-1 rounded-lg bg-[#040b19] border border-cyan-400/25 text-xs text-slate-100 outline-none focus:border-cyan-400"
                      >
                        <option value={2}>Mảnh</option>
                        <option value={4}>Vừa</option>
                        <option value={8}>Đậm</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-sound="toggle"
                        onClick={() => setWbTheme((t) => (t === 'light' ? 'chalk' : 'light'))}
                        className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-cyan-400/20 text-xs text-slate-100 transition cursor-pointer"
                      >
                        {wbTheme === 'light' ? 'Bảng xanh' : 'Bảng trắng'}
                      </button>
                      <button
                        type="button"
                        data-sound="tap"
                        disabled={!canDraw}
                        onClick={() => socketRef.current?.emit('eduflow:wb-undo', { roomId: activeRoom.roomId })}
                        className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 disabled:opacity-40 cursor-pointer"
                      >
                        <Undo2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        data-sound="tap"
                        disabled={!canDraw}
                        onClick={() => socketRef.current?.emit('eduflow:wb-clear', { roomId: activeRoom.roomId })}
                        className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-rose-500/30 text-slate-200 hover:text-rose-200 disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        data-sound="success"
                        onClick={handleDownloadBoard}
                        className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-cyan-500/20 text-cyan-200 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#030816] p-2">
                    <div className="relative w-full h-full max-w-full max-h-full aspect-video">
                      <canvas
                        ref={canvasRef}
                        width={1280}
                        height={720}
                        onPointerDown={handleCanvasPointerDown}
                        onPointerMove={handleCanvasPointerMove}
                        onPointerUp={handleCanvasPointerUp}
                        onPointerCancel={handleCanvasPointerUp}
                        className={`w-full h-full rounded-xl shadow-inner touch-none ${
                          canDraw ? 'cursor-crosshair' : 'cursor-not-allowed'
                        }`}
                      />
                      {textDraft && (
                        <div
                          style={{
                            left: `${Math.min(75, textDraft.x * 100)}%`,
                            top: `${Math.min(85, textDraft.y * 100)}%`
                          }}
                          className="eduflow-popover-glass absolute z-20 flex items-center gap-1 p-1.5 rounded-lg"
                        >
                          <input
                            type="text"
                            autoFocus
                            value={textDraft.value}
                            onChange={(e) => setTextDraft({ ...textDraft, value: e.target.value })}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitTextDraft();
                              if (e.key === 'Escape') setTextDraft(null);
                            }}
                            placeholder="Nhập chữ / công thức..."
                            className="px-2 py-1 text-xs text-white bg-transparent outline-none w-44"
                          />
                          <button
                            type="button"
                            data-sound="success"
                            onClick={commitTextDraft}
                            className="px-2 py-1 rounded bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-medium cursor-pointer"
                          >
                            Đặt
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <AnimatePresence initial={false}>
            {isDrawerOpen && (
              <motion.aside
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 18 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="eduflow-drawer-surface w-80 lg:w-96 flex flex-col shrink-0"
              >
                <div className="p-2.5 border-b border-cyan-400/15 flex items-center justify-between gap-1.5">
                  <div className="flex-1 grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#040b19]/85 border border-cyan-400/15">
                    <button
                      type="button"
                      data-sound="nav"
                      onClick={() => setDrawerTab('chat')}
                      className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                        drawerTab === 'chat'
                          ? 'bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 text-white border border-cyan-400/35 shadow-[0_0_12px_rgba(34,211,238,0.18)]'
                          : 'text-slate-300/80 hover:text-white border border-transparent'
                      }`}
                    >
                      <span>Chat</span>
                      {unreadChatCount > 0 && (
                        <span className="text-[10px] font-bold text-cyan-300 tabular-nums">({unreadChatCount})</span>
                      )}
                    </button>
                    <button
                      type="button"
                      data-sound="nav"
                      onClick={() => setDrawerTab('participants')}
                      className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                        drawerTab === 'participants'
                          ? 'bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 text-white border border-cyan-400/35 shadow-[0_0_12px_rgba(34,211,238,0.18)]'
                          : 'text-slate-300/80 hover:text-white border border-transparent'
                      }`}
                    >
                      <span>Lớp ({activeRoom.users.length})</span>
                    </button>
                    <button
                      type="button"
                      data-sound="nav"
                      onClick={() => setDrawerTab('interact')}
                      className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                        drawerTab === 'interact'
                          ? 'bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 text-white border border-cyan-400/35 shadow-[0_0_12px_rgba(34,211,238,0.18)]'
                          : 'text-slate-300/80 hover:text-white border border-transparent'
                      }`}
                    >
                      <span>Tương tác</span>
                    </button>
                  </div>
                  <motion.button
                    type="button"
                    data-sound="tap"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </motion.button>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {drawerTab === 'chat' && (() => {
                    const selectedChatGroup =
                      isBreakoutActive && chatScope !== 'main'
                        ? breakoutState?.groups.find((g) => g.id === chatScope) || null
                        : null;
                    const displayedMessages = selectedChatGroup ? selectedChatGroup.messages : activeRoom.messages;
                    const canShowMainTab = isHost || !activeBreakoutGroup;
                    return (
                      <motion.div
                        key="drawer-chat"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
                        className="flex-1 flex flex-col min-h-0"
                      >
                        {isBreakoutActive && breakoutState && (
                          <div className="p-2.5 border-b border-cyan-400/15 bg-[#040b19]/70 space-y-2">
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
                              <span className="font-semibold text-white">Không gian trò chuyện</span>
                              {selectedChatGroup && (
                                <span className="text-indigo-300 font-medium truncate">Riêng tư · {selectedChatGroup.name}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 custom-scrollbar">
                              {canShowMainTab && (
                                <button
                                  type="button"
                                  data-sound="nav"
                                  onClick={() => setChatScope('main')}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                                    !selectedChatGroup
                                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                                      : 'bg-white/[0.06] hover:bg-white/[0.12] text-slate-200'
                                  }`}
                                >
                                  Phòng chính
                                </button>
                              )}
                              {(isHost
                                ? breakoutState.groups
                                : breakoutState.groups.filter(
                                    (g) => g.id === myCurrentBreakoutId || g.id === myAssignedBreakoutGroup?.id
                                  )
                              ).map((g) => (
                                <button
                                  key={g.id}
                                  type="button"
                                  data-sound="nav"
                                  onClick={() => setChatScope(g.id)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                                    chatScope === g.id
                                      ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-[0_0_12px_rgba(139,92,246,0.25)]'
                                      : 'bg-white/[0.06] hover:bg-white/[0.12] text-slate-200'
                                  }`}
                                >
                                  {g.name}
                                </button>
                              ))}
                            </div>
                            {selectedChatGroup?.topic && (
                              <p className="text-[11px] text-indigo-100 bg-indigo-500/15 border border-indigo-400/30 rounded-lg px-2.5 py-1.5">
                                Chủ đề: {selectedChatGroup.topic}
                              </p>
                            )}
                          </div>
                        )}
                        <div className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
                          {displayedMessages.map((msg) => {
                            if (msg.type === 'system' || msg.senderId === 'system') {
                              return (
                                <div key={msg.id} className="text-center py-1">
                                  <span className="text-[11px] text-cyan-200/65">
                                    {msg.text} · {msg.timestamp}
                                  </span>
                                </div>
                              );
                            }
                            const isMe = msg.senderId === clientSessionId;
                            return (
                              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-300/75 mb-1 px-1">
                                  <span className="font-medium text-cyan-100">{isMe ? 'Bạn' : msg.senderName}</span>
                                  <span>·</span>
                                  <span className="tabular-nums font-mono text-[10px]">{msg.timestamp}</span>
                                </div>
                                <div
                                  className={`max-w-[85%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed break-words ${
                                    isMe
                                      ? selectedChatGroup
                                        ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white rounded-tr-xs shadow-[0_6px_18px_rgba(139,92,246,0.28)]'
                                        : 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white rounded-tr-xs shadow-[0_6px_18px_rgba(34,211,238,0.24)]'
                                      : 'bg-white/[0.06] border border-cyan-400/15 text-slate-100 rounded-tl-xs'
                                  }`}
                                >
                                  {msg.text}
                                </div>
                              </div>
                            );
                          })}
                          <div ref={chatEndRef} />
                        </div>
                        <form onSubmit={handleSendRoomMessage} className="p-3 border-t border-cyan-400/15 bg-[#040b19]/75">
                          <div className="relative flex items-center">
                            <input
                              type="text"
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                              placeholder={
                                selectedChatGroup
                                  ? `Nhắn tin riêng trong ${selectedChatGroup.name}...`
                                  : 'Nhắn tin với cả lớp...'
                              }
                              className="w-full pl-3.5 pr-11 py-2.5 rounded-xl bg-[#07142e]/90 border border-cyan-400/25 focus:border-cyan-400 focus:shadow-[0_0_0_3px_rgba(34,211,238,0.14)] outline-none text-xs text-white placeholder:text-slate-400 transition"
                            />
                            <motion.button
                              type="submit"
                              data-sound="success"
                              whileTap={{ scale: 0.92 }}
                              disabled={!chatInput.trim()}
                              className={`absolute right-1.5 p-2 rounded-lg disabled:opacity-40 text-white transition cursor-pointer ${
                                selectedChatGroup
                                  ? 'bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500'
                                  : 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500'
                              }`}
                            >
                              <Send className="w-3.5 h-3.5" />
                            </motion.button>
                          </div>
                        </form>
                      </motion.div>
                    );
                  })()}

                  {drawerTab === 'participants' && (
                    <motion.div
                      key="drawer-participants"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
                      className="flex-1 flex flex-col min-h-0"
                    >
                      <div className="p-3 space-y-2.5 border-b border-cyan-400/15">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-cyan-300/70 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={participantFilter}
                            onChange={(e) => setParticipantFilter(e.target.value)}
                            placeholder="Tìm thành viên..."
                            className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#040b19]/85 border border-cyan-400/25 text-xs text-white placeholder:text-slate-400 outline-none focus:border-cyan-400 transition"
                          />
                        </div>
                        {isHost && (
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                              <motion.button
                                type="button"
                                data-sound="tap"
                                whileTap={{ scale: 0.96 }}
                                onClick={() =>
                                  socketRef.current?.emit('eduflow:host-action', {
                                    roomId: activeRoom.roomId,
                                    action: 'mute-all'
                                  })
                                }
                                className="py-1.5 px-2.5 rounded-lg bg-white/[0.06] hover:bg-rose-500/20 border border-cyan-400/15 hover:border-rose-400/40 text-xs font-medium text-slate-100 flex items-center justify-center gap-1.5 transition cursor-pointer"
                              >
                                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                                <span>Tắt mic cả lớp</span>
                              </motion.button>
                              <motion.button
                                type="button"
                                data-sound="tap"
                                whileTap={{ scale: 0.96 }}
                                onClick={() =>
                                  socketRef.current?.emit('eduflow:host-action', {
                                    roomId: activeRoom.roomId,
                                    action: 'lower-all-hands'
                                  })
                                }
                                className="py-1.5 px-2.5 rounded-lg bg-white/[0.06] hover:bg-amber-500/20 border border-cyan-400/15 hover:border-amber-400/40 text-xs font-medium text-slate-100 flex items-center justify-center gap-1.5 transition cursor-pointer"
                              >
                                <Hand className="w-3.5 h-3.5 text-amber-400" />
                                <span>Hạ tất cả tay</span>
                              </motion.button>
                            </div>
                            <motion.button
                              type="button"
                              data-sound="nav"
                              whileTap={{ scale: 0.97 }}
                              onClick={openBreakoutModal}
                              className={`w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                                isBreakoutActive
                                  ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-[0_0_16px_rgba(139,92,246,0.3)]'
                                  : 'bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-200 border border-indigo-400/35'
                              }`}
                            >
                              <ArrowRightLeft className="w-3.5 h-3.5" />
                              <span>{isBreakoutActive ? 'Quản lý Breakout Rooms' : 'Chia nhóm (Breakout Rooms)'}</span>
                            </motion.button>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                        {allSortedParticipants
                          .filter((u) => u.name.toLowerCase().includes(participantFilter.trim().toLowerCase()))
                          .map((u) => {
                            const isMe = u.socketId === selfSocketId;
                            const userBreakoutGroup = isBreakoutActive && u.currentBreakoutId
                              ? breakoutState?.groups.find((g) => g.id === u.currentBreakoutId)
                              : null;
                            return (
                              <div
                                key={u.socketId}
                                className="p-2.5 rounded-xl bg-[#07142e]/85 border border-cyan-400/18 flex items-center justify-between gap-2"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <Avatar
                                    src={u.avatar}
                                    fallbackText={u.name || 'H'}
                                    sizeClassName="w-8 h-8 rounded-full shrink-0"
                                    bgClassName="bg-gradient-to-br from-cyan-500 to-indigo-600"
                                    textClassName="text-xs font-bold text-white"
                                  />
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-semibold text-white truncate">
                                        {u.name} {isMe ? '(Bạn)' : ''}
                                      </span>
                                      {u.role === 'host' && <Crown className="w-3 h-3 text-amber-400 shrink-0" />}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-300/80">
                                      <span>{u.role === 'host' ? 'Chủ phòng' : 'Thành viên'}</span>
                                      {isBreakoutActive && (
                                        <>
                                          <span>·</span>
                                          <span className="text-indigo-300 font-medium">
                                            {userBreakoutGroup ? userBreakoutGroup.name : 'Phòng chính'}
                                          </span>
                                        </>
                                      )}
                                      {u.handRaised && (
                                        <>
                                          <span>·</span>
                                          <span className="text-amber-300 font-medium">Đang giơ tay</span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  {u.micOn ? (
                                    <Mic className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <MicOff className="w-3.5 h-3.5 text-rose-400/80" />
                                  )}
                                  {u.camOn ? (
                                    <Video className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <VideoOff className="w-3.5 h-3.5 text-slate-400" />
                                  )}
                                  {isHost && !isMe && (
                                    <>
                                      {u.micOn && (
                                        <button
                                          type="button"
                                          data-sound="tap"
                                          onClick={() =>
                                            socketRef.current?.emit('eduflow:host-action', {
                                              roomId: activeRoom.roomId,
                                              action: 'mute-user',
                                              targetSocketId: u.socketId
                                            })
                                          }
                                          className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-amber-300 cursor-pointer"
                                        >
                                          <VolumeX className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        data-sound="tap"
                                        onClick={() =>
                                          socketRef.current?.emit('eduflow:host-action', {
                                            roomId: activeRoom.roomId,
                                            action: 'kick-user',
                                            targetSocketId: u.socketId
                                          })
                                        }
                                        className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-rose-400 cursor-pointer"
                                      >
                                        <UserX className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </motion.div>
                  )}

                  {drawerTab === 'interact' && (
                    <motion.div
                      key="drawer-interact"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
                      className="flex-1 overflow-y-auto p-3.5 space-y-5 custom-scrollbar"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-['Outfit'] text-xs font-bold text-white flex items-center gap-1.5">
                            <BarChart2 className="w-4 h-4 text-cyan-300" />
                            <span>Bình chọn nhanh (Live Poll)</span>
                          </h3>
                          <button
                            type="button"
                            data-sound="tap"
                            onClick={() => setShowPollForm((v) => !v)}
                            className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                          >
                            {showPollForm ? 'Đóng' : '+ Tạo bình chọn'}
                          </button>
                        </div>
                        {showPollForm && (
                          <form onSubmit={handleCreatePoll} className="p-3 rounded-xl bg-[#07142e]/90 border border-cyan-400/25 space-y-2.5">
                            <input
                              type="text"
                              value={pollQuestion}
                              onChange={(e) => setPollQuestion(e.target.value)}
                              placeholder="Câu hỏi bình chọn..."
                              className="w-full px-3 py-2 rounded-lg bg-[#040b19] border border-cyan-400/25 text-xs text-white placeholder:text-slate-400 outline-none focus:border-cyan-400"
                            />
                            {pollOptionsInput.map((opt, idx) => (
                              <input
                                key={idx}
                                type="text"
                                value={opt}
                                onChange={(e) => {
                                  const next = [...pollOptionsInput];
                                  next[idx] = e.target.value;
                                  setPollOptionsInput(next);
                                }}
                                placeholder={`Lựa chọn ${idx + 1}`}
                                className="w-full px-3 py-1.5 rounded-lg bg-[#040b19] border border-cyan-400/20 text-xs text-white placeholder:text-slate-400 outline-none focus:border-cyan-400"
                              />
                            ))}
                            <div className="flex items-center justify-between gap-2">
                              {pollOptionsInput.length < 5 && (
                                <button
                                  type="button"
                                  data-sound="tap"
                                  onClick={() => setPollOptionsInput([...pollOptionsInput, ''])}
                                  className="text-[11px] text-cyan-200/80 hover:text-white cursor-pointer"
                                >
                                  + Thêm lựa chọn
                                </button>
                              )}
                              <button
                                type="submit"
                                data-sound="success"
                                className="ml-auto px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-semibold cursor-pointer"
                              >
                                Phát bình chọn
                              </button>
                            </div>
                          </form>
                        )}

                        {activeRoom.activePoll ? (
                          <div className="p-3.5 rounded-xl bg-[#07142e]/90 border border-cyan-400/20 space-y-3">
                            <div>
                              <p className="text-xs font-semibold text-white">{activeRoom.activePoll.question}</p>
                              <p className="text-[11px] text-slate-300/75 mt-0.5">
                                Tạo bởi {activeRoom.activePoll.createdBy} · {activeRoom.activePoll.isOpen ? 'Đang mở' : 'Đã đóng'}
                              </p>
                            </div>
                            {(() => {
                              const totalVotes = activeRoom.activePoll!.options.reduce((sum, o) => sum + o.voterIds.length, 0);
                              return (
                                <div className="space-y-2">
                                  {activeRoom.activePoll!.options.map((opt) => {
                                    const pct = totalVotes > 0 ? Math.round((opt.voterIds.length / totalVotes) * 100) : 0;
                                    const votedByMe = opt.voterIds.includes(clientSessionId);
                                    return (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        data-sound="success"
                                        disabled={!activeRoom.activePoll!.isOpen}
                                        onClick={() => handleVotePoll(opt.id)}
                                        className={`w-full text-left p-2.5 rounded-lg border relative overflow-hidden transition cursor-pointer ${
                                          votedByMe
                                            ? 'border-cyan-400/60 bg-cyan-500/15'
                                            : 'border-cyan-400/15 bg-[#040b19]/75 hover:border-cyan-400/35'
                                        }`}
                                      >
                                        <div
                                          className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 transition-all duration-300"
                                          style={{ width: `${pct}%` }}
                                        />
                                        <div className="relative flex items-center justify-between gap-2 text-xs">
                                          <span className="font-medium text-slate-100 flex items-center gap-1.5">
                                            {votedByMe && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />}
                                            {opt.text}
                                          </span>
                                          <span className="tabular-nums font-mono text-cyan-200 font-semibold">
                                            {pct}% ({opt.voterIds.length})
                                          </span>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              );
                            })()}
                          </div>
                        ) : (
                          !showPollForm && (
                            <p className="text-xs text-slate-400">Chưa có bình chọn nào.</p>
                          )
                        )}
                      </div>

                      <div className="space-y-2.5 pt-4 border-t border-cyan-400/15">
                        <div className="flex items-center justify-between">
                          <h3 className="font-['Outfit'] text-xs font-bold text-white flex items-center gap-1.5">
                            <FileText className="w-4 h-4 text-emerald-400" />
                            <span>Ghi chú chung buổi học</span>
                          </h3>
                          <button
                            type="button"
                            data-sound="success"
                            onClick={() => handleCopy('notes')}
                            className="text-xs text-cyan-200/80 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedType === 'notes' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedType === 'notes' ? 'Đã chép' : 'Sao chép'}</span>
                          </button>
                        </div>
                        <textarea
                          rows={7}
                          value={activeRoom.sharedNotes}
                          onChange={(e) => {
                            const val = e.target.value;
                            setActiveRoom((prev) => (prev ? { ...prev, sharedNotes: val } : prev));
                            socketRef.current?.emit('eduflow:notes-update', {
                              roomId: activeRoom.roomId,
                              notes: val
                            });
                          }}
                          placeholder="Ghi công thức, đáp án hoặc tóm tắt bài học..."
                          className="w-full p-3 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 focus:border-cyan-400 outline-none text-xs text-slate-100 placeholder:text-slate-400 resize-none transition"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Control Dock */}
        <div className="h-[76px] px-4 eduflow-dock-surface flex items-center justify-between gap-3 shrink-0 relative z-20">
          <div className="hidden md:flex items-center gap-2">
            <div className="relative">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                data-sound="tap"
                onClick={() => setShowDeviceSettings((v) => !v)}
                className={`eduflow-control-btn flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 border ${
                  showDeviceSettings
                    ? 'bg-cyan-500/20 border-cyan-300/50 text-cyan-100 shadow-[0_0_18px_-5px_rgba(34,211,238,0.45)]'
                    : 'bg-white/[0.06] hover:bg-cyan-500/15 border-cyan-400/20 hover:border-cyan-300/40 text-cyan-100/90'
                }`}
              >
                <Settings className="w-4 h-4 text-cyan-300" />
                <span>Thiết bị</span>
              </motion.button>
              <AnimatePresence>
                {showDeviceSettings && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="eduflow-popover-glass absolute bottom-full left-0 mb-3 w-76 rounded-2xl p-4 z-50 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-['Outfit'] text-xs font-semibold text-white">Cài đặt Thiết bị & Âm thanh</span>
                      <button
                        type="button"
                        data-sound="tap"
                        onClick={() => void refreshDevices()}
                        className="p-1 rounded-lg text-cyan-300/80 hover:text-cyan-200 hover:bg-cyan-500/15 transition cursor-pointer"
                        title="Làm mới danh sách thiết bị"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div>
                      <label className="block text-[11px] text-cyan-200/70 mb-1">Camera</label>
                      <select
                        value={selectedVideoId}
                        onChange={(e) => {
                          setSelectedVideoId(e.target.value);
                          if (camOn) void acquireMedia(true, micOn, e.target.value || undefined, selectedAudioId || undefined);
                        }}
                        className="w-full px-2.5 py-2 rounded-lg bg-[#040b19]/85 border border-cyan-400/25 focus:border-cyan-400/60 text-xs text-white outline-none"
                      >
                        <option value="">Mặc định</option>
                        {videoDevices.map((d) => (
                          <option key={d.deviceId} value={d.deviceId}>
                            {d.label || `Camera ${d.deviceId.slice(0, 6)}`}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-cyan-200/70 mb-1">Micro</label>
                      <select
                        value={selectedAudioId}
                        onChange={(e) => {
                          setSelectedAudioId(e.target.value);
                          if (micOn) void acquireMedia(camOn, true, selectedVideoId || undefined, e.target.value || undefined);
                        }}
                        className="w-full px-2.5 py-2 rounded-lg bg-[#040b19]/85 border border-cyan-400/25 focus:border-cyan-400/60 text-xs text-white outline-none"
                      >
                        <option value="">Mặc định</option>
                        {audioDevices.map((d) => (
                          <option key={d.deviceId} value={d.deviceId}>
                            {d.label || `Micro ${d.deviceId.slice(0, 6)}`}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-1 border-t border-cyan-400/15">
                      <span className="flex items-center gap-2 text-xs text-slate-200">
                        {soundEnabled ? (
                          <Volume2 className="w-3.5 h-3.5 text-cyan-300" />
                        ) : (
                          <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                        )}
                        <span>Âm thanh hiệu ứng UI</span>
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={soundEnabled}
                        data-sound="toggle"
                        onClick={handleToggleSound}
                        className={`w-10 h-5 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                          soundEnabled ? 'bg-gradient-to-r from-cyan-500 to-indigo-500' : 'bg-slate-700'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${
                            soundEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                    <button
                      type="button"
                      data-sound="tap"
                      onClick={() => setShowDeviceSettings(false)}
                      className="w-full py-2 rounded-lg bg-white/[0.08] hover:bg-cyan-500/20 border border-cyan-400/20 text-xs font-semibold text-cyan-100 transition cursor-pointer"
                    >
                      Đóng
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 mx-auto">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              data-sound="toggle"
              onClick={handleToggleMic}
              className={`eduflow-control-btn flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                micOn
                  ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-400/40 text-emerald-100 shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)]'
                  : 'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 border-rose-300/40 text-white shadow-[0_8px_22px_-6px_rgba(244,63,94,0.65)]'
              }`}
            >
              {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              <span className="hidden lg:inline">{micOn ? 'Micro' : 'Tắt mic'}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              data-sound="toggle"
              onClick={handleToggleCam}
              className={`eduflow-control-btn flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                camOn
                  ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-400/40 text-emerald-100 shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)]'
                  : 'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 border-rose-300/40 text-white shadow-[0_8px_22px_-6px_rgba(244,63,94,0.65)]'
              }`}
            >
              {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              <span className="hidden lg:inline">{camOn ? 'Camera' : 'Tắt cam'}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              data-sound="tap"
              onClick={() => {
                if (isScreenSharing) {
                  void handleToggleScreenShare();
                } else {
                  setScreenShareModalTab('screen');
                  setMeetingModalMode('screenshare');
                }
              }}
              className={`eduflow-control-btn flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                isScreenSharing || activeRoom.slideDeck
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 border-cyan-300/50 text-white shadow-[0_8px_24px_-6px_rgba(34,211,238,0.6)]'
                  : 'bg-white/[0.06] hover:bg-cyan-500/15 border-cyan-400/20 hover:border-cyan-300/40 text-slate-200'
              }`}
            >
              {isScreenSharing ? <MonitorOff className="w-4 h-4" /> : <MonitorUp className="w-4 h-4 text-cyan-300" />}
              <span className="hidden xl:inline">{isScreenSharing ? 'Dừng chia sẻ' : 'Chia sẻ màn hình'}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              data-sound="toggle"
              onClick={() => setStageMode((m) => (m === 'whiteboard' ? 'gallery' : 'whiteboard'))}
              className={`eduflow-control-btn flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                stageMode === 'whiteboard'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 border-blue-300/45 text-white shadow-[0_8px_24px_-6px_rgba(59,130,246,0.55)]'
                  : 'bg-white/[0.06] hover:bg-indigo-500/15 border-cyan-400/20 hover:border-indigo-300/40 text-slate-200'
              }`}
            >
              <Presentation className="w-4 h-4 text-indigo-300" />
              <span className="hidden xl:inline">Bảng trắng</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              data-sound="toggle"
              onClick={handleToggleHand}
              className={`eduflow-control-btn flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                handRaised
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 border-amber-200/60 text-slate-950 shadow-[0_8px_24px_-6px_rgba(251,191,36,0.65)]'
                  : 'bg-white/[0.06] hover:bg-amber-500/15 border-cyan-400/20 hover:border-amber-300/40 text-slate-200'
              }`}
            >
              <Hand className={`w-4 h-4 ${handRaised ? 'text-slate-950' : 'text-amber-300'}`} />
              <span className="hidden xl:inline">{handRaised ? 'Đang giơ tay' : 'Giơ tay'}</span>
            </motion.button>

            {(isHost || isBreakoutActive) && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                data-sound="tap"
                onClick={openBreakoutModal}
                title="Chia nhóm thảo luận (Breakout Rooms)"
                className={`eduflow-control-btn flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                  isBreakoutActive
                    ? 'bg-gradient-to-r from-indigo-500 to-violet-600 border-indigo-300/50 text-white shadow-[0_8px_24px_-6px_rgba(99,102,241,0.6)]'
                    : 'bg-white/[0.06] hover:bg-indigo-500/15 border-cyan-400/20 hover:border-indigo-300/40 text-slate-200'
                }`}
              >
                <ArrowRightLeft className="w-4 h-4 text-violet-300" />
                <span className="hidden xl:inline">
                  {activeBreakoutGroup ? activeBreakoutGroup.name : 'Chia nhóm'}
                </span>
              </motion.button>
            )}

            <div className="relative">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                data-sound="tap"
                onClick={() => setShowReactionPicker((v) => !v)}
                className={`eduflow-control-btn p-2.5 rounded-xl cursor-pointer border ${
                  showReactionPicker
                    ? 'bg-amber-500/20 border-amber-300/45 text-amber-200 shadow-[0_0_18px_-5px_rgba(251,191,36,0.45)]'
                    : 'bg-white/[0.06] hover:bg-cyan-500/15 border-cyan-400/20 hover:border-cyan-300/40 text-slate-200'
                }`}
                title="Gửi biểu cảm"
              >
                <Smile className="w-4 h-4 text-amber-300" />
              </motion.button>
              <AnimatePresence>
                {showReactionPicker && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.94 }}
                    transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                    className="eduflow-popover-glass absolute bottom-full left-1/2 -translate-x-1/2 mb-3 flex items-center gap-1 p-1.5 rounded-xl z-50"
                  >
                    {REACTION_EMOJIS.map((em) => (
                      <motion.button
                        key={em}
                        type="button"
                        whileHover={{ scale: 1.18 }}
                        whileTap={{ scale: 0.85 }}
                        data-sound="success"
                        onClick={() => handleSendReaction(em)}
                        className="w-9 h-9 rounded-lg hover:bg-cyan-500/20 text-lg flex items-center justify-center cursor-pointer transition-colors"
                      >
                        {em}
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative ml-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                data-sound="tap"
                onClick={() => {
                  if (isHost && activeRoom.users.length > 1) {
                    setShowLeaveMenu((v) => !v);
                  } else {
                    handleLeaveClassroom(false);
                  }
                }}
                className="eduflow-control-btn flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 border border-rose-300/40 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 shadow-[0_8px_22px_-6px_rgba(244,63,94,0.65)]"
              >
                <LogOut className="w-4 h-4" />
                <span>Rời lớp</span>
              </motion.button>
              <AnimatePresence>
                {showLeaveMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="eduflow-popover-glass absolute bottom-full right-0 mb-3 w-56 rounded-xl p-2 z-50 space-y-1.5"
                  >
                    <button
                      type="button"
                      data-sound="tap"
                      onClick={() => handleLeaveClassroom(true)}
                      className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-semibold text-left cursor-pointer transition"
                    >
                      Kết thúc lớp cho tất cả
                    </button>
                    <button
                      type="button"
                      data-sound="tap"
                      onClick={() => handleLeaveClassroom(false)}
                      className="w-full py-2 px-3 rounded-lg bg-white/[0.08] hover:bg-cyan-500/15 border border-cyan-400/20 text-slate-200 text-xs font-medium text-left cursor-pointer transition"
                    >
                      Chỉ mình tôi rời lớp
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              data-sound="nav"
              onClick={() => {
                if (isDrawerOpen && drawerTab === 'participants') setIsDrawerOpen(false);
                else {
                  setDrawerTab('participants');
                  setIsDrawerOpen(true);
                }
              }}
              className={`eduflow-control-btn flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 border ${
                isDrawerOpen && drawerTab === 'participants'
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 border-cyan-300/45 text-white shadow-[0_6px_20px_-5px_rgba(34,211,238,0.55)]'
                  : 'bg-white/[0.06] hover:bg-cyan-500/15 border-cyan-400/20 hover:border-cyan-300/40 text-slate-200'
              }`}
              title="Danh sách thành viên"
            >
              <Users className="w-4 h-4" />
              <span className="tabular-nums">{activeRoom.users.length}</span>
              {raisedHandCount > 0 && <span className="text-[10px] font-bold text-amber-300 tabular-nums">✋{raisedHandCount}</span>}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              data-sound="nav"
              onClick={() => {
                if (isDrawerOpen && drawerTab === 'chat') setIsDrawerOpen(false);
                else {
                  setDrawerTab('chat');
                  setIsDrawerOpen(true);
                  setUnreadChatCount(0);
                }
              }}
              className={`eduflow-control-btn flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 border ${
                isDrawerOpen && drawerTab === 'chat'
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 border-cyan-300/45 text-white shadow-[0_6px_20px_-5px_rgba(34,211,238,0.55)]'
                  : 'bg-white/[0.06] hover:bg-cyan-500/15 border-cyan-400/20 hover:border-cyan-300/40 text-slate-200'
              }`}
              title="Trò chuyện lớp học"
            >
              <MessageSquare className="w-4 h-4" />
              {unreadChatCount > 0 && <span className="text-[10px] font-bold text-cyan-200 tabular-nums">{unreadChatCount}</span>}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              data-sound="nav"
              onClick={() => {
                if (isDrawerOpen && drawerTab === 'interact') setIsDrawerOpen(false);
                else {
                  setDrawerTab('interact');
                  setIsDrawerOpen(true);
                }
              }}
              className={`eduflow-control-btn flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 border ${
                isDrawerOpen && drawerTab === 'interact'
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 border-cyan-300/45 text-white shadow-[0_6px_20px_-5px_rgba(34,211,238,0.55)]'
                  : 'bg-white/[0.06] hover:bg-cyan-500/15 border-cyan-400/20 hover:border-cyan-300/40 text-slate-200'
              }`}
              title="Tương tác & Bình chọn"
            >
              <Sparkles className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Screen Share & Slide Presenter Modal accessible inside active classroom */}
        <AnimatePresence>
          {meetingModalMode === 'screenshare' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 z-50 bg-[#020714]/80 backdrop-blur-md flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="eduflow-modal-glass w-full max-w-xl rounded-2xl text-slate-100 p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-['Outfit'] text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <MonitorUp className="w-4 h-4 text-cyan-300" />
                    <span>Chia sẻ màn hình & Trình bày bài giảng</span>
                  </h3>
                  <button
                    type="button"
                    data-sound="tap"
                    onClick={handleCloseScreenShareModal}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-200 hover:bg-cyan-500/15 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-sound="nav"
                    onClick={() => setScreenShareModalTab('screen')}
                    className={`eduflow-control-btn py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border cursor-pointer ${
                      screenShareModalTab === 'screen'
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-300/45 shadow-[0_6px_18px_-5px_rgba(34,211,238,0.5)]'
                        : 'bg-white/[0.04] border-cyan-400/20 text-slate-300 hover:bg-cyan-500/10'
                    }`}
                  >
                    <MonitorUp className="w-3.5 h-3.5" />
                    <span>Chia sẻ màn hình</span>
                  </button>
                  <button
                    type="button"
                    data-sound="nav"
                    onClick={() => setScreenShareModalTab('slides')}
                    className={`eduflow-control-btn py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border cursor-pointer ${
                      screenShareModalTab === 'slides'
                        ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white border-cyan-300/45 shadow-[0_6px_18px_-5px_rgba(34,211,238,0.5)]'
                        : 'bg-white/[0.04] border-cyan-400/20 text-slate-300 hover:bg-cyan-500/10'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Trình chiếu Slide</span>
                  </button>
                </div>

                {screenShareModalTab === 'screen' ? (
                  <div className="space-y-3.5">
                    <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={shareSystemAudio}
                        onChange={(e) => setShareSystemAudio(e.target.checked)}
                        className="rounded border-cyan-400/30 bg-[#040b19] text-cyan-400 focus:ring-cyan-500"
                      />
                      <span>Chia sẻ kèm âm thanh tab / hệ thống</span>
                    </label>
                    <div className="aspect-video rounded-xl eduflow-video-tile border border-cyan-400/25 overflow-hidden flex items-center justify-center">
                      {screenPreviewStream ? (
                        <video ref={screenPreviewVideoRef} autoPlay muted playsInline className="w-full h-full object-contain" />
                      ) : (
                        <div className="text-center p-5 space-y-2.5 text-slate-300">
                          <div className="w-12 h-12 rounded-2xl mx-auto bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center shadow-[0_0_24px_-4px_rgba(34,211,238,0.35)]">
                            <Monitor className="w-6 h-6 text-cyan-300" />
                          </div>
                          <p className="text-xs text-slate-300 max-w-sm mx-auto">
                            Chọn toàn màn hình, cửa sổ PowerPoint hoặc tab trình duyệt để trình chiếu trực tiếp.
                          </p>
                        </div>
                      )}
                    </div>
                    {mediaNotice && <p className="text-xs text-amber-300">{mediaNotice}</p>}
                    <div className="flex items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        data-sound="tap"
                        onClick={() => void handleCaptureScreenPreview()}
                        className="flex-1 py-2.5 rounded-xl bg-white/[0.06] hover:bg-cyan-500/15 border border-cyan-400/25 text-xs font-semibold text-cyan-100 transition cursor-pointer"
                      >
                        {screenPreviewStream ? 'Chọn lại nguồn màn hình' : 'Chọn màn hình / cửa sổ'}
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        data-sound="success"
                        onClick={() => void handleLaunchScreenShareMeeting()}
                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-[0_8px_22px_-6px_rgba(34,211,238,0.55)]"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Trình chiếu ngay</span>
                      </motion.button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <input
                      ref={slideFileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleUploadSlideImages}
                    />
                    <div className="flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
                      <input
                        type="text"
                        value={draftDeckTitle}
                        onChange={(e) => setDraftDeckTitle(e.target.value)}
                        placeholder="Tên bộ slide bài giảng"
                        className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 focus:border-cyan-400/60 text-xs text-white placeholder:text-slate-400 outline-none"
                      />
                      <button
                        type="button"
                        data-sound="tap"
                        onClick={() => slideFileInputRef.current?.click()}
                        disabled={uploadingSlides}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.08] hover:bg-cyan-500/15 border border-cyan-400/25 text-xs font-semibold text-cyan-100 cursor-pointer shrink-0 transition"
                      >
                        <Upload className="w-3.5 h-3.5 text-cyan-300" />
                        <span>{uploadingSlides ? 'Đang tải...' : 'Tải ảnh Slide'}</span>
                      </button>
                      <button
                        type="button"
                        data-sound="tap"
                        onClick={handleLoadSampleLectureSlides}
                        className="px-2.5 py-2 rounded-xl border border-indigo-400/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-xs font-medium text-indigo-200 cursor-pointer shrink-0 transition"
                      >
                        Mẫu bài giảng
                      </button>
                    </div>

                    <div className="p-3 rounded-xl bg-[#040b19]/70 border border-cyan-400/20 space-y-2">
                      <input
                        type="text"
                        value={newSlideTitle}
                        onChange={(e) => setNewSlideTitle(e.target.value)}
                        placeholder="Tiêu đề slide mới..."
                        className="w-full px-3 py-1.5 rounded-lg bg-[#071530]/90 border border-cyan-400/20 focus:border-cyan-400/55 text-xs text-white placeholder:text-slate-400 outline-none"
                      />
                      <textarea
                        rows={2}
                        value={newSlideContent}
                        onChange={(e) => setNewSlideContent(e.target.value)}
                        placeholder="Nội dung chính / gạch đầu dòng của bài giảng..."
                        className="w-full px-3 py-1.5 rounded-lg bg-[#071530]/90 border border-cyan-400/20 focus:border-cyan-400/55 text-xs text-white placeholder:text-slate-400 outline-none resize-none"
                      />
                      <button
                        type="button"
                        data-sound="tap"
                        onClick={handleAddDraftSlide}
                        disabled={!newSlideTitle.trim() && !newSlideContent.trim()}
                        className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer transition"
                      >
                        + Thêm slide chữ
                      </button>
                    </div>

                    {draftSlides.length > 0 && (
                      <div className="space-y-1.5 max-h-36 overflow-y-auto custom-scrollbar">
                        {draftSlides.map((sl, idx) => (
                          <div
                            key={sl.id}
                            className="px-3 py-2 rounded-lg bg-[#040b19]/80 border border-cyan-400/15 flex items-center justify-between gap-2 text-xs text-slate-200"
                          >
                            <span className="truncate font-medium">
                              {idx + 1}. {sl.title} {sl.imageUrl ? '(Ảnh)' : ''}
                            </span>
                            <button
                              type="button"
                              data-sound="tap"
                              onClick={() => setDraftSlides((prev) => prev.filter((item) => item.id !== sl.id))}
                              className="text-slate-400 hover:text-rose-400 cursor-pointer transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      data-sound="success"
                      onClick={handleLaunchSlidePresentation}
                      disabled={draftSlides.length === 0}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer shadow-[0_8px_22px_-6px_rgba(34,211,238,0.55)]"
                    >
                      Trình chiếu lên phòng học ({draftSlides.length} slide)
                    </motion.button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Breakout Rooms Configuration & Group Switcher Modal */}
        <AnimatePresence>
          {showBreakoutModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 z-50 bg-[#020714]/80 backdrop-blur-md flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="eduflow-modal-glass w-full max-w-3xl rounded-2xl text-slate-100 p-5 sm:p-6 space-y-5 max-h-[90vh] flex flex-col"
              >
                <div className="flex items-center justify-between gap-3 shrink-0">
                  <div className="min-w-0">
                    <h3 className="font-['Outfit'] text-base font-bold text-white flex items-center gap-2">
                      <ArrowRightLeft className="w-4 h-4 text-indigo-300 shrink-0" />
                      <span>Breakout Rooms · Chia nhóm thảo luận</span>
                    </h3>
                    <p className="text-xs text-slate-300/80 mt-0.5">
                      {isHost
                        ? 'Chia lớp thành nhiều phòng nhỏ để học sinh trao đổi. Mỗi nhóm có phòng video và không gian trò chuyện riêng biệt.'
                        : 'Tham gia nhóm thảo luận được phân công hoặc quay lại phòng chính bất cứ lúc nào.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-sound="tap"
                    onClick={() => setShowBreakoutModal(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-200 hover:bg-cyan-500/15 cursor-pointer shrink-0 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {isHost ? (
                  <>
                    {/* Host Setup Controls */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-[#040b19]/70 border border-cyan-400/20 shrink-0">
                      <div>
                        <label className="block text-[11px] font-medium text-cyan-200/75 mb-1.5">Số lượng nhóm</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={1}
                            max={10}
                            value={breakoutDraftCount}
                            onChange={(e) => handleResizeDraftBreakoutGroups(Number(e.target.value) || 1)}
                            className="w-16 px-2.5 py-1.5 rounded-lg bg-[#071530]/90 border border-cyan-400/25 text-xs font-semibold text-white outline-none focus:border-cyan-400 tabular-nums"
                          />
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            data-sound="tap"
                            onClick={handleShuffleDraftBreakoutGroups}
                            title="Chia học sinh ngẫu nhiên đều vào các nhóm"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-xs font-medium text-indigo-100 cursor-pointer whitespace-nowrap transition"
                          >
                            <Shuffle className="w-3.5 h-3.5 text-indigo-300" />
                            <span>Chia tự động</span>
                          </motion.button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-cyan-200/75 mb-1.5">Thời gian thảo luận</label>
                        <select
                          value={breakoutDurationMins}
                          onChange={(e) => setBreakoutDurationMins(Number(e.target.value))}
                          className="w-full px-3 py-1.5 rounded-lg bg-[#071530]/90 border border-cyan-400/25 text-xs text-white outline-none focus:border-cyan-400"
                        >
                          <option value={0}>Không giới hạn thời gian</option>
                          <option value={5}>5 phút</option>
                          <option value={10}>10 phút</option>
                          <option value={15}>15 phút</option>
                          <option value={20}>20 phút</option>
                          <option value={30}>30 phút</option>
                        </select>
                      </div>

                      <div className="flex flex-col justify-end">
                        <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer py-1.5">
                          <input
                            type="checkbox"
                            checked={breakoutAllowSelfSelect}
                            onChange={(e) => setBreakoutAllowSelfSelect(e.target.checked)}
                            className="rounded border-cyan-400/30 bg-[#040b19] text-cyan-400 focus:ring-cyan-500"
                          />
                          <span>Cho phép học sinh tự chọn nhóm</span>
                        </label>
                      </div>
                    </div>

                    {/* Broadcast bar when live */}
                    {isBreakoutActive && (
                      <form onSubmit={handleSendBreakoutBroadcast} className="flex items-center gap-2 shrink-0">
                        <div className="relative flex-1">
                          <Megaphone className="w-3.5 h-3.5 text-cyan-300 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={breakoutBroadcastInput}
                            onChange={(e) => setBreakoutBroadcastInput(e.target.value)}
                            placeholder="Gửi thông báo tới tất cả các nhóm thảo luận..."
                            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 focus:border-cyan-400/60 outline-none text-xs text-white placeholder:text-slate-400"
                          />
                        </div>
                        <motion.button
                          type="submit"
                          whileTap={{ scale: 0.95 }}
                          data-sound="success"
                          disabled={!breakoutBroadcastInput.trim()}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shadow-[0_6px_18px_-5px_rgba(34,211,238,0.5)]"
                        >
                          Phát thông báo
                        </motion.button>
                      </form>
                    )}

                    {/* Groups Grid */}
                    <div className="flex-1 overflow-y-auto pr-1 space-y-4 custom-scrollbar">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {breakoutDraftGroups.map((grp, idx) => {
                          const liveGroup = breakoutState?.groups.find((g) => g.id === grp.id);
                          const assignedUsers = activeRoom.users.filter(
                            (u) => u.role !== 'host' && grp.memberIds.includes(u.id)
                          );
                          const isCurrentlyHere = selfCurrentBreakoutId === grp.id;
                          return (
                            <div
                              key={grp.id}
                              className={`p-3.5 rounded-xl border space-y-2.5 transition-colors ${
                                liveGroup?.helpRequestedBy
                                  ? 'bg-amber-950/35 border-amber-400/55 shadow-[0_0_24px_-8px_rgba(251,191,36,0.4)]'
                                  : isCurrentlyHere
                                    ? 'bg-indigo-950/40 border-indigo-400/45'
                                    : 'bg-[#040b19]/75 border-cyan-400/20'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <input
                                  type="text"
                                  value={grp.name}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setBreakoutDraftGroups((prev) =>
                                      prev.map((item) => (item.id === grp.id ? { ...item, name: val } : item))
                                    );
                                  }}
                                  placeholder={`Nhóm ${idx + 1}`}
                                  className="flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-[#071530]/90 border border-cyan-400/25 focus:border-indigo-400 text-xs font-semibold text-white outline-none"
                                />
                                {isBreakoutActive ? (
                                  isCurrentlyHere ? (
                                    <button
                                      type="button"
                                      data-sound="nav"
                                      onClick={handleLeaveBreakoutGroup}
                                      className="px-2.5 py-1 rounded-lg bg-white/[0.1] hover:bg-cyan-500/20 border border-cyan-400/25 text-xs font-semibold text-white cursor-pointer shrink-0 whitespace-nowrap transition"
                                    >
                                      Về phòng chính
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      data-sound="nav"
                                      onClick={() => handleEnterBreakoutGroup(grp.id)}
                                      className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-xs font-semibold text-white cursor-pointer shrink-0 whitespace-nowrap shadow-[0_4px_14px_-4px_rgba(99,102,241,0.55)] transition"
                                    >
                                      Vào nhóm
                                    </button>
                                  )
                                ) : (
                                  breakoutDraftGroups.length > 1 && (
                                    <button
                                      type="button"
                                      data-sound="tap"
                                      onClick={() => {
                                        setBreakoutDraftGroups((prev) => prev.filter((item) => item.id !== grp.id));
                                        setBreakoutDraftCount((c) => Math.max(1, c - 1));
                                      }}
                                      title="Xóa nhóm này"
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )
                                )}
                              </div>

                              <input
                                type="text"
                                value={grp.topic}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setBreakoutDraftGroups((prev) =>
                                    prev.map((item) => (item.id === grp.id ? { ...item, topic: val } : item))
                                  );
                                }}
                                placeholder="Chủ đề thảo luận của nhóm (tùy chọn)..."
                                className="w-full px-2.5 py-1.5 rounded-lg bg-[#071530]/80 border border-cyan-400/15 focus:border-indigo-400 text-[11px] text-slate-200 placeholder:text-slate-400 outline-none"
                              />

                              <div className="flex items-center justify-between text-[11px] text-slate-300/80">
                                <span className="tabular-nums">
                                  {assignedUsers.length} thành viên được phân
                                  {isBreakoutActive && liveGroup
                                    ? ` · ${liveGroup.activeParticipantIds.length} đang ở trong nhóm`
                                    : ''}
                                </span>
                                {liveGroup && (
                                  <span className="text-cyan-300 tabular-nums">
                                    {liveGroup.messages.filter((m) => m.type !== 'system').length} tin nhắn
                                  </span>
                                )}
                              </div>

                              {liveGroup?.helpRequestedBy && (
                                <div className="text-[11px] text-amber-300 flex items-center gap-1.5">
                                  <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                                  <span>{liveGroup.helpRequestedBy} đang cần hỗ trợ</span>
                                </div>
                              )}

                              {assignedUsers.length > 0 ? (
                                <div className="space-y-1.5 pt-1">
                                  {assignedUsers.map((u) => (
                                    <div
                                      key={u.id}
                                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#071530]/85 border border-cyan-400/15 text-xs"
                                    >
                                      <span className="truncate text-slate-100">{u.name}</span>
                                      <select
                                        value={grp.id}
                                        onChange={(e) => handleAssignDraftMember(u.id, e.target.value)}
                                        className="px-2 py-0.5 rounded bg-[#0c1f45] border border-cyan-400/25 text-[11px] text-cyan-100 outline-none cursor-pointer"
                                      >
                                        <option value="">Phòng chính</option>
                                        {breakoutDraftGroups.map((opt) => (
                                          <option key={opt.id} value={opt.id}>
                                            {opt.name}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-[11px] text-slate-400 italic py-1">Chưa có thành viên trong nhóm này.</p>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Unassigned Participants */}
                      {(() => {
                        const assignedSet = new Set(breakoutDraftGroups.flatMap((g) => g.memberIds));
                        const unassigned = activeRoom.users.filter((u) => u.role !== 'host' && !assignedSet.has(u.id));
                        if (unassigned.length === 0) return null;
                        return (
                          <div className="p-3.5 rounded-xl bg-[#040b19]/75 border border-cyan-400/20 space-y-2">
                            <p className="text-xs font-semibold text-cyan-100 tabular-nums">
                              Thành viên chưa phân nhóm ({unassigned.length})
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {unassigned.map((u) => (
                                <div
                                  key={u.id}
                                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#071530]/85 border border-cyan-400/15 text-xs"
                                >
                                  <span className="truncate text-slate-100">{u.name}</span>
                                  <select
                                    value=""
                                    onChange={(e) => handleAssignDraftMember(u.id, e.target.value)}
                                    className="px-2 py-0.5 rounded bg-[#0c1f45] border border-cyan-400/25 text-[11px] text-cyan-100 outline-none cursor-pointer"
                                  >
                                    <option value="">Chọn nhóm...</option>
                                    {breakoutDraftGroups.map((opt) => (
                                      <option key={opt.id} value={opt.id}>
                                        {opt.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Host Footer Actions */}
                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-cyan-400/20 shrink-0 flex-wrap">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        data-sound="tap"
                        onClick={() => {
                          const nextIdx = breakoutDraftGroups.length + 1;
                          setBreakoutDraftGroups((prev) => [
                            ...prev,
                            { id: `br_${nextIdx}_${Date.now().toString(36)}`, name: `Nhóm ${nextIdx}`, topic: '', memberIds: [] }
                          ]);
                          setBreakoutDraftCount((c) => c + 1);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-cyan-400/25 bg-white/[0.05] hover:bg-cyan-500/15 text-xs font-medium text-cyan-100 cursor-pointer transition"
                      >
                        <Plus className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Thêm nhóm</span>
                      </motion.button>

                      <div className="flex items-center gap-2 ml-auto">
                        {isBreakoutActive ? (
                          <>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              data-sound="success"
                              onClick={() => handleSaveBreakoutConfig(false)}
                              className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-cyan-500/20 border border-cyan-400/25 text-xs font-semibold text-white cursor-pointer transition"
                            >
                              Cập nhật thiết lập
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              data-sound="tap"
                              onClick={handleCloseBreakoutRooms}
                              className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-xs font-semibold text-white cursor-pointer shadow-[0_6px_18px_-5px_rgba(244,63,94,0.55)]"
                            >
                              Đóng tất cả phòng nhóm
                            </motion.button>
                          </>
                        ) : (
                          <>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              data-sound="tap"
                              onClick={() => handleSaveBreakoutConfig(false)}
                              className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-cyan-500/15 border border-cyan-400/20 text-xs font-semibold text-slate-200 cursor-pointer transition"
                            >
                              Lưu bản nháp
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              data-sound="success"
                              onClick={() => handleSaveBreakoutConfig(true)}
                              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-xs font-semibold text-white cursor-pointer inline-flex items-center gap-1.5 shadow-[0_8px_22px_-6px_rgba(99,102,241,0.6)]"
                            >
                              <DoorOpen className="w-4 h-4" />
                              <span>Mở các phòng nhóm</span>
                            </motion.button>
                          </>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  /* Participant Breakout Switcher View */
                  <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                    {activeBreakoutGroup && (
                      <div className="p-3.5 rounded-xl bg-indigo-950/45 border border-indigo-400/40 flex items-center justify-between gap-3 flex-wrap">
                        <div>
                          <p className="text-xs font-bold text-white">Bạn đang ở trong {activeBreakoutGroup.name}</p>
                          {activeBreakoutGroup.topic && (
                            <p className="text-[11px] text-indigo-200 mt-0.5">Chủ đề: {activeBreakoutGroup.topic}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            data-sound="tap"
                            onClick={handleRequestBreakoutHelp}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 text-xs font-semibold cursor-pointer transition"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>Yêu cầu hỗ trợ</span>
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            data-sound="nav"
                            onClick={handleLeaveBreakoutGroup}
                            className="px-3 py-1.5 rounded-lg bg-white/[0.1] hover:bg-cyan-500/20 border border-cyan-400/25 text-white text-xs font-semibold cursor-pointer transition"
                          >
                            Quay về phòng chính
                          </motion.button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(breakoutState?.groups || []).map((grp) => {
                        const canJoinThis = Boolean(
                          breakoutState?.allowSelfSelect || grp.memberIds.includes(clientSessionId)
                        );
                        const isInside = selfCurrentBreakoutId === grp.id;
                        const membersInGroup = activeRoom.users.filter((u) => u.currentBreakoutId === grp.id);
                        return (
                          <div
                            key={grp.id}
                            className={`p-3.5 rounded-xl border space-y-2.5 transition-colors ${
                              isInside
                                ? 'bg-indigo-950/40 border-indigo-400/50 shadow-[0_0_24px_-8px_rgba(99,102,241,0.45)]'
                                : 'bg-[#040b19]/75 border-cyan-400/20'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-['Outfit'] text-xs font-bold text-white truncate">{grp.name}</p>
                                {grp.topic && <p className="text-[11px] text-slate-300/80 truncate">{grp.topic}</p>}
                              </div>
                              {isInside ? (
                                <span className="text-[11px] font-semibold text-cyan-300 shrink-0">Đang tham gia</span>
                              ) : canJoinThis ? (
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.95 }}
                                  data-sound="nav"
                                  onClick={() => handleEnterBreakoutGroup(grp.id)}
                                  className="px-3 py-1 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white text-xs font-semibold cursor-pointer shrink-0 shadow-[0_4px_14px_-4px_rgba(99,102,241,0.55)]"
                                >
                                  Tham gia
                                </motion.button>
                              ) : (
                                <span className="text-[11px] text-slate-400 shrink-0">Không được phân</span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-300/75">
                              {membersInGroup.length > 0
                                ? `Đang có: ${membersInGroup.map((m) => m.name).join(', ')}`
                                : 'Chưa có thành viên nào vào phòng'}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  // ============================================================================
  // MAIN EDUFLOW HUB: 3 NAVIGATION BUTTONS (Messaging | Meetings | Calls)
  // ============================================================================
  const shell = (
    <div className="eduflow-shell-stage w-full h-[calc(100vh-116px)] min-h-[640px] rounded-2xl overflow-hidden text-slate-100 flex flex-col md:flex-row relative">
      <EduFlowLogoOverlay visible={logoSplash.visible} label={logoSplash.label} />
      {/* Incoming Call Notification Banner */}
      {incomingCall && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="fixed bottom-6 right-6 z-50 w-80 p-4 rounded-2xl eduflow-modal-glass border border-emerald-400/50 text-white flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(16,185,129,0.5)]">
              <PhoneIncoming className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-display font-bold truncate">{incomingCall.caller.name}</p>
              <p className="text-[11px] text-cyan-200/80">
                {incomingCall.callType === 'video' ? 'Đang gọi video EduFlow...' : 'Đang gọi thoại EduFlow...'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-sound="tap"
              onClick={() => void handleRespondIncomingCall(false)}
              className="p-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white cursor-pointer transition active:scale-95"
              title="Từ chối"
            >
              <PhoneOff className="w-4 h-4" />
            </button>
            <button
              type="button"
              data-sound="success"
              onClick={() => void handleRespondIncomingCall(true)}
              className="p-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-[#031225] cursor-pointer transition active:scale-95 shadow-[0_0_16px_rgba(16,185,129,0.45)]"
              title="Nghe máy"
            >
              <Phone className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* LEFT 3-BUTTON NAVIGATION RAIL (Messaging, Meetings, Calls) */}
      <nav
        aria-label="EduFlow Navigation"
        data-nav-dock="true"
        className="eduflow-rail-surface w-full md:w-52 border-b md:border-b-0 md:border-r p-2.5 md:py-4 md:px-3 flex md:flex-col justify-between gap-2 shrink-0"
      >
        <div className="flex md:flex-col gap-1.5 flex-1 overflow-x-auto md:overflow-visible">
          {/* EduFlow Animated Brand Lockup */}
          <button
            type="button"
            data-sound="tap"
            onClick={() => triggerLogoSplash('EduFlow', 950)}
            title="EduFlow"
            className="hidden md:flex items-center gap-2.5 px-3 py-2 mb-2 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] transition cursor-pointer group"
          >
            <EduFlowAnimatedLogo size="sm" />
            <span className="font-display text-sm font-bold tracking-tight text-white">EduFlow</span>
          </button>
          {(
            [
              {
                id: 'messaging',
                label: 'Messaging',
                icon: MessageCircle,
                accent: 'text-cyan-300',
                glow: 'from-cyan-500/22 via-indigo-500/18 to-sky-500/15 border-cyan-400/45 shadow-[0_10px_26px_-10px_rgba(34,211,238,0.45)]'
              },
              {
                id: 'meetings',
                label: 'Meetings',
                icon: CalendarDays,
                accent: 'text-emerald-300',
                glow: 'from-emerald-500/22 via-cyan-500/16 to-indigo-500/14 border-emerald-400/45 shadow-[0_10px_26px_-10px_rgba(16,185,129,0.42)]'
              },
              {
                id: 'calls',
                label: 'Calls',
                icon: Phone,
                accent: 'text-indigo-300',
                glow: 'from-indigo-500/25 via-violet-500/18 to-cyan-500/14 border-indigo-400/45 shadow-[0_10px_26px_-10px_rgba(99,102,241,0.42)]'
              }
            ] as Array<{ id: EduFlowNavSection; label: string; icon: any; accent: string; glow: string }>
          ).map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                data-sound="nav"
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveSection(item.id)}
                className={`relative flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 border ${
                  isActive
                    ? `bg-gradient-to-r ${item.glow} text-white`
                    : 'border-transparent text-slate-300/80 hover:text-white hover:bg-white/[0.06] hover:border-cyan-400/20'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 transition-transform duration-150 ${isActive ? `${item.accent} scale-105` : 'opacity-80'}`} />
                <span className="font-display tracking-tight">{item.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Active Minimized Call Quick Return in Left Rail (visible on Meetings / Calls) */}
        {activeRoom && isCallMinimized && activeSection !== 'messaging' && (
          <div className="hidden md:flex flex-col gap-2 p-3 rounded-2xl eduflow-live-meeting-card">
            <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-emerald-300">
              <span>In progress</span>
              <span className="font-mono tabular-nums text-cyan-200">{formatDuration(elapsedSeconds)}</span>
            </div>
            <p className="text-xs font-display font-semibold text-white truncate">{activeRoom.title}</p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-sound="success"
                onClick={restoreMinimizedMeet}
                className="flex-1 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-[#031226] text-[11px] font-bold cursor-pointer transition active:scale-95 whitespace-nowrap"
              >
                Return
              </button>
              <button
                type="button"
                data-sound="tap"
                onClick={() => handleLeaveClassroom(isHost)}
                className="px-2.5 py-1.5 rounded-full bg-rose-500/85 hover:bg-rose-500 text-white text-[11px] font-semibold cursor-pointer transition active:scale-95 whitespace-nowrap"
                title="Kết thúc cuộc gọi"
              >
                End
              </button>
            </div>
          </div>
        )}

        {/* Rail Footer Controls: Tactile Sound Toggle & Close */}
        <div className="hidden md:flex flex-col gap-1.5 pt-3 border-t border-cyan-400/15">
          <button
            type="button"
            data-sound="none"
            aria-pressed={soundEnabled}
            onClick={handleToggleSound}
            title={soundEnabled ? 'Tắt âm thanh phản hồi chạm' : 'Bật âm thanh phản hồi chạm'}
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-300/85 hover:text-white hover:bg-white/[0.06] transition cursor-pointer active:scale-95"
          >
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span>Âm thanh</span>
            </span>
            <span className={`text-[10px] font-semibold ${soundEnabled ? 'text-cyan-300' : 'text-slate-500'}`}>
              {soundEnabled ? 'Bật' : 'Tắt'}
            </span>
          </button>

          {onClose && (
            <button
              type="button"
              data-sound="tap"
              onClick={onClose}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-white/[0.06] transition cursor-pointer active:scale-95"
            >
              <X className="w-3.5 h-3.5" />
              <span>Đóng</span>
            </button>
          )}
        </div>
      </nav>

      {/* ===================================================================== */}
      {/* SECTION 1: MESSAGING (Deep Navy & Neon Atelier)                       */}
      {/* ===================================================================== */}
      <AnimatePresence mode="wait" initial={false}>
        {activeSection === 'messaging' && (
        <motion.div
          key="eduflow-section-messaging"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0"
        >
          {/* Left Spaces List */}
          <div className="eduflow-subrail-surface w-full lg:w-72 border-b lg:border-b-0 lg:border-r flex flex-col shrink-0">
            <div className="p-4 pb-3 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold tracking-tight text-white">Messaging</h2>
                <button
                  type="button"
                  data-sound="tap"
                  onClick={() => setShowCreateSpaceModal(true)}
                  title="Tạo Space hoặc cuộc trò chuyện mới"
                  className="p-1.5 rounded-lg border border-cyan-400/20 bg-white/[0.04] hover:bg-cyan-500/20 hover:border-cyan-400/50 text-cyan-200 transition cursor-pointer active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-0.5 rounded-xl bg-white/[0.04] border border-cyan-400/15">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'direct', label: 'Direct' },
                      { id: 'spaces', label: 'Spaces' }
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      data-sound="toggle"
                      onClick={() => setMessagingFilter(f.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                        messagingFilter === f.id
                          ? 'bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 text-white border border-cyan-400/40 shadow-[0_0_14px_-4px_rgba(34,211,238,0.45)]'
                          : 'border border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  data-sound="toggle"
                  onClick={() => setShowMessagingSearch((v) => !v)}
                  title="Lọc cuộc trò chuyện"
                  className={`p-1.5 rounded-lg border transition cursor-pointer active:scale-95 ${
                    showMessagingSearch
                      ? 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200'
                      : 'border-transparent hover:bg-white/[0.06] text-slate-400 hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>

              {showMessagingSearch && (
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-cyan-300/70 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={messagingSearch}
                    onChange={(e) => setMessagingSearch(e.target.value)}
                    placeholder="Tìm tên Space hoặc người dùng..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#040b19]/80 border border-cyan-400/25 text-xs text-white placeholder:text-slate-400 outline-none focus:border-cyan-400 transition"
                  />
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1.5 custom-scrollbar max-h-56 lg:max-h-none">
              {/* Minimized Active Meeting Row */}
              {activeRoom && isCallMinimized && (
                <div className="mb-2 px-3 py-2.5 rounded-2xl eduflow-live-meeting-card flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                    <CalendarDays className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-display font-semibold text-white truncate">
                      {activeRoom.roomId.startsWith('CALL-') ? 'Ongoing call' : 'Instant meeting'}
                    </p>
                    <p className="text-[11px] text-emerald-200/80 truncate">
                      {activeRoom.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-0.5 text-xs font-medium text-cyan-200 tabular-nums">
                      <span>{activeRoom.users.length}</span>
                      <User className="w-3.5 h-3.5" />
                    </span>
                    <button
                      type="button"
                      data-sound="success"
                      onClick={restoreMinimizedMeet}
                      className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-[#031225] text-xs font-bold transition cursor-pointer active:scale-95 whitespace-nowrap"
                    >
                      Return
                    </button>
                  </div>
                </div>
              )}

              {filteredSpaces.map((sp) => {
                const isSelected = sp.id === selectedSpace?.id;
                return (
                  <motion.button
                    key={sp.id}
                    type="button"
                    data-sound="nav"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setSelectedSpaceId(sp.id);
                      setSpaceSubTab('messages');
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-all duration-150 cursor-pointer border ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-500/20 via-indigo-500/18 to-sky-500/12 border-cyan-400/45 text-white shadow-[0_10px_24px_-12px_rgba(34,211,238,0.45)]'
                        : 'border-transparent text-slate-300 hover:text-white hover:bg-white/[0.05] hover:border-cyan-400/20'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-display font-bold shrink-0 ${
                        isSelected
                          ? 'bg-gradient-to-br from-cyan-400 to-indigo-500 text-[#031126] shadow-[0_0_16px_rgba(34,211,238,0.4)]'
                          : 'bg-slate-700/70 text-slate-100 border border-white/10'
                      }`}
                    >
                      {sp.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate">{sp.name}</p>
                    </div>
                    {starredSpaces[sp.id] && <Star className="w-3.5 h-3.5 text-amber-400 fill-current shrink-0 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]" />}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Right Selected Space Detail */}
          {selectedSpace && (
            <div className="eduflow-workspace-surface flex-1 flex flex-col min-w-0 min-h-0">
              {/* Space Header */}
              <div className="px-5 pt-4 pb-2.5 border-b border-white/[0.08] bg-[#050a18]/60 backdrop-blur-md space-y-3 shrink-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
                    <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-white truncate">
                      {selectedSpace.name}
                    </h2>
                    <button
                      type="button"
                      data-sound="toggle"
                      aria-pressed={Boolean(starredSpaces[selectedSpace.id])}
                      onClick={() =>
                        setStarredSpaces((prev) => ({ ...prev, [selectedSpace.id]: !prev[selectedSpace.id] }))
                      }
                      className="text-slate-400 hover:text-amber-300 transition cursor-pointer active:scale-90"
                      title="Đánh dấu yêu thích"
                    >
                      <Star
                        className={`w-4 h-4 ${starredSpaces[selectedSpace.id] ? 'text-amber-400 fill-current drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]' : ''}`}
                      />
                    </button>
                    {(() => {
                      const spaceCode = getSpaceRoomCode(selectedSpace.id);
                      const tagId = `space-header-${selectedSpace.id}`;
                      return (
                        <button
                          type="button"
                          data-sound="success"
                          onClick={() => handleCopyCode(spaceCode, tagId)}
                          title="Sao chép mã lớp học để nhập vào ô Join"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#080f22]/90 border border-white/15 hover:border-cyan-400/65 text-[11px] font-mono font-semibold text-cyan-200 transition cursor-pointer active:scale-95 whitespace-nowrap"
                        >
                          <span>Mã: {spaceCode}</span>
                          {copiedCodeId === tagId ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3 text-cyan-300/70" />
                          )}
                        </button>
                      );
                    })()}
                  </div>

                  {/* Emerald-Teal Live Timer or Neon Meet CTA */}
                  {activeRoom && (!activeRoom.spaceId || activeRoom.spaceId === selectedSpace.id) ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        data-sound="success"
                        onClick={restoreMinimizedMeet}
                        title="Quay lại cuộc gọi"
                        className="px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-[#031225] text-xs font-bold transition cursor-pointer shadow-[0_0_20px_-2px_rgba(16,185,129,0.55)] whitespace-nowrap font-mono tabular-nums active:scale-95"
                      >
                        {formatDuration(elapsedSeconds)}
                      </button>
                      <button
                        type="button"
                        data-sound="tap"
                        onClick={() => handleLeaveClassroom(isHost)}
                        title="Kết thúc cuộc gọi"
                        className="p-2 rounded-full bg-rose-500/15 border border-rose-400/35 hover:bg-rose-500 text-rose-300 hover:text-white transition cursor-pointer active:scale-95"
                      >
                        <PhoneOff className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <motion.button
                      type="button"
                      data-sound="success"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleStartMeetFromSpace}
                      className="px-5 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 text-[#031225] text-xs font-display font-bold transition cursor-pointer shadow-[0_8px_24px_-6px_rgba(16,185,129,0.65)] hover:shadow-[0_12px_28px_-4px_rgba(45,212,191,0.75)] whitespace-nowrap shrink-0"
                    >
                      Meet
                    </motion.button>
                  )}
                </div>

                {/* Sub-tabs: Messages | People | Content | Meetings */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    {(
                      [
                        { id: 'messages', label: 'Messages' },
                        { id: 'people', label: `People (${Math.max(1, selectedSpace.members.length)})` },
                        { id: 'content', label: `Content${spaceSharedAttachments.length ? ` (${spaceSharedAttachments.length})` : ''}` },
                        { id: 'meetings', label: 'Meetings' }
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        data-sound="nav"
                        onClick={() => setSpaceSubTab(t.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 border ${
                          spaceSubTab === t.id
                            ? 'bg-gradient-to-r from-cyan-500/22 to-indigo-500/22 border-cyan-400/45 text-white shadow-[0_6px_18px_-6px_rgba(34,211,238,0.4)]'
                            : 'border-transparent text-slate-400 hover:text-white hover:bg-white/[0.05]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    data-sound="tap"
                    onClick={() => {
                      setActiveSection('meetings');
                      setMeetingModalMode('avcheck');
                    }}
                    title="Kiểm tra Camera & Micro"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-200 hover:bg-white/[0.06] transition cursor-pointer active:scale-95"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sub-tab Content with Smooth Transitions */}
              <AnimatePresence mode="wait" initial={false}>
                {spaceSubTab === 'messages' && (
                  <motion.div
                    key="subtab-messages"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
                    className="flex-1 flex flex-col min-h-0 min-w-0"
                  >
                    <div className="flex-1 overflow-y-auto px-5 py-6 space-y-5 custom-scrollbar">
                      {/* Welcome Prompt & Quick Share Buttons */}
                      <div className="text-center space-y-3 pb-5 border-b border-cyan-400/15">
                        <p className="text-xs text-slate-300/80">
                          Start your first conversation or create a space to chat and collaborate.
                        </p>
                        <div className="flex items-center justify-center gap-2.5 flex-wrap">
                          <button
                            type="button"
                            data-sound="tap"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploadingFile}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/15 bg-[#080f22]/85 hover:bg-white/[0.08] hover:border-cyan-400/50 text-xs font-semibold text-cyan-100 transition cursor-pointer active:scale-95 whitespace-nowrap"
                          >
                            <Paperclip className="w-3.5 h-3.5 text-cyan-300" />
                            <span>{uploadingFile ? 'Đang tải...' : 'Share a file'}</span>
                          </button>
                          <button
                            type="button"
                            data-sound="tap"
                            onClick={() => imageInputRef.current?.click()}
                            disabled={uploadingFile}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/15 bg-[#080f22]/85 hover:bg-white/[0.08] hover:border-sky-400/50 text-xs font-semibold text-sky-100 transition cursor-pointer active:scale-95 whitespace-nowrap"
                          >
                            <ImageIcon className="w-3.5 h-3.5 text-sky-300" />
                            <span>{uploadingFile ? 'Đang tải...' : 'Share an image'}</span>
                          </button>
                          <button
                            type="button"
                            data-sound="tap"
                            onClick={() => setShowGifPicker((v) => !v)}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/15 bg-[#080f22]/85 hover:bg-white/[0.08] hover:border-indigo-400/50 text-xs font-semibold text-indigo-100 transition cursor-pointer active:scale-95 whitespace-nowrap"
                          >
                            <Sticker className="w-3.5 h-3.5 text-indigo-300" />
                            <span>Send a GIF</span>
                          </button>
                        </div>
                      </div>

                      {/* Message Feed */}
                      <div className="space-y-4">
                        {selectedSpace.messages.map((msg) => {
                          const isMe = msg.senderId === clientSessionId;
                          const mtg = msg.meetingInfo;
                          const isMtgLive = mtg?.status === 'in_progress';
                          const isCurrentRoom = Boolean(mtg && activeRoom?.roomId === mtg.roomId);
                          const liveDurationText = mtg
                            ? isCurrentRoom
                              ? formatDuration(elapsedSeconds)
                              : formatDuration(Math.max(0, Math.floor((Date.now() - mtg.startedAt) / 1000)))
                            : '00:00';

                          return (
                            <div key={msg.id} className="space-y-2">
                              <div className="flex items-start gap-3">
                                <div className="relative shrink-0">
                                  <Avatar
                                    src={msg.senderAvatar}
                                    fallbackText={isMe ? studentProfile?.name || 'B' : msg.senderName || 'E'}
                                    sizeClassName="w-8 h-8 rounded-full ring-1 ring-cyan-400/30"
                                    bgClassName={msg.senderId === 'eduflow-system' ? 'bg-gradient-to-br from-cyan-500 to-indigo-600' : 'bg-gradient-to-br from-indigo-500 to-sky-500'}
                                    textClassName="text-xs font-bold text-white"
                                  />
                                  {mtg ? (
                                    <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-amber-500 ring-2 ring-[#07142e] flex items-center justify-center">
                                      <Video className="w-2 h-2 text-white fill-current" />
                                    </span>
                                  ) : (
                                    ((isMe && socketConnected) ||
                                      onlineUsers.some((u) => u.userId === msg.senderId || u.name === msg.senderName)) && (
                                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#07142e]" />
                                    )
                                  )}
                                </div>
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="flex items-baseline gap-2">
                                    <span className="text-xs font-display font-semibold text-white">
                                      {isMe ? 'You' : msg.senderName}
                                    </span>
                                    <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                                      {mtg ? formatClock12h(mtg.startedAt) : msg.timestamp}
                                    </span>
                                  </div>

                                  {/* Structured In-Progress / Ended Meeting Card */}
                                  {mtg ? (
                                    isMtgLive ? (
                                      <div
                                        onClick={() => {
                                          if (isCurrentRoom) {
                                            restoreMinimizedMeet();
                                          } else {
                                            joinMeetingRoom(mtg.roomId);
                                          }
                                        }}
                                        className="eduflow-live-meeting-card mt-1 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 cursor-pointer"
                                      >
                                        <div className="min-w-0">
                                          <p className="text-xs sm:text-[13px] font-display font-semibold text-white truncate">
                                            {mtg.title}
                                          </p>
                                          <div className="flex items-center gap-2 flex-wrap mt-1">
                                            <p className="text-xs font-semibold text-emerald-300 font-mono tabular-nums">
                                              In progress · {liveDurationText}
                                            </p>
                                            <button
                                              type="button"
                                              data-sound="success"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleCopyCode(mtg.roomId, `msg-mtg-${mtg.roomId}`);
                                              }}
                                              title="Sao chép mã lớp học"
                                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.08] border border-cyan-400/25 text-[10px] font-mono font-semibold text-cyan-200 hover:border-cyan-400/60 cursor-pointer"
                                            >
                                              <span>Mã: {mtg.roomId}</span>
                                              {copiedCodeId === `msg-mtg-${mtg.roomId}` ? (
                                                <Check className="w-2.5 h-2.5 text-emerald-400" />
                                              ) : (
                                                <Copy className="w-2.5 h-2.5" />
                                              )}
                                            </button>
                                          </div>
                                        </div>
                                        <button
                                          type="button"
                                          data-sound="success"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            if (isCurrentRoom) {
                                              setDrawerTab('chat');
                                              setIsDrawerOpen(true);
                                              restoreMinimizedMeet();
                                            } else {
                                              joinMeetingRoom(mtg.roomId);
                                            }
                                          }}
                                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-emerald-400/40 hover:bg-emerald-500/25 text-xs font-semibold text-white transition cursor-pointer shrink-0 active:scale-95 whitespace-nowrap"
                                        >
                                          <MessageSquare className="w-3.5 h-3.5 text-emerald-300" />
                                          <span>{isCurrentRoom ? 'Chat' : 'Join'}</span>
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="eduflow-ended-meeting-card mt-1 rounded-2xl px-4 py-3 space-y-0.5">
                                        <p className="text-xs sm:text-[13px] font-display font-semibold text-white truncate">
                                          {mtg.title}
                                        </p>
                                        <p className="text-xs text-slate-300/80 font-mono tabular-nums">
                                          {formatMeetingRange(mtg.startedAt, mtg.endedAt || mtg.startedAt)}
                                        </p>
                                      </div>
                                    )
                                  ) : (
                                    msg.text && (
                                      <p className="text-xs sm:text-[13px] text-slate-200 whitespace-pre-wrap leading-relaxed">
                                        {msg.text}
                                      </p>
                                    )
                                  )}

                                  {msg.attachment && (
                                    <div className="pt-1">
                                      {msg.attachment.kind === 'gif' ? (
                                        <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-[0_10px_24px_-8px_rgba(34,211,238,0.45)]">
                                          <span className="text-2xl">{msg.attachment.url}</span>
                                          <span className="text-xs font-semibold">{msg.attachment.name}</span>
                                        </div>
                                      ) : msg.attachment.kind === 'image' ? (
                                        <a
                                          href={msg.attachment.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-block rounded-xl overflow-hidden border border-cyan-400/25 max-w-xs"
                                        >
                                          <img
                                            src={msg.attachment.url}
                                            alt={msg.attachment.name}
                                            className="max-h-48 object-cover"
                                          />
                                        </a>
                                      ) : (
                                        <a
                                          href={msg.attachment.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="eduflow-glass-card inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl"
                                        >
                                          <FileText className="w-4 h-4 text-cyan-300 shrink-0" />
                                          <div className="text-left">
                                            <p className="text-xs font-medium text-white">
                                              {msg.attachment.name}
                                            </p>
                                            {msg.attachment.size && (
                                              <p className="text-[10px] text-slate-400">{msg.attachment.size}</p>
                                            )}
                                          </div>
                                        </a>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {mtg && mtg.status === 'ended' && (
                                <p className="text-center text-xs text-slate-400 pt-1">
                                  {mtg.peakParticipants <= 1
                                    ? `${isMe ? 'You' : mtg.hostName} started a meeting but no one was available. ${formatClock12h(mtg.endedAt || mtg.startedAt)}`
                                    : `${isMe ? 'You' : mtg.hostName} ended a meeting (${mtg.peakParticipants} participants). ${formatClock12h(mtg.endedAt || mtg.startedAt)}`}
                                </p>
                              )}
                            </div>
                          );
                        })}
                        <div ref={spaceMessagesEndRef} />
                      </div>
                    </div>

                    {/* Composer Area */}
                    <div className="px-5 pb-3 pt-2.5 border-t border-white/[0.08] bg-[#050a18]/75 backdrop-blur-md relative shrink-0">
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        onChange={handleUploadSpaceFile}
                      />
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleUploadSpaceFile}
                      />

                      {/* Emoji / Sticker Popovers */}
                      {showEmojiPicker && (
                        <div className="eduflow-modal-glass absolute bottom-full left-5 mb-2 p-2 rounded-xl flex items-center gap-1 z-30">
                          {QUICK_EMOJIS.map((em) => (
                            <button
                              key={em}
                              type="button"
                              data-sound="tap"
                              onClick={() => {
                                setSpaceDraft((d) => d + em);
                                setShowEmojiPicker(false);
                              }}
                              className="w-8 h-8 rounded-lg hover:bg-cyan-500/20 text-base flex items-center justify-center cursor-pointer transition active:scale-90"
                            >
                              {em}
                            </button>
                          ))}
                        </div>
                      )}

                      {showGifPicker && (
                        <div className="eduflow-modal-glass absolute bottom-full left-5 mb-2 p-3 rounded-xl z-30 w-72">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-display font-semibold text-white">Chọn Sticker / GIF</span>
                            <button type="button" data-sound="tap" onClick={() => setShowGifPicker(false)} className="text-slate-400 hover:text-white cursor-pointer">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {QUICK_STICKERS.map((st) => (
                              <button
                                key={st.label}
                                type="button"
                                data-sound="success"
                                onClick={() =>
                                  handleSendSpaceMessage(
                                    { name: st.label, url: st.emoji, kind: 'gif' },
                                    ''
                                  )
                                }
                                className={`p-2 rounded-xl bg-gradient-to-r ${st.bg} text-white text-left text-xs font-semibold flex items-center gap-2 hover:brightness-110 transition cursor-pointer active:scale-95`}
                              >
                                <span className="text-lg">{st.emoji}</span>
                                <span className="truncate">{st.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Formatting Toolbar */}
                      <div className="flex items-center justify-between gap-2 pb-2 text-slate-400">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            data-sound="tap"
                            onClick={() => fileInputRef.current?.click()}
                            title="Đính kèm tệp"
                            className="p-1.5 rounded-lg hover:bg-white/[0.08] hover:text-cyan-300 transition cursor-pointer active:scale-95"
                          >
                            <Paperclip className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            data-sound="tap"
                            onClick={() => setSpaceDraft((d) => `${d} \`công thức\` `)}
                            title="Định dạng mã / công thức"
                            className="p-1.5 rounded-lg hover:bg-white/[0.08] hover:text-cyan-300 transition cursor-pointer active:scale-95"
                          >
                            <Code className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            data-sound="tap"
                            onClick={() => {
                              setShowEmojiPicker((v) => !v);
                              setShowGifPicker(false);
                            }}
                            title="Chèn Emoji"
                            className="p-1.5 rounded-lg hover:bg-white/[0.08] hover:text-amber-300 transition cursor-pointer active:scale-95"
                          >
                            <Smile className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            data-sound="tap"
                            onClick={() => {
                              setShowEmojiPicker(false);
                              setShowGifPicker(false);
                              imageInputRef.current?.click();
                            }}
                            disabled={uploadingFile}
                            title="Gửi hình ảnh"
                            className="p-1.5 rounded-lg hover:bg-white/[0.08] hover:text-sky-300 transition cursor-pointer active:scale-95 disabled:opacity-50"
                          >
                            <ImageIcon className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            data-sound="tap"
                            onClick={() => {
                              setShowGifPicker((v) => !v);
                              setShowEmojiPicker(false);
                            }}
                            title="Gửi Sticker / GIF"
                            className="p-1.5 rounded-lg hover:bg-white/[0.08] hover:text-indigo-300 transition cursor-pointer active:scale-95"
                          >
                            <Sticker className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            data-sound="tap"
                            onClick={() => setSpaceDraft((d) => `${d}@`)}
                            title="Nhắc tên (@)"
                            className="p-1.5 rounded-lg hover:bg-white/[0.08] hover:text-emerald-300 transition cursor-pointer active:scale-95"
                          >
                            <AtSign className="w-4 h-4" />
                          </button>
                        </div>
                        <span className="text-[11px] text-slate-400 hidden sm:inline">
                          Shift + Enter for a new line
                        </span>
                      </div>

                      {/* Input Box */}
                      <div className="flex items-end gap-2">
                        <textarea
                          rows={2}
                          maxLength={5000}
                          value={spaceDraft}
                          onChange={(e) => setSpaceDraft(e.target.value)}
                          onPaste={(e) => {
                            const items = Array.from(e.clipboardData?.items || []);
                            const imgItem = items.find((item) => item.type.startsWith('image/'));
                            const file = imgItem?.getAsFile();
                            if (file) {
                              e.preventDefault();
                              void uploadSpaceFile(file);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSendSpaceMessage();
                            }
                          }}
                          placeholder={`Write a message to ${selectedSpace.name}`}
                          className="flex-1 bg-transparent resize-none outline-none text-xs sm:text-sm text-white placeholder:text-slate-400/80 py-1"
                        />
                        <button
                          type="button"
                          data-sound="success"
                          onClick={() => handleSendSpaceMessage()}
                          disabled={!spaceDraft.trim()}
                          className="p-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 hover:brightness-110 disabled:opacity-35 text-[#031126] transition cursor-pointer shrink-0 shadow-[0_6px_18px_-4px_rgba(34,211,238,0.55)] active:scale-95"
                          title="Gửi tin nhắn"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="text-right text-[11px] text-slate-400/80 font-mono tabular-nums mt-1">
                        {spaceDraft.length}/5000
                      </div>
                    </div>
                  </motion.div>
                )}

                {spaceSubTab === 'people' && (
                  <motion.div
                    key="subtab-people"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
                    className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar"
                  >
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <h3 className="text-xs font-bold text-cyan-200/80 uppercase tracking-wider">
                        Thành viên trong {selectedSpace.name}
                      </h3>
                      <button
                        type="button"
                        data-sound="tap"
                        onClick={() => {
                          setAddPeopleError(null);
                          setAddPeopleQuery('');
                          setShowAddPeopleModal(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 hover:bg-cyan-500/20 text-xs font-semibold text-cyan-100 transition cursor-pointer shrink-0 active:scale-95 whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Add people</span>
                      </button>
                    </div>
                    {(selectedSpace.members.length > 0
                      ? selectedSpace.members
                      : [{ id: clientSessionId, name: studentProfile?.name || 'Bạn', avatar: studentProfile?.avatar, online: true }]
                    ).map((m) => {
                      const onlineMatch = onlineUsers.find((u) => u.userId === m.id || u.name === m.name);
                      const isSelf = m.id === clientSessionId;
                      return (
                        <div
                          key={m.id}
                          className="eduflow-glass-card p-3.5 rounded-2xl flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar
                              src={m.avatar}
                              fallbackText={m.name}
                              sizeClassName="w-9 h-9 rounded-full ring-1 ring-cyan-400/35"
                              bgClassName="bg-gradient-to-br from-cyan-500 to-indigo-600"
                              textClassName="text-xs font-bold text-white"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-display font-semibold text-white truncate">
                                {m.name} {isSelf ? '(Bạn)' : ''}
                              </p>
                              <p className={`text-[11px] ${onlineMatch || isSelf ? 'text-emerald-300' : 'text-slate-400'}`}>
                                {onlineMatch || isSelf ? 'Đang trực tuyến' : 'Ngoại tuyến'}
                              </p>
                            </div>
                          </div>
                          {!isSelf && onlineMatch && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                data-sound="success"
                                onClick={() => void handleStartCall(onlineMatch, 'audio')}
                                className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500 hover:text-[#031225] transition cursor-pointer active:scale-95"
                                title="Gọi thoại"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                data-sound="success"
                                onClick={() => void handleStartCall(onlineMatch, 'video')}
                                className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 hover:bg-cyan-400 hover:text-[#031225] transition cursor-pointer active:scale-95"
                                title="Gọi video"
                              >
                                <Video className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </motion.div>
                )}

                {spaceSubTab === 'content' && (
                  <motion.div
                    key="subtab-content"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
                    className="flex-1 overflow-y-auto p-5 custom-scrollbar"
                  >
                    {spaceSharedAttachments.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {spaceSharedAttachments.map((m) => (
                          <div
                            key={m.id}
                            className="eduflow-glass-card p-3.5 rounded-2xl flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FolderOpen className="w-5 h-5 text-cyan-300 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-white truncate">{m.attachment?.name}</p>
                                <p className="text-[11px] text-slate-400">
                                  {m.senderName} · {m.timestamp}
                                </p>
                              </div>
                            </div>
                            {m.attachment?.kind !== 'gif' && m.attachment?.url && (
                              <a
                                href={m.attachment.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1 rounded-lg bg-gradient-to-r from-cyan-400 to-indigo-500 text-[#031126] text-[11px] font-bold shrink-0"
                              >
                                Mở
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 text-center text-xs text-slate-400">
                        Chưa có tệp nào được chia sẻ trong không gian này. Hãy bấm <strong className="text-cyan-300">Share a file</strong> ở tab Messages.
                      </div>
                    )}
                  </motion.div>
                )}

                {spaceSubTab === 'meetings' && (
                  <motion.div
                    key="subtab-meetings"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
                    className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar"
                  >
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div>
                        <h3 className="font-display text-sm font-bold text-white">Cuộc họp trong {selectedSpace.name}</h3>
                        <div className="flex items-center gap-2 flex-wrap mt-1">
                          <p className="text-xs text-slate-300/80">
                            Bắt đầu phòng học trực tuyến tức thì hoặc sao chép mã lớp để vào từ Join.
                          </p>
                          {(() => {
                            const spaceCode = getSpaceRoomCode(selectedSpace.id);
                            const tagId = `space-meetings-${selectedSpace.id}`;
                            return (
                              <button
                                type="button"
                                data-sound="success"
                                onClick={() => handleCopyCode(spaceCode, tagId)}
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#080f22] border border-white/15 text-[11px] font-mono font-semibold text-cyan-200 hover:border-cyan-400/65 cursor-pointer transition"
                              >
                                <span>Mã Space: {spaceCode}</span>
                                {copiedCodeId === tagId ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3 text-cyan-300/75" />
                                )}
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                      <button
                        type="button"
                        data-sound="success"
                        onClick={handleStartMeetFromSpace}
                        className="px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-[#031225] text-xs font-bold cursor-pointer shrink-0 shadow-[0_8px_22px_-6px_rgba(16,185,129,0.55)] active:scale-95 whitespace-nowrap"
                      >
                        Bắt đầu Meet ngay
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {scheduledMeetings.map((mtg) => {
                        const isEditing = editingScheduledId === mtg.id;
                        const copyTag = `sp-sched-${mtg.id}`;
                        return (
                          <div
                            key={mtg.id}
                            className="eduflow-glass-card p-3.5 rounded-2xl flex items-center justify-between gap-3 flex-wrap"
                          >
                            <div className="min-w-0 flex-1">
                              {isEditing ? (
                                <div className="flex items-center gap-2 mb-1">
                                  <input
                                    type="text"
                                    autoFocus
                                    value={editingScheduledTitle}
                                    onChange={(e) => setEditingScheduledTitle(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleSaveScheduledTitle(mtg.id);
                                      if (e.key === 'Escape') setEditingScheduledId(null);
                                    }}
                                    className="flex-1 min-w-[160px] px-2.5 py-1 rounded-lg bg-[#040b19] border border-cyan-400 text-xs font-semibold text-white outline-none"
                                  />
                                  <button
                                    type="button"
                                    data-sound="success"
                                    onClick={() => handleSaveScheduledTitle(mtg.id)}
                                    className="px-2.5 py-1 rounded-lg bg-cyan-400 text-[#031126] text-[11px] font-bold cursor-pointer"
                                  >
                                    Lưu
                                  </button>
                                  <button
                                    type="button"
                                    data-sound="tap"
                                    onClick={() => setEditingScheduledId(null)}
                                    className="px-2 py-1 rounded-lg text-[11px] text-slate-400 hover:text-white cursor-pointer"
                                  >
                                    Hủy
                                  </button>
                                </div>
                              ) : (
                                <p className="text-xs font-display font-semibold text-white truncate">{mtg.title}</p>
                              )}
                              <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                                {mtg.date} · {mtg.time} ({mtg.durationMins} phút) · Mã:{' '}
                                <span className="font-mono font-semibold text-cyan-300">{mtg.roomId}</span>
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                data-sound="success"
                                onClick={() => handleCopyCode(mtg.roomId, copyTag)}
                                title="Copy mã lớp học"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-cyan-400/25 bg-white/[0.04] hover:bg-cyan-500/15 text-[11px] font-medium text-cyan-100 cursor-pointer transition active:scale-95 whitespace-nowrap"
                              >
                                {copiedCodeId === copyTag ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span>Đã chép</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy mã</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                data-sound="tap"
                                onClick={() => {
                                  setEditingScheduledId(mtg.id);
                                  setEditingScheduledTitle(mtg.title);
                                }}
                                title="Sửa tên lớp học"
                                className="p-1.5 rounded-lg border border-indigo-400/25 bg-white/[0.04] hover:bg-indigo-500/20 text-indigo-200 cursor-pointer transition active:scale-95"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                data-sound="success"
                                onClick={() => joinMeetingRoom(mtg.roomId)}
                                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-indigo-500 hover:brightness-110 text-[#031126] text-xs font-bold cursor-pointer transition active:scale-95 whitespace-nowrap"
                              >
                                Vào lớp
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 2: MEETINGS (Deep Navy & Neon Hub)                            */}
      {/* ===================================================================== */}
      {activeSection === 'meetings' && (
        <motion.div
          key="eduflow-section-meetings"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="eduflow-workspace-surface flex-1 flex flex-col min-w-0 min-h-0 overflow-y-auto p-5 sm:p-8 custom-scrollbar"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-3 pb-4">
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">Meetings</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-sound="tap"
                onClick={() => setMeetingModalMode('avcheck')}
                title="Kiểm tra Camera & Micro"
                className="p-2 rounded-full border border-white/15 bg-[#080f22]/85 hover:bg-white/[0.08] hover:border-cyan-400/55 text-cyan-200 transition cursor-pointer active:scale-95"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-sound="toggle"
                onClick={() => setMeetingsCollapsed((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/15 bg-[#080f22]/85 hover:bg-white/[0.08] hover:border-cyan-400/55 text-xs font-semibold text-slate-200 transition cursor-pointer active:scale-95 whitespace-nowrap"
              >
                <span>{meetingsCollapsed ? 'Expand' : 'Collapse'}</span>
                {meetingsCollapsed ? <ChevronDown className="w-3.5 h-3.5 text-cyan-300" /> : <ChevronUp className="w-3.5 h-3.5 text-cyan-300" />}
              </button>
            </div>
          </div>

          {/* 3 Neon Orb Action Buttons: Start | Join | Schedule */}
          <AnimatePresence initial={false}>
            {!meetingsCollapsed && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="py-7 flex items-center justify-center flex-wrap gap-10 sm:gap-16 border-b border-cyan-400/15"
              >
                <button
                  type="button"
                  data-sound="tap"
                  onClick={() => setMeetingModalMode('start')}
                  className="flex flex-col items-center gap-2.5 group cursor-pointer"
                >
                  <div className="eduflow-orb-btn w-13 h-13 rounded-full bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-400 text-white flex items-center justify-center shadow-[0_12px_28px_-6px_rgba(59,130,246,0.65)] ring-1 ring-white/25">
                    <Video className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-display font-semibold text-slate-200 group-hover:text-cyan-300 transition">Start</span>
                </button>

                <button
                  type="button"
                  data-sound="success"
                  onClick={() => {
                    setMeetingError(null);
                    setMeetingModalMode('join');
                  }}
                  className="flex flex-col items-center gap-2.5 group cursor-pointer"
                >
                  <div className="eduflow-orb-btn w-13 h-13 rounded-full bg-gradient-to-br from-emerald-500 via-teal-400 to-cyan-400 text-[#031225] flex items-center justify-center shadow-[0_12px_28px_-6px_rgba(16,185,129,0.65)] ring-1 ring-white/30">
                    <LogIn className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-display font-semibold text-slate-200 group-hover:text-emerald-300 transition">Join</span>
                </button>

                <button
                  type="button"
                  data-sound="tap"
                  onClick={() => setMeetingModalMode('schedule')}
                  className="flex flex-col items-center gap-2.5 group cursor-pointer"
                >
                  <div className="eduflow-orb-btn w-13 h-13 rounded-full bg-gradient-to-br from-violet-500 via-indigo-500 to-sky-400 text-white flex items-center justify-center shadow-[0_12px_28px_-6px_rgba(139,92,246,0.65)] ring-1 ring-white/25">
                    <CalendarPlus className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-display font-semibold text-slate-200 group-hover:text-indigo-300 transition">Schedule</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error Notice */}
          {meetingError && (
            <div className="mt-4 max-w-2xl mx-auto w-full flex items-center justify-between gap-2 p-3 rounded-xl bg-rose-950/60 border border-rose-400/40 text-xs text-rose-200">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{meetingError}</span>
              </div>
              <button type="button" data-sound="tap" onClick={() => setMeetingError(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Let's get you ready for meetings */}
          <div className="py-8 max-w-2xl mx-auto w-full space-y-6">
            <h3 className="text-center font-display text-base sm:text-lg font-bold tracking-tight text-white">
              Let&apos;s get you ready for meetings
            </h3>

            <div className="max-w-md mx-auto">
              {/* Readiness Card */}
              <div className="eduflow-glass-card p-6 rounded-2xl flex flex-col items-center text-center justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="w-11 h-11 rounded-2xl mx-auto bg-gradient-to-br from-cyan-500/25 to-indigo-500/25 border border-cyan-400/35 flex items-center justify-center shadow-[0_0_20px_-4px_rgba(34,211,238,0.4)]">
                    <Video className="w-5 h-5 text-cyan-300" />
                  </div>
                  <h4 className="font-display text-sm font-bold text-white">
                    Check your mic and camera
                  </h4>
                  <p className="text-xs text-slate-300/80 leading-relaxed">
                    Start a meeting to make sure your mic, camera, and screen share work smoothly.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap justify-center">
                  <button
                    type="button"
                    data-sound="tap"
                    onClick={() => setMeetingModalMode('avcheck')}
                    className="px-5 py-2 rounded-full border border-cyan-400/40 bg-cyan-500/12 hover:bg-cyan-400 hover:text-[#031126] text-xs font-semibold text-cyan-100 transition cursor-pointer active:scale-95"
                  >
                    Test thiết bị
                  </button>
                </div>
              </div>
            </div>

            {/* Live Active Classes & Upcoming Scheduled Meetings */}
            {(publicRooms.length > 0 || scheduledMeetings.length > 0) && (
              <div className="pt-5 space-y-4 border-t border-cyan-400/15">
                {publicRooms.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Lớp học đang diễn ra ({publicRooms.length})
                      </h4>
                      <button
                        type="button"
                        data-sound="tap"
                        onClick={() => socketRef.current?.emit('eduflow:get-rooms')}
                        className="text-xs text-cyan-300/75 hover:text-cyan-200 cursor-pointer transition active:rotate-90"
                        title="Làm mới danh sách"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      {publicRooms.map((r) => {
                        const copyTag = `pub-room-${r.roomId}`;
                        return (
                          <div
                            key={r.roomId}
                            className="eduflow-live-meeting-card p-3.5 rounded-2xl flex items-center justify-between gap-3 flex-wrap"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-display font-bold text-white truncate">{r.title}</p>
                              <p className="text-[11px] text-slate-300/80 mt-0.5 tabular-nums">
                                {r.subject} · Chủ phòng: {r.hostName} · {r.participantCount} đang học · Mã{' '}
                                <span className="font-mono font-semibold text-cyan-300">
                                  {r.roomId}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                data-sound="success"
                                onClick={() => handleCopyCode(r.roomId, copyTag)}
                                title="Copy mã lớp học"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-cyan-400/30 bg-white/[0.06] hover:bg-cyan-500/20 text-xs font-medium text-cyan-100 transition cursor-pointer active:scale-95 whitespace-nowrap"
                              >
                                {copiedCodeId === copyTag ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    <span>Đã chép</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy mã</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                data-sound="success"
                                onClick={() => joinMeetingRoom(r.roomId)}
                                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-[#031225] text-xs font-bold shrink-0 cursor-pointer transition active:scale-95 whitespace-nowrap"
                              >
                                Join
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {scheduledMeetings.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-200/80">
                      Lịch lớp học sắp tới ({scheduledMeetings.length})
                    </h4>
                    <div className="space-y-2">
                      {scheduledMeetings.map((mtg) => {
                        const isEditing = editingScheduledId === mtg.id;
                        const copyTag = `sched-mtg-${mtg.id}`;
                        return (
                          <div
                            key={mtg.id}
                            className="eduflow-glass-card p-3.5 rounded-2xl flex items-center justify-between gap-3 flex-wrap"
                          >
                            <div className="min-w-0 flex-1">
                              {isEditing ? (
                                <div className="flex items-center gap-2 mb-1">
                                  <input
                                    type="text"
                                    autoFocus
                                    value={editingScheduledTitle}
                                    onChange={(e) => setEditingScheduledTitle(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleSaveScheduledTitle(mtg.id);
                                      if (e.key === 'Escape') setEditingScheduledId(null);
                                    }}
                                    placeholder="Nhập tên lớp học mới..."
                                    className="flex-1 min-w-[160px] px-2.5 py-1 rounded-lg bg-[#040b19] border border-cyan-400 text-xs font-semibold text-white outline-none"
                                  />
                                  <button
                                    type="button"
                                    data-sound="success"
                                    onClick={() => handleSaveScheduledTitle(mtg.id)}
                                    className="px-3 py-1 rounded-lg bg-cyan-400 hover:brightness-110 text-[#031126] text-xs font-bold cursor-pointer"
                                  >
                                    Lưu
                                  </button>
                                  <button
                                    type="button"
                                    data-sound="tap"
                                    onClick={() => setEditingScheduledId(null)}
                                    className="px-2 py-1 rounded-lg text-xs text-slate-400 hover:text-white cursor-pointer"
                                  >
                                    Hủy
                                  </button>
                                </div>
                              ) : (
                                <p className="text-xs font-display font-bold text-white truncate">
                                  {mtg.title}
                                </p>
                              )}
                              <p className="text-[11px] text-slate-300/80 mt-0.5 tabular-nums">
                                {mtg.date} · {mtg.time} ({mtg.durationMins}p) · {mtg.subject} · Mã{' '}
                                <span className="font-mono font-semibold text-cyan-300">
                                  {mtg.roomId}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                data-sound="success"
                                onClick={() => handleCopyCode(mtg.roomId, copyTag)}
                                title="Sao chép mã lớp học"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-cyan-400/25 bg-white/[0.04] hover:bg-cyan-500/15 text-xs font-medium text-cyan-100 transition cursor-pointer active:scale-95 whitespace-nowrap"
                              >
                                {copiedCodeId === copyTag ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    <span>Đã chép</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy mã</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                data-sound="tap"
                                onClick={() => {
                                  setEditingScheduledId(mtg.id);
                                  setEditingScheduledTitle(mtg.title);
                                }}
                                title="Sửa tên lớp học"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-indigo-400/25 bg-white/[0.04] hover:bg-indigo-500/20 text-xs font-medium text-indigo-200 transition cursor-pointer active:scale-95 whitespace-nowrap"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>Sửa tên</span>
                              </button>
                              <button
                                type="button"
                                data-sound="success"
                                onClick={() => {
                                  const live = publicRooms.find((r) => r.roomId === mtg.roomId);
                                  if (live) joinMeetingRoom(mtg.roomId);
                                  else
                                    startMeetingRoom({
                                      roomId: mtg.roomId,
                                      title: mtg.title,
                                      subject: mtg.subject,
                                      isPublic: true,
                                      spaceId: mtg.spaceId || selectedSpace?.id || 'WELCOME'
                                    });
                                }}
                                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 hover:brightness-110 text-[#031126] text-xs font-bold shrink-0 cursor-pointer shadow-[0_6px_18px_-4px_rgba(34,211,238,0.45)] transition active:scale-95 whitespace-nowrap"
                              >
                                Start
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quick external links footer */}
            <div className="flex items-center justify-center gap-3 pt-2 text-xs text-slate-400">
              <span>Nền tảng ngoài:</span>
              <a
                href="https://meet.google.com/home"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-300 hover:text-emerald-300 transition"
              >
                <GoogleMeetIcon className="w-3.5 h-3.5" />
                <span>Google Meet</span>
              </a>
              <span>·</span>
              <a
                href="https://zoom.us/vi/join"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-300 hover:text-cyan-300 transition"
              >
                <ZoomIcon className="w-3.5 h-3.5" />
                <span>Zoom</span>
              </a>
            </div>
          </div>
        </motion.div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 3: CALLS (Deep Navy & Neon Hub)                               */}
      {/* ===================================================================== */}
      {activeSection === 'calls' && (
        <motion.div
          key="eduflow-section-calls"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0"
        >
          {/* Left Calls Panel */}
          <div className="eduflow-subrail-surface w-full lg:w-72 border-b lg:border-b-0 lg:border-r flex flex-col shrink-0">
            <div className="p-4 space-y-3">
              <h2 className="font-display text-base font-bold tracking-tight text-white">Calls</h2>
              <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-white/[0.04] border border-cyan-400/15">
                <button
                  type="button"
                  data-sound="toggle"
                  onClick={() => setCallsFilter('all')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    callsFilter === 'all'
                      ? 'bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 text-white border border-cyan-400/40 shadow-[0_0_14px_-4px_rgba(34,211,238,0.45)]'
                      : 'border border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  All calls
                </button>
                <button
                  type="button"
                  data-sound="toggle"
                  onClick={() => setCallsFilter('missed')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    callsFilter === 'missed'
                      ? 'bg-gradient-to-r from-rose-500/30 to-indigo-500/30 text-white border border-rose-400/45 shadow-[0_0_14px_-4px_rgba(244,63,94,0.45)]'
                      : 'border border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  Missed calls
                </button>
              </div>
            </div>

            {(() => {
              const items = callHistory.filter((c) => (callsFilter === 'missed' ? c.direction === 'missed' : true));
              if (items.length === 0) {
                return (
                  <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
                    <CallIllustration />
                    <div className="space-y-1">
                      <h3 className="font-display text-sm font-bold text-white">Call on EduFlow</h3>
                      <p className="text-xs text-slate-300/80 leading-relaxed max-w-[210px] mx-auto">
                        Call anyone on EduFlow by entering their name or room code in the search bar.
                      </p>
                    </div>
                  </div>
                );
              }
              return (
                <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2 custom-scrollbar max-h-48 lg:max-h-none">
                  {items.map((c) => (
                    <div
                      key={c.id}
                      className="eduflow-glass-card p-3 rounded-2xl flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                            c.direction === 'missed'
                              ? 'bg-rose-500/15 border-rose-400/35 text-rose-400'
                              : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                          }`}
                        >
                          {c.direction === 'missed' ? (
                            <PhoneMissed className="w-4 h-4" />
                          ) : (
                            <PhoneCall className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-display font-semibold text-white truncate">{c.peerName}</p>
                          <p className="text-[10px] text-slate-400 font-mono tabular-nums">
                            {c.callType === 'video' ? 'Video' : 'Thoại'} · {c.timestamp}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        data-sound="success"
                        onClick={() => void handleStartCall(null, c.callType, c.roomId)}
                        className="p-2 rounded-xl border border-cyan-400/20 bg-white/[0.04] hover:bg-emerald-500/20 hover:border-emerald-400/50 text-slate-300 hover:text-emerald-300 cursor-pointer transition active:scale-90"
                        title="Gọi lại"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          {/* Right Calls Main Area */}
          <div className="eduflow-workspace-surface flex-1 flex flex-col justify-between p-6 sm:p-10 overflow-y-auto">
            <div className="my-auto max-w-lg mx-auto w-full text-center space-y-6">
              <div className="space-y-1.5">
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Hi {studentProfile?.name || 'Bạn'}, start a call anytime!
                </h2>
                <p className="text-xs text-slate-300/80">
                  Make voice or video calls and connect with EduFlow users.
                </p>
              </div>

              {/* Search / Dial Bar */}
              <div className="flex items-center gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-cyan-300/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={callSearchQuery}
                    onChange={(e) => setCallSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && void handleStartCall(null, 'video')}
                    placeholder="Search by name, room code or meeting ID"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 focus:border-cyan-400 focus:shadow-[0_0_20px_-6px_rgba(34,211,238,0.45)] outline-none text-xs sm:text-sm text-white placeholder:text-slate-400 transition"
                  />
                </div>
                <button
                  type="button"
                  data-sound="success"
                  onClick={() => void handleStartCall(null, 'audio')}
                  title="Gọi thoại"
                  className="eduflow-orb-btn p-2.5 rounded-full bg-gradient-to-br from-emerald-500/25 to-teal-500/25 border border-emerald-400/45 hover:from-emerald-500 hover:to-teal-400 text-emerald-200 hover:text-[#031225] cursor-pointer shrink-0"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  data-sound="success"
                  onClick={() => void handleStartCall(null, 'video')}
                  title="Gọi video"
                  className="eduflow-orb-btn p-2.5 rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 text-[#031126] cursor-pointer shrink-0 shadow-[0_8px_22px_-4px_rgba(34,211,238,0.6)]"
                >
                  <Video className="w-4 h-4" />
                </button>
              </div>

              {mediaNotice && (
                <p className="text-xs text-amber-300">{mediaNotice}</p>
              )}

              {/* Online Classmates Available for Direct Call */}
              <div className="pt-2 text-left space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-200/75 text-center">
                  Thành viên đang trực tuyến trên EduFlow
                </p>
                {(() => {
                  const others = onlineUsers.filter(
                    (u) =>
                      u.socketId !== selfSocketId &&
                      (!callSearchQuery.trim() || u.name.toLowerCase().includes(callSearchQuery.trim().toLowerCase()))
                  );
                  if (others.length === 0) {
                    return (
                      <p className="text-xs text-slate-400 text-center py-3">
                        Chưa có thành viên khác trực tuyến. Bạn có thể mở thêm một tab hoặc nhập mã cuộc họp để gọi ngay.
                      </p>
                    );
                  }
                  return (
                    <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar">
                      {others.map((u) => (
                        <div
                          key={u.socketId}
                          className="eduflow-glass-card p-3 rounded-2xl flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar
                              src={u.avatar}
                              fallbackText={u.name}
                              sizeClassName="w-8 h-8 rounded-full ring-1 ring-cyan-400/35"
                              bgClassName="bg-gradient-to-br from-cyan-500 to-indigo-600"
                              textClassName="text-xs font-bold text-white"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-display font-semibold text-white truncate">{u.name}</p>
                              <p className="text-[10px] text-emerald-300">Đang sẵn sàng</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              data-sound="success"
                              onClick={() => void handleStartCall(u, 'audio')}
                              className="px-3 py-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 hover:bg-emerald-500 text-emerald-200 hover:text-[#031225] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition active:scale-95"
                            >
                              <Phone className="w-3 h-3" />
                              <span>Thoại</span>
                            </button>
                            <button
                              type="button"
                              data-sound="success"
                              onClick={() => void handleStartCall(u, 'video')}
                              className="px-3 py-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 hover:brightness-110 text-[#031126] text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition active:scale-95"
                            >
                              <Video className="w-3 h-3" />
                              <span>Video</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="text-center text-xs text-slate-400/80 pt-4">
              Kết nối âm thanh &amp; hình ảnh WebRTC trực tiếp trên EduFlow.
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* MODALS: Create Space | Start Meeting | Join Meeting | Schedule | AV   */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {showCreateSpaceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 z-50 bg-[#020612]/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onSubmit={handleCreateSpace}
              className="eduflow-modal-glass w-full max-w-md rounded-2xl p-5 space-y-4 text-slate-100"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold tracking-tight text-white">Tạo không gian trò chuyện mới</h3>
                <button
                  type="button"
                  data-sound="tap"
                  onClick={() => setShowCreateSpaceModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  data-sound="toggle"
                  onClick={() => setNewSpaceType('space')}
                  className={`py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    newSpaceType === 'space'
                      ? 'bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 text-white border-cyan-400/50 shadow-[0_0_18px_rgba(34,211,238,0.22)]'
                      : 'border-cyan-400/15 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
                  }`}
                >
                  Space (Nhóm học)
                </button>
                <button
                  type="button"
                  data-sound="toggle"
                  onClick={() => setNewSpaceType('direct')}
                  className={`py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    newSpaceType === 'direct'
                      ? 'bg-gradient-to-r from-violet-500/30 to-fuchsia-500/25 text-white border-violet-400/50 shadow-[0_0_18px_rgba(139,92,246,0.22)]'
                      : 'border-cyan-400/15 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
                  }`}
                >
                  Direct (Nhắn riêng)
                </button>
              </div>
              <input
                type="text"
                autoFocus
                value={newSpaceName}
                onChange={(e) => setNewSpaceName(e.target.value)}
                placeholder={newSpaceType === 'space' ? 'VD: Nhóm Ôn Toán 12A1' : 'VD: Minh Khang'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 text-white placeholder:text-slate-400 text-xs outline-none focus:border-cyan-400 focus:shadow-[0_0_0_3px_rgba(34,211,238,0.14)] transition"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  data-sound="tap"
                  onClick={() => setShowCreateSpaceModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  Hủy
                </button>
                <motion.button
                  type="submit"
                  data-sound="success"
                  whileTap={{ scale: 0.96 }}
                  disabled={!newSpaceName.trim()}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-40 text-white text-xs font-semibold shadow-[0_6px_18px_rgba(34,211,238,0.28)] transition cursor-pointer"
                >
                  Tạo ngay
                </motion.button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAddPeopleModal && selectedSpace && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 z-50 bg-[#020612]/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="eduflow-modal-glass w-full max-w-md rounded-2xl p-5 space-y-4 text-slate-100"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold tracking-tight text-white truncate">
                    Add people to {selectedSpace.name}
                  </h3>
                  <p className="text-[11px] text-slate-300/80 mt-0.5">
                    Thêm bạn học hoặc chọn thành viên đang trực tuyến trên EduFlow
                  </p>
                </div>
                <button
                  type="button"
                  data-sound="tap"
                  onClick={() => setShowAddPeopleModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddMemberToSpace({ name: addPeopleQuery });
                }}
                className="flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-cyan-300/70 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoFocus
                    value={addPeopleQuery}
                    onChange={(e) => {
                      setAddPeopleQuery(e.target.value);
                      setAddPeopleError(null);
                    }}
                    placeholder="Nhập tên hoặc email thành viên..."
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 text-white placeholder:text-slate-400 text-xs outline-none focus:border-cyan-400 focus:shadow-[0_0_0_3px_rgba(34,211,238,0.14)] transition"
                  />
                </div>
                <motion.button
                  type="submit"
                  data-sound="success"
                  whileTap={{ scale: 0.96 }}
                  disabled={!addPeopleQuery.trim()}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-40 text-white text-xs font-semibold shadow-[0_6px_18px_rgba(34,211,238,0.28)] transition cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Add
                </motion.button>
              </form>

              {addPeopleError && <p className="text-xs text-rose-400">{addPeopleError}</p>}

              {(() => {
                const q = addPeopleQuery.trim().toLowerCase();
                const availableOnline = onlineUsers.filter((u) => {
                  const isAlreadyMember = selectedSpace.members.some(
                    (m) => m.id === u.userId || m.name.toLowerCase() === u.name.toLowerCase()
                  );
                  if (isAlreadyMember) return false;
                  if (q && !u.name.toLowerCase().includes(q)) return false;
                  return true;
                });
                return (
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-cyan-200/80 uppercase tracking-wider">
                      Đang trực tuyến trên EduFlow
                    </p>
                    {availableOnline.length > 0 ? (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                        {availableOnline.map((u) => (
                          <div
                            key={u.socketId}
                            className="eduflow-glass-card p-2.5 rounded-xl flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Avatar
                                src={u.avatar}
                                fallbackText={u.name}
                                sizeClassName="w-8 h-8 rounded-full"
                                bgClassName="bg-gradient-to-br from-cyan-500 to-indigo-600"
                                textClassName="text-xs font-bold text-white"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-white truncate">{u.name}</p>
                                <p className="text-[10px] text-emerald-300">Đang trực tuyến</p>
                              </div>
                            </div>
                            <motion.button
                              type="button"
                              data-sound="success"
                              whileTap={{ scale: 0.95 }}
                              onClick={() =>
                                handleAddMemberToSpace({ id: u.userId, name: u.name, avatar: u.avatar })
                              }
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-cyan-400/35 bg-cyan-500/10 hover:bg-gradient-to-r hover:from-cyan-500 hover:to-indigo-600 hover:border-transparent text-cyan-100 hover:text-white text-xs font-medium transition cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Add</span>
                            </motion.button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-300/80 py-2">
                        {q
                          ? 'Không có người dùng trực tuyến khớp từ khóa. Bấm nút Add ở trên để thêm trực tiếp theo tên/email.'
                          : 'Tất cả người dùng đang trực tuyến đã ở trong không gian này, hoặc bạn có thể nhập tên/email để thêm mới.'}
                      </p>
                    )}
                  </div>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {meetingModalMode !== 'none' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 z-50 bg-[#020612]/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="eduflow-modal-glass w-full max-w-md rounded-2xl p-5 space-y-4 text-slate-100"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold tracking-tight text-white">
                  {meetingModalMode === 'start' && 'Tạo & Bắt đầu lớp học online'}
                  {meetingModalMode === 'join' && 'Tham gia lớp học bằng mã'}
                  {meetingModalMode === 'schedule' && 'Lên lịch lớp học EduFlow'}
                  {meetingModalMode === 'avcheck' && 'Kiểm tra Camera & Micro'}
                  {meetingModalMode === 'screenshare' && 'Chia sẻ màn hình & Bài giảng'}
                </h3>
                <button
                  type="button"
                  data-sound="tap"
                  onClick={() => setMeetingModalMode('none')}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {meetingModalMode === 'start' && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-cyan-200/80 mb-1">Tên lớp học</label>
                    <input
                      type="text"
                      value={newMeetingTitle}
                      onChange={(e) => setNewMeetingTitle(e.target.value)}
                      placeholder={`VD: Ôn tập ${newMeetingSubject}`}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 text-white placeholder:text-slate-400 text-xs outline-none focus:border-cyan-400 focus:shadow-[0_0_0_3px_rgba(34,211,238,0.14)] transition"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-cyan-200/80 mb-1">Môn học</label>
                      <select
                        value={newMeetingSubject}
                        onChange={(e) => setNewMeetingSubject(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#040b19]/90 border border-cyan-400/25 text-white text-xs outline-none focus:border-cyan-400"
                      >
                        {SUBJECT_OPTIONS.map((s) => (
                          <option key={s} value={s} className="bg-[#08142b] text-white">
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-cyan-200/80 mb-1">Quyền truy cập</label>
                      <select
                        value={newMeetingPublic ? 'public' : 'private'}
                        onChange={(e) => setNewMeetingPublic(e.target.value === 'public')}
                        className="w-full px-3 py-2 rounded-xl bg-[#040b19]/90 border border-cyan-400/25 text-white text-xs outline-none focus:border-cyan-400"
                      >
                        <option value="public" className="bg-[#08142b] text-white">Công khai</option>
                        <option value="private" className="bg-[#08142b] text-white">Riêng tư (theo mã)</option>
                      </select>
                    </div>
                  </div>
                  <motion.button
                    type="button"
                    data-sound="success"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => startMeetingRoom()}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-semibold shadow-[0_8px_22px_rgba(34,211,238,0.3)] transition cursor-pointer"
                  >
                    Mở lớp học ngay
                  </motion.button>
                </div>
              )}

              {meetingModalMode === 'join' && (
                <div className="space-y-3.5">
                  <input
                    type="text"
                    autoFocus
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && joinMeetingRoom()}
                    placeholder="Nhập mã lớp (VD: RFTKEF, SP-WELCOM) hoặc dán link"
                    className="w-full px-4 py-3 rounded-xl bg-[#040b19]/85 border border-emerald-400/35 text-white placeholder:text-slate-400 text-sm font-mono font-bold tracking-widest text-center outline-none focus:border-emerald-400 focus:shadow-[0_0_0_3px_rgba(16,185,129,0.16)] transition"
                  />
                  {meetingError && <p className="text-xs text-rose-400">{meetingError}</p>}
                  <motion.button
                    type="button"
                    data-sound="success"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => joinMeetingRoom()}
                    disabled={joinCodeInput.trim().length < 4}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 disabled:opacity-40 text-white text-xs font-semibold shadow-[0_8px_22px_rgba(16,185,129,0.3)] transition cursor-pointer"
                  >
                    Tham gia ngay
                  </motion.button>
                </div>
              )}

              {meetingModalMode === 'schedule' && (
                <form onSubmit={handleScheduleMeeting} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={newMeetingTitle}
                    onChange={(e) => setNewMeetingTitle(e.target.value)}
                    placeholder="Tiêu đề buổi học (VD: Giải đề Lý giữa kỳ)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 text-white placeholder:text-slate-400 text-xs outline-none focus:border-violet-400 focus:shadow-[0_0_0_3px_rgba(139,92,246,0.16)] transition"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <select
                      value={newMeetingSubject}
                      onChange={(e) => setNewMeetingSubject(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#040b19]/90 border border-cyan-400/25 text-white text-xs outline-none focus:border-violet-400"
                    >
                      {SUBJECT_OPTIONS.map((s) => (
                        <option key={s} value={s} className="bg-[#08142b] text-white">
                          {s}
                        </option>
                      ))}
                    </select>
                    <select
                      value={scheduleDuration}
                      onChange={(e) => setScheduleDuration(Number(e.target.value))}
                      className="px-3 py-2 rounded-xl bg-[#040b19]/90 border border-cyan-400/25 text-white text-xs outline-none focus:border-violet-400"
                    >
                      <option value={30} className="bg-[#08142b] text-white">30 phút</option>
                      <option value={45} className="bg-[#08142b] text-white">45 phút</option>
                      <option value={60} className="bg-[#08142b] text-white">60 phút</option>
                      <option value={90} className="bg-[#08142b] text-white">90 phút</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="date"
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 text-white text-xs outline-none focus:border-violet-400"
                    />
                    <input
                      type="time"
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 text-white text-xs outline-none focus:border-violet-400"
                    />
                  </div>
                  {onScheduleToCalendar && (
                    <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={syncToCalendar}
                        onChange={(e) => setSyncToCalendar(e.target.checked)}
                        className="rounded accent-violet-400"
                      />
                      <span>Đồng bộ vào Lịch học StudyFlow</span>
                    </label>
                  )}
                  <motion.button
                    type="submit"
                    data-sound="success"
                    whileTap={{ scale: 0.97 }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 text-white text-xs font-semibold shadow-[0_8px_22px_rgba(139,92,246,0.3)] transition cursor-pointer"
                  >
                    Lưu lịch lớp học
                  </motion.button>
                </form>
              )}

              {meetingModalMode === 'avcheck' && (
                <div className="space-y-3.5">
                  <div className="relative aspect-video rounded-xl bg-[#030816] overflow-hidden border border-cyan-400/25 shadow-inner">
                    {camOn && localStream ? (
                      <video ref={previewVideoRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-300">
                        <Avatar
                          src={studentProfile?.avatar}
                          fallbackText={studentProfile?.name || 'H'}
                          sizeClassName="w-14 h-14 rounded-full"
                          bgClassName="bg-gradient-to-br from-cyan-500 to-indigo-600"
                          textClassName="text-lg font-bold text-white"
                        />
                        <span className="text-xs text-slate-300/80">Camera đang tắt</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-center gap-2.5">
                    <motion.button
                      type="button"
                      data-sound="toggle"
                      whileTap={{ scale: 0.95 }}
                      onClick={handleToggleMic}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                        micOn
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-[0_4px_14px_rgba(16,185,129,0.3)]'
                          : 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-[0_4px_14px_rgba(244,63,94,0.3)]'
                      }`}
                    >
                      {micOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                      <span>{micOn ? 'Mic đang bật' : 'Bật Mic'}</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      data-sound="toggle"
                      whileTap={{ scale: 0.95 }}
                      onClick={handleToggleCam}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                        camOn
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-[0_4px_14px_rgba(16,185,129,0.3)]'
                          : 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-[0_4px_14px_rgba(244,63,94,0.3)]'
                      }`}
                    >
                      {camOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                      <span>{camOn ? 'Camera đang bật' : 'Bật Camera'}</span>
                    </motion.button>
                  </div>
                  {mediaNotice && <p className="text-xs text-amber-300 text-center">{mediaNotice}</p>}
                </div>
              )}

              {meetingModalMode === 'screenshare' && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-sound="toggle"
                      onClick={() => setScreenShareModalTab('screen')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                        screenShareModalTab === 'screen'
                          ? 'bg-gradient-to-r from-cyan-500/30 to-sky-500/25 text-white border-cyan-400/50 shadow-[0_0_16px_rgba(34,211,238,0.22)]'
                          : 'border-cyan-400/15 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
                      }`}
                    >
                      <MonitorUp className="w-3.5 h-3.5 text-cyan-300" />
                      <span>Chia sẻ màn hình</span>
                    </button>
                    <button
                      type="button"
                      data-sound="toggle"
                      onClick={() => setScreenShareModalTab('slides')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                        screenShareModalTab === 'slides'
                          ? 'bg-gradient-to-r from-indigo-500/30 to-violet-500/25 text-white border-indigo-400/50 shadow-[0_0_16px_rgba(99,102,241,0.22)]'
                          : 'border-cyan-400/15 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5 text-indigo-300" />
                      <span>Trình chiếu Slide</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={newMeetingTitle}
                      onChange={(e) => setNewMeetingTitle(e.target.value)}
                      placeholder="Tên buổi trình bày..."
                      className="px-3 py-2 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 text-white placeholder:text-slate-400 text-xs outline-none focus:border-cyan-400 transition"
                    />
                    <select
                      value={newMeetingSubject}
                      onChange={(e) => setNewMeetingSubject(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#040b19]/90 border border-cyan-400/25 text-white text-xs outline-none focus:border-cyan-400"
                    >
                      {SUBJECT_OPTIONS.map((s) => (
                        <option key={s} value={s} className="bg-[#08142b] text-white">
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  {screenShareModalTab === 'screen' ? (
                    <div className="space-y-3">
                      <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={shareSystemAudio}
                          onChange={(e) => setShareSystemAudio(e.target.checked)}
                          className="rounded accent-cyan-400"
                        />
                        <span>Chia sẻ kèm âm thanh tab / hệ thống</span>
                      </label>
                      <div className="aspect-video rounded-xl bg-[#030816] border border-cyan-400/20 overflow-hidden flex items-center justify-center">
                        {screenPreviewStream ? (
                          <video ref={screenPreviewVideoRef} autoPlay muted playsInline className="w-full h-full object-contain" />
                        ) : (
                          <div className="text-center p-4 space-y-2 text-slate-300">
                            <Monitor className="w-8 h-8 mx-auto text-cyan-300" />
                            <p className="text-xs text-slate-300/80">
                              Chọn màn hình, cửa sổ PowerPoint hoặc tab bài giảng để xem trước và phát trực tiếp.
                            </p>
                          </div>
                        )}
                      </div>
                      {mediaNotice && (
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/35 text-xs text-amber-200 space-y-1.5">
                          <p>{mediaNotice}</p>
                          {window.self !== window.top && (
                            <a
                              href={window.location.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold underline text-amber-100"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Mở EduFlow ở Tab mới để chia sẻ màn hình</span>
                            </a>
                          )}
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          data-sound="tap"
                          onClick={() => void handleCaptureScreenPreview()}
                          className="flex-1 py-2.5 rounded-xl border border-cyan-400/25 bg-white/[0.04] hover:bg-white/[0.1] text-cyan-100 text-xs font-semibold transition cursor-pointer"
                        >
                          {screenPreviewStream ? 'Chọn lại nguồn' : 'Xem trước màn hình'}
                        </button>
                        <motion.button
                          type="button"
                          data-sound="success"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => void handleLaunchScreenShareMeeting()}
                          className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-400 hover:to-sky-500 text-white text-xs font-semibold shadow-[0_6px_18px_rgba(34,211,238,0.28)] transition cursor-pointer inline-flex items-center justify-center gap-1.5"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Mở lớp &amp; Trình chiếu</span>
                        </motion.button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <input
                        ref={slideFileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleUploadSlideImages}
                      />
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <input
                          type="text"
                          value={draftDeckTitle}
                          onChange={(e) => setDraftDeckTitle(e.target.value)}
                          placeholder="Tên bộ slide bài giảng"
                          className="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-[#040b19]/85 border border-cyan-400/25 text-white placeholder:text-slate-400 text-xs outline-none focus:border-cyan-400 transition"
                        />
                        <button
                          type="button"
                          data-sound="tap"
                          onClick={() => slideFileInputRef.current?.click()}
                          disabled={uploadingSlides}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] border border-cyan-400/25 hover:bg-white/[0.12] text-cyan-100 text-xs font-semibold transition cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingSlides ? 'Đang tải...' : 'Tải ảnh Slide'}</span>
                        </button>
                        <button
                          type="button"
                          data-sound="tap"
                          onClick={handleLoadSampleLectureSlides}
                          className="px-2.5 py-2 rounded-xl border border-indigo-400/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-100 text-xs font-medium transition cursor-pointer"
                        >
                          Mẫu bài giảng
                        </button>
                      </div>

                      <div className="p-3 rounded-xl bg-[#040b19]/75 border border-cyan-400/20 space-y-2">
                        <input
                          type="text"
                          value={newSlideTitle}
                          onChange={(e) => setNewSlideTitle(e.target.value)}
                          placeholder="Tiêu đề slide..."
                          className="w-full px-3 py-1.5 rounded-lg bg-[#081329]/90 border border-cyan-400/20 text-white placeholder:text-slate-400 text-xs outline-none focus:border-cyan-400"
                        />
                        <textarea
                          rows={2}
                          value={newSlideContent}
                          onChange={(e) => setNewSlideContent(e.target.value)}
                          placeholder="Nội dung chính / điểm cần giảng..."
                          className="w-full px-3 py-1.5 rounded-lg bg-[#081329]/90 border border-cyan-400/20 text-white placeholder:text-slate-400 text-xs outline-none focus:border-cyan-400 resize-none"
                        />
                        <button
                          type="button"
                          data-sound="success"
                          onClick={handleAddDraftSlide}
                          disabled={!newSlideTitle.trim() && !newSlideContent.trim()}
                          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-40 text-white text-xs font-semibold transition cursor-pointer"
                        >
                          + Thêm slide
                        </button>
                      </div>

                      {draftSlides.length > 0 && (
                        <div className="space-y-1.5 max-h-32 overflow-y-auto custom-scrollbar">
                          {draftSlides.map((sl, idx) => (
                            <div
                              key={sl.id}
                              className="px-3 py-2 rounded-lg bg-white/[0.04] border border-cyan-400/15 flex items-center justify-between gap-2 text-xs text-slate-100"
                            >
                              <span className="truncate font-medium">
                                {idx + 1}. {sl.title} {sl.imageUrl ? '(Ảnh)' : ''}
                              </span>
                              <button
                                type="button"
                                data-sound="tap"
                                onClick={() => setDraftSlides((prev) => prev.filter((item) => item.id !== sl.id))}
                                className="text-slate-400 hover:text-rose-400 transition cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <motion.button
                        type="button"
                        data-sound="success"
                        whileTap={{ scale: 0.97 }}
                        onClick={handleLaunchSlidePresentation}
                        disabled={draftSlides.length === 0}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-40 text-white text-xs font-semibold shadow-[0_8px_22px_rgba(34,211,238,0.28)] transition cursor-pointer"
                      >
                        Mở lớp &amp; Trình chiếu ({draftSlides.length} slide)
                      </motion.button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (isView) {
    return <div className="w-full pb-4">{shell}</div>;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-6xl">{shell}</div>
    </div>
  );
};

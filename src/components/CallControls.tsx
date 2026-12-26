interface CallControlsProps {
  isAudioMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onEndCall: () => void;
}

const baseButtonStyle = {
  padding: '10px 18px',
  borderRadius: 999,
  border: '1px solid #334155',
  background: '#1e293b',
  color: '#f8fafc',
  fontWeight: 600,
  fontSize: 14,
  cursor: 'pointer',
} as const;

export function CallControls({
  isAudioMuted,
  isVideoOff,
  isScreenSharing,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onEndCall,
}: CallControlsProps) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 20 }}>
      <button
        type="button"
        onClick={onToggleAudio}
        style={{ ...baseButtonStyle, background: isAudioMuted ? '#b45309' : '#1e293b' }}
      >
        {isAudioMuted ? 'Unmute Mic' : 'Mute Mic'}
      </button>
      <button
        type="button"
        onClick={onToggleVideo}
        style={{ ...baseButtonStyle, background: isVideoOff ? '#b45309' : '#1e293b' }}
      >
        {isVideoOff ? 'Start Camera' : 'Stop Camera'}
      </button>
      <button
        type="button"
        onClick={onToggleScreenShare}
        style={{ ...baseButtonStyle, background: isScreenSharing ? '#0e7490' : '#1e293b' }}
      >
        {isScreenSharing ? 'Stop Share' : 'Share Screen'}
      </button>
      <button
        type="button"
        onClick={onEndCall}
        style={{ ...baseButtonStyle, background: '#dc2626', borderColor: '#dc2626' }}
      >
        End Call
      </button>
    </div>
  );
}

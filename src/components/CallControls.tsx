interface CallControlsProps {
  isAudioMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onEndCall: () => void;
}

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
    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 16 }}>
      <button type="button" onClick={onToggleAudio}>
        {isAudioMuted ? 'Unmute Mic' : 'Mute Mic'}
      </button>
      <button type="button" onClick={onToggleVideo}>
        {isVideoOff ? 'Start Camera' : 'Stop Camera'}
      </button>
      <button type="button" onClick={onToggleScreenShare}>
        {isScreenSharing ? 'Stop Share' : 'Share Screen'}
      </button>
      <button type="button" onClick={onEndCall} style={{ background: '#dc2626', color: '#fff' }}>
        End Call
      </button>
    </div>
  );
}

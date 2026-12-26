import { useState } from 'react';
import { CallControls } from './components/CallControls';
import { VideoTile } from './components/VideoTile';
import { useWebRtcCall } from './hooks/useWebRtcCall';

const SIGNALING_URL = import.meta.env.VITE_SIGNALING_URL ?? 'ws://localhost:8080';

export function App() {
  const [roomId, setRoomId] = useState('nsm-room-01');
  const [peerId] = useState(() => `peer-${Math.random().toString(36).slice(2, 8)}`);

  const {
    status,
    localStream,
    remoteStream,
    isAudioMuted,
    isVideoOff,
    isScreenSharing,
    errorMessage,
    startCall,
    endCall,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
  } = useWebRtcCall({ signalingUrl: SIGNALING_URL });

  return (
    <main style={{ maxWidth: 960, margin: '32px auto', padding: '0 16px', fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>WebRTC Video Call Room</h1>
        <span>Status: <strong>{status}</strong></span>
      </header>

      {status === 'idle' && (
        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          <input
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="Room ID"
            style={{ padding: '8px 12px', flex: 1 }}
          />
          <button type="button" onClick={() => startCall(roomId, peerId)}>
            Join Video Call
          </button>
        </div>
      )}

      {errorMessage && (
        <p style={{ color: '#dc2626', marginBottom: 16 }}>{errorMessage}</p>
      )}

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <VideoTile stream={localStream} label={`You (${peerId})`} muted />
        <VideoTile stream={remoteStream} label="Remote Peer" />
      </section>

      {status !== 'idle' && (
        <CallControls
          isAudioMuted={isAudioMuted}
          isVideoOff={isVideoOff}
          isScreenSharing={isScreenSharing}
          onToggleAudio={toggleAudio}
          onToggleVideo={toggleVideo}
          onToggleScreenShare={toggleScreenShare}
          onEndCall={endCall}
        />
      )}
    </main>
  );
}

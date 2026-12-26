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
    mode,
    localStream,
    remoteStream,
    isAudioMuted,
    isVideoOff,
    isScreenSharing,
    errorMessage,
    startCall,
    startLoopbackDemo,
    endCall,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
  } = useWebRtcCall({ signalingUrl: SIGNALING_URL });

  const statusBadgeColor =
    status === 'connected' ? '#10b981' : status === 'connecting' ? '#f59e0b' : status === 'error' ? '#ef4444' : '#64748b';

  return (
    <div style={{ minHeight: '100vh', background: '#020617', color: '#f8fafc', padding: '28px 16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <main style={{ maxWidth: 1000, margin: '0 auto' }}>
        <header style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 24, borderBottom: '1px solid #1e293b', paddingBottom: 16 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>React WebRTC Video Call Room</h1>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#94a3b8' }}>
              P2P HD Video, Audio &amp; Live Screen Sharing (`RTCPeerConnection` + `replaceTrack`)
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: statusBadgeColor, display: 'inline-block' }} />
            <span style={{ fontSize: 13, color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: 0.6 }}>
              {status}{mode ? ` · ${mode}` : ''}
            </span>
          </div>
        </header>

        {(status === 'idle' || status === 'error') && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20, background: '#0f172a', padding: 14, borderRadius: 12, border: '1px solid #1e293b' }}>
            <input
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="Room ID"
              style={{ padding: '10px 14px', flex: '1 1 200px', borderRadius: 8, border: '1px solid #334155', background: '#020617', color: '#f8fafc' }}
            />
            <button
              type="button"
              onClick={() => void startLoopbackDemo()}
              style={{ padding: '10px 18px', borderRadius: 8, border: 'none', background: '#0ea5e9', color: '#020617', fontWeight: 700, cursor: 'pointer' }}
            >
              Try Live P2P Loopback Demo
            </button>
            <button
              type="button"
              onClick={() => void startCall(roomId, peerId)}
              style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid #334155', background: '#1e293b', color: '#f8fafc', fontWeight: 600, cursor: 'pointer' }}
            >
              Join Signaling Room
            </button>
          </div>
        )}

        {errorMessage && (
          <p style={{ color: '#fca5a5', background: '#450a0a', border: '1px solid #991b1b', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
            {errorMessage}
          </p>
        )}

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
          <VideoTile stream={localStream} label={`Local Camera (${peerId})`} muted />
          <VideoTile
            stream={remoteStream}
            label={mode === 'loopback' ? 'Remote Peer (WebRTC Loopback)' : 'Remote Peer'}
            muted={mode === 'loopback'}
          />
        </section>

        {status !== 'idle' && (
          <CallControls
            isAudioMuted={isAudioMuted}
            isVideoOff={isVideoOff}
            isScreenSharing={isScreenSharing}
            onToggleAudio={toggleAudio}
            onToggleVideo={toggleVideo}
            onToggleScreenShare={() => void toggleScreenShare()}
            onEndCall={endCall}
          />
        )}
      </main>
    </div>
  );
}

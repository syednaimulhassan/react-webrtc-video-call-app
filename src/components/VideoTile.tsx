import { useEffect, useRef } from 'react';

interface VideoTileProps {
  stream: MediaStream | null;
  label: string;
  muted?: boolean;
}

export function VideoTile({ stream, label, muted = false }: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div style={{ position: 'relative', background: '#0f172a', borderRadius: 12, overflow: 'hidden', minHeight: 260 }}>
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        <div style={{ display: 'grid', placeItems: 'center', height: '100%', color: '#94a3b8' }}>
          Waiting for video stream...
        </div>
      )}
      <span
        style={{
          position: 'absolute',
          left: 12,
          bottom: 12,
          padding: '4px 10px',
          borderRadius: 999,
          background: 'rgba(15, 23, 42, 0.75)',
          color: '#f8fafc',
          fontSize: 12,
        }}
      >
        {label}
      </span>
    </div>
  );
}

import { ImageResponse } from 'next/og';

export const size = { width: 192, height: 192 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0B2545',
          borderRadius: '42px',
          border: '8px solid #FFFFFF',
          color: '#FFFFFF',
          fontWeight: 800,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 64, lineHeight: 1, display: 'flex' }}>DA</div>
        <div style={{ fontSize: 20, color: '#BFDBFE', marginTop: 6, display: 'flex' }}>
          2001
        </div>
      </div>
    ),
    { ...size }
  );
}

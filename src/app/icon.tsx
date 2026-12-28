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
          background: '#043927',
          borderRadius: '40px',
          border: '8px solid #F5C451',
          color: '#F5C451',
          fontWeight: 800,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 64, lineHeight: 1, display: 'flex' }}>DA</div>
        <div style={{ fontSize: 20, color: '#D1FAE5', marginTop: 6, display: 'flex' }}>
          2001
        </div>
      </div>
    ),
    { ...size }
  );
}

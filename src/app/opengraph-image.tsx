import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Darul Arkam Madrasha — Purba Madarbari, Chattogram';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #0B2545 0%, #134074 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              background: 'rgba(255,255,255,0.14)',
              border: '1px solid rgba(255,255,255,0.28)',
              padding: '10px 22px',
              borderRadius: '999px',
              fontSize: 22,
              fontWeight: 700,
              color: '#DBEAFE',
              display: 'flex',
            }}
          >
            Established 2001 • Chattogram
          </div>
          <div style={{ fontSize: 24, color: '#BFDBFE', display: 'flex' }}>
            Office: 01816-802292
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.08, display: 'flex' }}>
            Darul Arkam Madrasha
          </div>
          <div style={{ fontSize: 32, color: '#DBEAFE', fontWeight: 500, display: 'flex' }}>
            Nursery to Class 5 (Noorani & Madrasah Board) • Najera • Hifzkhana
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.2)',
            paddingTop: '24px',
            fontSize: 24,
            color: '#E2E8F0',
          }}
        >
          <div style={{ display: 'flex' }}>
            Saikat Bhaban, 113 Haji Nasumalum Lane, Purba Madarbari, Chattogram
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}

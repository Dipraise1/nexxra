import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = "Nexxra Digital — We're building 10 websites for free";
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0b0b0d', color: '#fff', padding: '72px 80px', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '28px', fontWeight: 700, letterSpacing: '-0.01em' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg, #3a5cff, #6d4bff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>N</div>
          Nexxra Digital
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} style={{ width: '34px', height: '52px', borderRadius: '8px', background: '#3a5cff', display: 'flex' }} />
            ))}
          </div>
          <div style={{ fontSize: '84px', fontWeight: 800, lineHeight: 1.02, letterSpacing: '-0.03em', display: 'flex', flexWrap: 'wrap' }}>
            We&apos;re building 10 websites for free.
          </div>
          <div style={{ fontSize: '32px', color: '#a1a1aa', display: 'flex' }}>Apply at nexxradigitals.com/free-website</div>
        </div>
      </div>
    ),
    size,
  );
}

import { ImageResponse } from 'next/og'
import fs from 'fs'
import path from 'path'

// Exported route segment config
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  const logoPath = path.join(process.cwd(), 'public', 'logo.png')
  const logoBase64 = fs.readFileSync(logoPath).toString('base64')
  const logoSrc = `data:image/png;base64,${logoBase64}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '40px',
          overflow: 'hidden',
          padding: '12px',
        }}
      >
        <img
          src={logoSrc}
          width={156}
          height={156}
          style={{
            objectFit: 'contain',
          }}
        />
      </div>
    ),
    {
      ...size,
    },
  )
}

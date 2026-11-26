import { ImageResponse } from 'next/og'
import fs from 'fs'
import path from 'path'

// Exported route segment config
export const size = { width: 512, height: 512 }
export const contentType = 'image/png'

export default function Icon() {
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
          borderRadius: '80px',
          overflow: 'hidden',
          padding: '24px',
        }}
      >
        <img
          src={logoSrc}
          width={464}
          height={464}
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

import { attachmentLimit, mimeTypes } from './models'

export const attachmentAccept = mimeTypes.join(',')

export async function detectAttachment(blob: Blob) {
  if (!blob.size || blob.size > attachmentLimit) return undefined
  const bytes = new Uint8Array(await blob.slice(0, 16).arrayBuffer())
  const text = new TextDecoder().decode(bytes)
  if (text.startsWith('%PDF-')) return 'application/pdf'
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg'
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)) return 'image/png'
  if (text.startsWith('RIFF') && text.slice(8, 12) === 'WEBP') return 'image/webp'
  if (text.startsWith('GIF87a') || text.startsWith('GIF89a')) return 'image/gif'
  return undefined
}

export function blobToBase64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',', 2)[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export function base64ToBlob(data: string, mime: string) {
  const binary = atob(data)
  return new Blob([Uint8Array.from(binary, (character) => character.charCodeAt(0))], { type: mime })
}

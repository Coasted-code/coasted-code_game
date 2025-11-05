'use client'

import { useEffect, useRef } from 'react'

interface VideoPlayerProps {
  url: string
  title?: string
  className?: string
}

/**
 * Converts various video URLs to embeddable format
 */
function getEmbedUrl(url: string): string | null {
  if (!url) return null

  // YouTube URLs
  const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
  const youtubeMatch = url.match(youtubeRegex)
  if (youtubeMatch) {
    return `https://www.youtube.com/embed/${youtubeMatch[1]}`
  }

  // Vimeo URLs
  const vimeoRegex = /(?:vimeo\.com\/)(\d+)/
  const vimeoMatch = url.match(vimeoRegex)
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`
  }

  // Direct video URLs (mp4, webm, etc.)
  if (url.match(/\.(mp4|webm|ogg|mov)(\?.*)?$/i)) {
    return url
  }

  // Google Drive videos
  if (url.includes('drive.google.com')) {
    const fileIdMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/)
    if (fileIdMatch) {
      return `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`
    }
  }

  // Dropbox videos
  if (url.includes('dropbox.com')) {
    const dropboxUrl = url.replace('www.dropbox.com', 'dl.dropboxusercontent.com')
    return dropboxUrl
  }

  return null
}

export default function VideoPlayer({ url, title, className = '' }: VideoPlayerProps) {
  const embedUrl = getEmbedUrl(url)

  if (!embedUrl) {
    return (
      <div className={`bg-gray-100 rounded-lg p-8 text-center ${className}`}>
        <p className="text-gray-600 mb-2">Unable to preview this video</p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          Open video link
        </a>
      </div>
    )
  }

  // YouTube or Vimeo embed
  if (embedUrl.includes('youtube.com/embed') || embedUrl.includes('vimeo.com/video')) {
    return (
      <div className={`relative w-full ${className}`} style={{ paddingBottom: '56.25%' }}>
        <iframe
          src={embedUrl}
          className="absolute top-0 left-0 w-full h-full rounded-lg"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={title || 'Video player'}
        />
      </div>
    )
  }

  // Direct video file or Google Drive
  if (embedUrl.includes('drive.google.com') || embedUrl.match(/\.(mp4|webm|ogg|mov)/i)) {
    return (
      <div className={`w-full ${className}`}>
        <video
          controls
          className="w-full rounded-lg"
          style={{ maxHeight: '600px' }}
        >
          <source src={embedUrl} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>
    )
  }

  // Fallback: try iframe for other URLs
  return (
    <div className={`relative w-full ${className}`} style={{ paddingBottom: '56.25%' }}>
      <iframe
        src={embedUrl}
        className="absolute top-0 left-0 w-full h-full rounded-lg"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title={title || 'Video player'}
      />
    </div>
  )
}


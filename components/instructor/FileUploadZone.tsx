'use client'

import { useState } from 'react'
import { Upload, Loader2, CheckCircle, AlertCircle } from 'lucide-react'

interface FileUploadZoneProps {
    label: string
    accept?: string
    onUpload: (url: string) => void
    folder?: string
    compact?: boolean
}

export default function FileUploadZone({ label, accept, onUpload, folder = 'general', compact }: FileUploadZoneProps) {
    const [isUploading, setIsUploading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState('')
    const [fileName, setFileName] = useState('')

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        setError('')
        setSuccess(false)
        setFileName(file.name)

        const formData = new FormData()
        formData.append('file', file)
        formData.append('folder', folder)

        try {
            const token = localStorage.getItem('instructorToken')
            const response = await fetch('/api/instructor/upload', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData,
            })

            const data = await response.json()
            if (data.success) {
                setSuccess(true)
                onUpload(data.url)
            } else {
                setError(data.error || 'Upload failed')
            }
        } catch (err) {
            setError('Network error during upload')
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <div className={compact ? "flex-1" : "space-y-4"}>
            {!compact && (
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] leading-none px-2">
                    {label}
                </label>
            )}
            <div className={`relative border-2 border-dashed rounded-[2rem] transition-all flex flex-col items-center justify-center gap-4 ${compact ? 'p-3 flex-row gap-3 min-h-[48px]' : 'p-8'} ${success ? 'border-emerald-500/50 bg-emerald-500/5' :
                error ? 'border-red-500/50 bg-red-500/5' :
                    'border-slate-200 dark:border-white/10 hover:border-blue-500/50 hover:bg-blue-500/5'
                }`}>
                <input
                    type="file"
                    accept={accept}
                    onChange={handleFileChange}
                    disabled={isUploading}
                    className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                />

                {isUploading ? (
                    <Loader2 className={`${compact ? 'w-4 h-4' : 'w-10 h-10'} text-blue-500 animate-spin`} />
                ) : success ? (
                    <CheckCircle className={`${compact ? 'w-4 h-4' : 'w-10 h-10'} text-emerald-500`} />
                ) : error ? (
                    <AlertCircle className={`${compact ? 'w-4 h-4' : 'w-10 h-10'} text-red-500`} />
                ) : (
                    <Upload className={`${compact ? 'w-4 h-4' : 'w-10 h-10'} text-slate-400`} />
                )}

                <div className={compact ? "flex items-center gap-2 overflow-hidden" : "text-center"}>
                    <p className={`font-bold text-slate-900 dark:text-white ${compact ? 'text-[10px] uppercase tracking-wider' : 'text-sm'}`}>
                        {compact ? (isUploading ? '...' : success ? 'Uploaded' : error ? 'Error' : label) : (
                            isUploading ? 'Uploading...' : success ? 'Upload Complete' : error ? 'Upload Failed' : 'Click or drag to upload'
                        )}
                    </p>
                    {!compact && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate max-w-[200px]">
                            {fileName || 'No file selected'}
                        </p>
                    )}
                    {error && !compact && <p className="text-[10px] text-red-500 mt-2 font-bold uppercase tracking-widest">{error}</p>}
                </div>
            </div>
        </div>
    )
}

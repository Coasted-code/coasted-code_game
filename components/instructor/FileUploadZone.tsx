'use client'

import { useState } from 'react'
import { Upload, Loader2, CheckCircle, AlertCircle } from 'lucide-react'

interface FileUploadZoneProps {
    label: string
    accept?: string
    onUpload: (url: string) => void
    folder?: string
}

export default function FileUploadZone({ label, accept, onUpload, folder = 'general' }: FileUploadZoneProps) {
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
        <div className="space-y-4">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] leading-none px-2">
                {label}
            </label>
            <div className={`relative border-2 border-dashed rounded-[2rem] p-8 transition-all flex flex-col items-center justify-center gap-4 ${success ? 'border-emerald-500/50 bg-emerald-500/5' :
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
                    <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                ) : success ? (
                    <CheckCircle className="w-10 h-10 text-emerald-500" />
                ) : error ? (
                    <AlertCircle className="w-10 h-10 text-red-500" />
                ) : (
                    <Upload className="w-10 h-10 text-slate-400" />
                )}

                <div className="text-center">
                    <p className="font-bold text-sm text-slate-900 dark:text-white">
                        {isUploading ? 'Uploading...' : success ? 'Upload Complete' : error ? 'Upload Failed' : 'Click or drag to upload'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate max-w-[200px]">
                        {fileName || 'No file selected'}
                    </p>
                    {error && <p className="text-[10px] text-red-500 mt-2 font-bold uppercase tracking-widest">{error}</p>}
                </div>
            </div>
        </div>
    )
}

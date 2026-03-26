'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft, BookOpen, Save, Loader2, Plus, Trash2,
  Link2, Tag, Users, Clock, BarChart2, Image,
  ChevronDown, CheckCircle2, Video
} from 'lucide-react'
import { AgeGroup, AgeGroupLabels, CourseCategory, CourseStatus } from '@/lib/types/course'

function detectPlatform(url: string): { label: string; color: string } {
  if (!url) return { label: '', color: '' }
  if (url.includes('youtube.com') || url.includes('youtu.be'))
    return { label: 'YouTube', color: 'text-red-500' }
  if (url.includes('vimeo.com'))
    return { label: 'Vimeo', color: 'text-blue-400' }
  if (url.includes('drive.google.com'))
    return { label: 'Google Drive', color: 'text-green-500' }
  if (url.includes('loom.com'))
    return { label: 'Loom', color: 'text-purple-500' }
  if (url.includes('dropbox.com'))
    return { label: 'Dropbox', color: 'text-blue-600' }
  return { label: 'Link', color: 'text-slate-400' }
}

const DIFF_LABEL: Record<number, string> = {
  1: 'Beginner', 2: 'Elementary', 3: 'Intermediate', 4: 'Advanced', 5: 'Expert',
}

const CATEGORY_LABELS: Record<string, string> = {
  coding: 'Coding',
  ai: 'AI',
  robotics: 'Robotics',
  general: 'General Tech',
}

const input = 'w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
      <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h2>
      </div>
      <div className="p-6 space-y-5">{children}</div>
    </div>
  )
}

function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
      {children}{required && <span className="text-red-500 ml-1">*</span>}
    </label>
  )
}

export default function NewCoursePage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: CourseCategory.CODING,
    age_groups: [] as AgeGroup[],
    difficulty_level: 1,
    status: CourseStatus.PUBLISHED,
    duration_weeks: 4,
    max_students: 20,
    course_image: '',
  })

  const [videoLinks, setVideoLinks] = useState<string[]>([''])
  const [outcomes, setOutcomes] = useState<string[]>([''])
  const [prereqs, setPrereqs] = useState<string[]>([''])
  const [tags, setTags] = useState<string[]>([''])

  const updateList = (list: string[], set: (v: string[]) => void, idx: number, val: string) => {
    const u = [...list]; u[idx] = val; set(u)
  }
  const addItem = (list: string[], set: (v: string[]) => void) => set([...list, ''])
  const removeItem = (list: string[], set: (v: string[]) => void, idx: number) =>
    set(list.filter((_, i) => i !== idx))

  const toggleAge = (g: AgeGroup) => {
    const cur = form.age_groups
    setForm({ ...form, age_groups: cur.includes(g) ? cur.filter(x => x !== g) : [...cur, g] })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.title.trim()) { setError('Please enter a course title.'); return }
    if (form.age_groups.length === 0) { setError('Please select at least one age group.'); return }

    setSaving(true)
    try {
      const instructorData = localStorage.getItem('instructorData')
      if (!instructorData) throw new Error('Session expired. Please sign in again.')
      const { id: instructorId } = JSON.parse(instructorData)

      const payload = {
        ...form,
        instructor_id: instructorId,
        is_published: form.status === CourseStatus.PUBLISHED,
        video_links: videoLinks.filter(l => l.trim()),
        learning_objectives: outcomes.filter(o => o.trim()),
        learning_outcomes: outcomes.filter(o => o.trim()),
        prerequisites: prereqs.filter(p => p.trim()),
        tags: tags.filter(t => t.trim()),
      }

      const res = await fetch('/api/instructor/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('instructorToken')}`,
        },
        body: JSON.stringify(payload),
      })

      if (!res.ok && res.headers.get('content-type')?.includes('text/html')) {
        throw new Error('Server error. Please try again.')
      }
      const data = await res.json()
      if (data.success) {
        setSuccess('Course created! Redirecting...')
        setTimeout(() => router.push('/instructor/courses'), 1500)
      } else {
        setError(data.error || data.details || 'Failed to create course.')
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => router.push('/instructor/courses')}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Create a Course</h1>
            <p className="text-sm text-slate-500 mt-0.5">Students will see this on their portal.</p>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-5 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3">
            <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-5 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
            <p className="text-sm text-green-700 dark:text-green-400">{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* ── Course Info ── */}
          <Section title="Course Info">
            <div>
              <Label required>Title</Label>
              <input
                type="text"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Introduction to Python for Kids"
                className={input}
              />
            </div>

            <div>
              <Label>Description</Label>
              <textarea
                rows={4}
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Briefly describe what this course is about and what students will do..."
                className={`${input} resize-none`}
              />
            </div>

            <div>
              <Label>Cover Image URL</Label>
              <div className="relative">
                <Image className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="url"
                  value={form.course_image}
                  onChange={e => setForm({ ...form, course_image: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  className={`${input} pl-10`}
                />
              </div>
              {form.course_image && (
                <div className="mt-3 h-36 w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                  <img src={form.course_image} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </Section>

          {/* ── Video Links ── */}
          <Section title="Video Links">
            <p className="text-sm text-slate-500 dark:text-slate-400 -mt-1">
              Paste links to your course videos. Supports YouTube, Vimeo, Google Drive, Loom, and more.
            </p>
            <div className="space-y-2">
              {videoLinks.map((link, idx) => {
                const { label, color } = detectPlatform(link)
                return (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="url"
                        value={link}
                        onChange={e => updateList(videoLinks, setVideoLinks, idx, e.target.value)}
                        placeholder={`Video ${idx + 1} — paste URL here`}
                        className={`${input} pl-10 ${link ? 'pr-24' : ''}`}
                      />
                      {link && label && (
                        <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold ${color}`}>
                          {label}
                        </span>
                      )}
                    </div>
                    {videoLinks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(videoLinks, setVideoLinks, idx)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
            <button
              type="button"
              onClick={() => addItem(videoLinks, setVideoLinks)}
              className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              <Plus className="w-4 h-4" /> Add another video
            </button>
          </Section>

          {/* ── What students will learn ── */}
          <Section title="What students will learn">
            <p className="text-sm text-slate-500 dark:text-slate-400 -mt-1">
              List the skills or knowledge students will gain.
            </p>
            <div className="space-y-2">
              {outcomes.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 h-6 flex items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 text-[10px] font-bold text-blue-600 flex-shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={e => updateList(outcomes, setOutcomes, idx, e.target.value)}
                    placeholder="e.g., Build their first Python program"
                    className={input}
                  />
                  {outcomes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(outcomes, setOutcomes, idx)}
                      className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => addItem(outcomes, setOutcomes)}
              className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              <Plus className="w-4 h-4" /> Add item
            </button>
          </Section>

          {/* ── Requirements & Tags ── */}
          <Section title="Requirements & Tags">
            <div>
              <Label>Requirements</Label>
              <p className="text-xs text-slate-400 mb-3">What should students know or have before starting?</p>
              <div className="space-y-2">
                {prereqs.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={e => updateList(prereqs, setPrereqs, idx, e.target.value)}
                      placeholder="e.g., Basic computer skills"
                      className={input}
                    />
                    {prereqs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(prereqs, setPrereqs, idx)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => addItem(prereqs, setPrereqs)}
                className="mt-2 flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 font-semibold hover:underline"
              >
                <Plus className="w-4 h-4" /> Add requirement
              </button>
            </div>

            <div>
              <Label>Tags</Label>
              <p className="text-xs text-slate-400 mb-3">Helps students find this course. Press Enter to add.</p>
              {tags.filter(t => t.trim()).length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {tags.filter(t => t.trim()).map((tag, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-full border border-blue-100 dark:border-blue-800">
                      #{tag}
                      <button type="button" onClick={() => removeItem(tags, setTags, idx)} className="ml-0.5 hover:text-red-500 leading-none">×</button>
                    </span>
                  ))}
                </div>
              )}
              <input
                type="text"
                value={tags[tags.length - 1] || ''}
                onChange={e => updateList(tags, setTags, tags.length - 1, e.target.value)}
                onKeyDown={e => {
                  if ((e.key === 'Enter' || e.key === ',') && tags[tags.length - 1]?.trim()) {
                    e.preventDefault()
                    addItem(tags, setTags)
                  }
                }}
                placeholder="Type a tag and press Enter..."
                className={input}
              />
            </div>
          </Section>

          {/* ── Settings ── */}
          <Section title="Settings">
            {/* Age Groups */}
            <div>
              <Label required>Age Group</Label>
              <div className="grid grid-cols-3 gap-3">
                {Object.values(AgeGroup).map(g => {
                  const selected = form.age_groups.includes(g)
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleAge(g)}
                      className={`py-3 px-4 rounded-xl border-2 text-sm font-semibold transition-all ${
                        selected
                          ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                      }`}
                    >
                      {AgeGroupLabels[g]}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Category */}
              <div>
                <Label>Category</Label>
                <div className="relative">
                  <select
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value as CourseCategory })}
                    className={`${input} appearance-none pr-9`}
                  >
                    {Object.values(CourseCategory).map(cat => (
                      <option key={cat} value={cat}>{CATEGORY_LABELS[cat]}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* Duration */}
              <div>
                <Label>Duration (weeks)</Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    min="1"
                    value={form.duration_weeks}
                    onChange={e => setForm({ ...form, duration_weeks: parseInt(e.target.value) || 1 })}
                    className={`${input} pl-10`}
                  />
                </div>
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <Label>Difficulty — <span className="text-blue-600">{DIFF_LABEL[form.difficulty_level]}</span></Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(level => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setForm({ ...form, difficulty_level: level })}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                      form.difficulty_level === level
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Students */}
            <div>
              <Label>Max Students</Label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="number"
                  min="1"
                  value={form.max_students}
                  onChange={e => setForm({ ...form, max_students: parseInt(e.target.value) || 1 })}
                  className={`${input} pl-10`}
                />
              </div>
            </div>

            {/* Publish toggle */}
            <div>
              <Label>Status</Label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, status: CourseStatus.PUBLISHED })}
                  className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${
                    form.status === CourseStatus.PUBLISHED
                      ? 'bg-green-600 border-green-600 text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-400'
                  }`}
                >
                  Publish now
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, status: CourseStatus.DRAFT })}
                  className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${
                    form.status === CourseStatus.DRAFT
                      ? 'bg-slate-600 border-slate-600 text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-400'
                  }`}
                >
                  Save as draft
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                {form.status === CourseStatus.PUBLISHED
                  ? 'Students can see this course right away.'
                  : 'Hidden from students until you publish it.'}
              </p>
            </div>
          </Section>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-1 pb-12">
            <button
              type="button"
              onClick={() => router.push('/instructor/courses')}
              className="px-5 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-blue-500/25 active:scale-95"
            >
              {saving ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
              ) : (
                <><Save className="w-4 h-4" /> {form.status === CourseStatus.PUBLISHED ? 'Create & Publish' : 'Save Draft'}</>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

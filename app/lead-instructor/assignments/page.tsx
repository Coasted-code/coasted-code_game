'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, UserCheck, AlertCircle, X } from 'lucide-react'

export default function AssignmentsPage() {
    const [classes, setClasses] = useState<any[]>([])
    const [instructors, setInstructors] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedClass, setSelectedClass] = useState<any>(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [selectedInstructorId, setSelectedInstructorId] = useState('')
    const [assigning, setAssigning] = useState(false)

    const fetchData = async () => {
        const token = localStorage.getItem('instructorToken')
        if (!token) return

        try {
            const [classesRes, instructorsRes] = await Promise.all([
                fetch('/api/lead/classes', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch('/api/lead/instructors', { headers: { 'Authorization': `Bearer ${token}` } })
            ])

            if (classesRes.ok && instructorsRes.ok) {
                const classesData = await classesRes.json()
                const instructorsData = await instructorsRes.json()
                setClasses(classesData.classes || [])
                setInstructors(instructorsData || [])
            }
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleAssign = async () => {
        if (!selectedClass || !selectedInstructorId) return

        setAssigning(true)
        const token = localStorage.getItem('instructorToken')

        try {
            const res = await fetch('/api/lead/classes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    classId: selectedClass.id,
                    instructorId: selectedInstructorId,
                    roleInClass: 'main'
                })
            })

            if (res.ok) {
                setIsModalOpen(false)
                setSelectedInstructorId('')
                setSelectedClass(null)
                await fetchData() // Refresh
            } else {
                alert('Failed to assign instructor')
            }
        } catch (error) {
            console.error(error)
        } finally {
            setAssigning(false)
        }
    }

    const filteredClasses = classes.filter(c =>
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.age_group?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (loading) return <div className="p-10 text-slate-400">Loading assignments...</div>

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Class Assignments</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage instructor allocations for upcoming classes.</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search classes..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            <div className="bg-white dark:bg-[#0F1424] rounded-[2rem] border border-slate-200 dark:border-white/5 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-100 dark:border-white/5">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Class Name</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Age Group</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Schedule</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Assigned Instructor</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {filteredClasses.map(cls => {
                                // Determine assigned instructor (prefer assignment table, fallback to legacy)
                                const assignment = cls.assignments?.[0]
                                const instructor = assignment?.instructor || cls.instructor

                                return (
                                    <tr key={cls.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{cls.title}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 rounded-md bg-slate-100 dark:bg-white/10 text-xs font-bold text-slate-600 dark:text-slate-300">
                                                {cls.age_group} Yrs
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {/* Assuming schedule logic or just displaying placeholder if missing */}
                                            TBD
                                        </td>
                                        <td className="px-6 py-4">
                                            {instructor ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-bold">
                                                        {instructor.name.charAt(0)}
                                                    </div>
                                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{instructor.name}</span>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-amber-500 flex items-center gap-1">
                                                    <AlertCircle className="w-3 h-3" /> Unassigned
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => {
                                                    setSelectedClass(cls)
                                                    setSelectedInstructorId(instructor?.id || '')
                                                    setIsModalOpen(true)
                                                }}
                                                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                                            >
                                                {instructor ? 'Reassign' : 'Assign'}
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                            {filteredClasses.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No classes found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Assignment Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-[#1E293B] rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-200 dark:border-white/10 animate-in zoom-in-95">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Assign Instructor</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Class</label>
                                <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl text-sm font-bold text-slate-900 dark:text-white border border-slate-200 dark:border-white/5">
                                    {selectedClass?.title}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Select Instructor</label>
                                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                                    {instructors.map(inst => (
                                        <button
                                            key={inst.id}
                                            onClick={() => setSelectedInstructorId(inst.id)}
                                            className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${selectedInstructorId === inst.id
                                                ? 'bg-blue-50 dark:bg-blue-500/10 border-blue-500 ring-1 ring-blue-500'
                                                : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/5 hover:border-blue-300'
                                                }`}
                                        >
                                            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                                                {inst.name.charAt(0)}
                                            </div>
                                            <div className="text-left">
                                                <p className="text-sm font-bold text-slate-900 dark:text-white">{inst.name}</p>
                                                <p className="text-xs text-slate-500">{inst.specialization?.join(', ') || 'General'}</p>
                                            </div>
                                            {selectedInstructorId === inst.id && <UserCheck className="w-4 h-4 text-blue-500 ml-auto" />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={handleAssign}
                                disabled={assigning || !selectedInstructorId}
                                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                            >
                                {assigning ? 'Assigning...' : 'Confirm Assignment'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

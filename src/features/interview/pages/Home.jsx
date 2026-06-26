import React, { useState, useRef, useCallback } from 'react'
import axios from 'axios'
import "../style/home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { useNavigate } from 'react-router'
import PageLoading from '../components/PageLoading.jsx'

const RESUME_MAX_BYTES = 3 * 1024 * 1024

function formatFileSize(bytes) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function isPdfFile(file) {
    if (!file) return false
    const name = (file.name || '').toLowerCase()
    const type = (file.type || '').toLowerCase()
    return type === 'application/pdf' || name.endsWith('.pdf')
}

const Home = () => {

    const { loading, generateReport,reports } = useInterview()
    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const [ isSubmitting, setIsSubmitting ] = useState(false)
    const [ submitError, setSubmitError ] = useState(null)
    const [ resumeFile, setResumeFile ] = useState(null)
    const [ resumePickError, setResumePickError ] = useState(null)
    const [ isResumeDragActive, setIsResumeDragActive ] = useState(false)
    const resumeInputRef = useRef()
    const resumeDragDepthRef = useRef(0)

    const navigate = useNavigate()

    const syncInputFiles = useCallback((file) => {
        const input = resumeInputRef.current
        if (!input) return
        if (!file) {
            input.value = ''
            return
        }
        const dataTransfer = new DataTransfer()
        dataTransfer.items.add(file)
        input.files = dataTransfer.files
    }, [])

    const applyResumeFile = useCallback((file) => {
        setResumePickError(null)
        if (!file) {
            setResumeFile(null)
            syncInputFiles(null)
            return
        }
        if (!isPdfFile(file)) {
            setResumePickError('Please choose a PDF file. The analyzer only reads PDF resumes.')
            return
        }
        if (file.size > RESUME_MAX_BYTES) {
            setResumePickError(`File is too large (max ${formatFileSize(RESUME_MAX_BYTES)}).`)
            return
        }
        setResumeFile(file)
        syncInputFiles(file)
    }, [ syncInputFiles ])

    const clearResume = useCallback(() => {
        setResumeFile(null)
        setResumePickError(null)
        syncInputFiles(null)
    }, [ syncInputFiles ])

    const handleResumeInputChange = (e) => {
        const file = e.target.files?.[ 0 ]
        applyResumeFile(file || null)
    }

    const handleResumeDragEnter = (e) => {
        if (isSubmitting) return
        e.preventDefault()
        e.stopPropagation()
        if (![ ...e.dataTransfer.types ].includes('Files')) return
        resumeDragDepthRef.current += 1
        setIsResumeDragActive(true)
    }

    const handleResumeDragLeave = (e) => {
        if (isSubmitting) return
        e.preventDefault()
        e.stopPropagation()
        resumeDragDepthRef.current -= 1
        if (resumeDragDepthRef.current <= 0) {
            resumeDragDepthRef.current = 0
            setIsResumeDragActive(false)
        }
    }

    const handleResumeDragOver = (e) => {
        if (isSubmitting) return
        e.preventDefault()
        e.stopPropagation()
        if ([ ...e.dataTransfer.types ].includes('Files')) {
            e.dataTransfer.dropEffect = 'copy'
        }
    }

    const handleResumeDrop = (e) => {
        if (isSubmitting) return
        e.preventDefault()
        e.stopPropagation()
        resumeDragDepthRef.current = 0
        setIsResumeDragActive(false)
        const file = e.dataTransfer.files?.[ 0 ]
        if (file) {
            applyResumeFile(file)
        }
    }

    const handleGenerateReport = async () => {
        setSubmitError(null)
        const fileToSend = resumeFile ?? resumeInputRef.current?.files?.[ 0 ]
        const job = jobDescription.trim()
        const self = selfDescription.trim()

        if (!job) {
            setSubmitError('Please paste a target job description.')
            return
        }
        if (!fileToSend && !self) {
            setSubmitError('Upload a resume (PDF) or fill in Quick Self-Description.')
            return
        }

        setIsSubmitting(true)
        try {
            const data = await generateReport({ jobDescription: job, selfDescription: self, resumeFile: fileToSend })
            if (data?._id) {
                navigate(`/interview/${data._id}`)
            } else {
                setSubmitError('Could not generate your plan. Please try again.')
            }
        } catch (err) {
            const message = axios.isAxiosError(err)
                ? (err.response?.data?.message || err.message)
                : (err?.message || 'Something went wrong.')
            setSubmitError(message)
        } finally {
            setIsSubmitting(false)
        }
    }

    if (loading) {
        return (
            <PageLoading
                title='Loading your workspace'
                subtitle='Fetching your interview plans and preferences…'
            />
        )
    }

    return (
        <div className='home-page'>

            {/* Page Header */}
            <header className='page-header'>
                <h1>Create Your Custom <span className='highlight'>Interview Plan</span></h1>
                <p>Let our AI analyze the job requirements and your unique profile to build a winning strategy.</p>
            </header>

            {/* Main Card */}
            <div className={`interview-card${isSubmitting ? ' interview-card--busy' : ''}`}>
                {isSubmitting && (
                    <div className='interview-card__busy-overlay' role='status' aria-live='polite'>
                        <div className='interview-card__busy-spinner' aria-hidden />
                        <p className='interview-card__busy-title'>Generating your interview strategy…</p>
                        <p className='interview-card__busy-hint'>Analyzing the role and your profile. This usually takes ~30 seconds.</p>
                    </div>
                )}
                <div className='interview-card__body'>

                    {/* Left Panel - Job Description */}
                    <div className='panel panel--left'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                            </span>
                            <h2>Target Job Description</h2>
                            <span className='badge badge--required'>Required</span>
                        </div>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => { setJobDescription(e.target.value) }}
                            className='panel__textarea'
                            placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'`}
                            maxLength={5000}
                            disabled={isSubmitting}
                        />
                        <div className='char-counter'>{jobDescription.length} / 5000 chars</div>
                    </div>

                    {/* Vertical Divider */}
                    <div className='panel-divider' />

                    {/* Right Panel - Profile */}
                    <div className='panel panel--right'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                            </span>
                            <h2>Your Profile</h2>
                        </div>

                        {/* Upload Resume */}
                        <div className='upload-section'>
                            <label className='section-label'>
                                Upload Resume
                                <span className='badge badge--best'>Best Results</span>
                            </label>
                            <div
                                className={[
                                    'dropzone',
                                    isSubmitting ? 'dropzone--disabled' : '',
                                    isResumeDragActive ? 'dropzone--drag-active' : '',
                                    resumeFile ? 'dropzone--filled' : '',
                                ].filter(Boolean).join(' ')}
                                onDragEnter={handleResumeDragEnter}
                                onDragLeave={handleResumeDragLeave}
                                onDragOver={handleResumeDragOver}
                                onDrop={handleResumeDrop}
                            >
                                {resumeFile ? (
                                    <div className='dropzone__filled' aria-live='polite'>
                                        <span className='dropzone__icon dropzone__icon--success' aria-hidden>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                                        </span>
                                        <p className='dropzone__title'>Resume ready</p>
                                        <p className='dropzone__filename' title={resumeFile.name}>{resumeFile.name}</p>
                                        <p className='dropzone__subtitle'>{formatFileSize(resumeFile.size)}</p>
                                        <div className='dropzone__actions'>
                                            <button
                                                type='button'
                                                className='dropzone__btn dropzone__btn--secondary'
                                                disabled={isSubmitting}
                                                onClick={() => resumeInputRef.current?.click()}
                                            >
                                                Replace
                                            </button>
                                            <button type='button' className='dropzone__btn dropzone__btn--ghost' disabled={isSubmitting} onClick={clearResume}>
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <label className='dropzone__empty' htmlFor='resume'>
                                        <span className='dropzone__icon'>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>
                                        </span>
                                        <p className='dropzone__title'>Click to browse or drop your file here</p>
                                        <p className='dropzone__subtitle'>PDF only · up to {formatFileSize(RESUME_MAX_BYTES)}</p>
                                    </label>
                                )}
                                <input
                                    ref={resumeInputRef}
                                    hidden
                                    type='file'
                                    id='resume'
                                    name='resume'
                                    accept='application/pdf,.pdf'
                                    disabled={isSubmitting}
                                    onChange={handleResumeInputChange}
                                />
                            </div>
                            {resumePickError && (
                                <p className='upload-section__error' role='alert'>{resumePickError}</p>
                            )}
                        </div>

                        {/* OR Divider */}
                        <div className='or-divider'><span>OR</span></div>

                        {/* Quick Self-Description */}
                        <div className='self-description'>
                            <label className='section-label' htmlFor='selfDescription'>Quick Self-Description</label>
                            <textarea
                                value={selfDescription}
                                onChange={(e) => { setSelfDescription(e.target.value) }}
                                id='selfDescription'
                                name='selfDescription'
                                className='panel__textarea panel__textarea--short'
                                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                                disabled={isSubmitting}
                            />
                        </div>

                        {/* Info Box */}
                        <div className='info-box'>
                            <span className='info-box__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" stroke="#1a1f27" strokeWidth="2" /><line x1="12" y1="16" x2="12.01" y2="16" stroke="#1a1f27" strokeWidth="2" /></svg>
                            </span>
                            <p>Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.</p>
                        </div>
                    </div>
                </div>

                {/* Card Footer */}
                <div className='interview-card__footer'>
                    {submitError && (
                        <p className='interview-card__error' role='alert'>{submitError}</p>
                    )}
                    <span className='footer-info'>AI-Powered Strategy Generation &bull; Approx 30s</span>
                    <button
                        type='button'
                        disabled={isSubmitting}
                        onClick={handleGenerateReport}
                        className='generate-btn'>
                        {isSubmitting ? (
                            <>
                                <span className='generate-btn__spinner' aria-hidden />
                                Generating…
                            </>
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" /></svg>
                                Generate My Interview Strategy
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Recent Plans Link */}
            <section className='recent-plans-link'>
                <div className='recent-plans-link__text'>
                    <h2>My Recent Interview Plans</h2>
                    <p>
                        {reports.length > 0
                            ? `You have ${reports.length} saved ${reports.length === 1 ? 'plan' : 'plans'}.`
                            : 'View and manage your saved interview strategies.'}
                    </p>
                </div>
                <button
                    type='button'
                    className='recent-plans-link__btn'
                    onClick={() => navigate('/interview-plans')}
                >
                    View all plans
                    {reports.length > 0 && (
                        <span className='recent-plans-link__count'>{reports.length}</span>
                    )}
                </button>
            </section>

            {/* Page Footer */}
            <footer className='page-footer'>
                <a href='#'>Privacy Policy</a>
                <a href='#'>Terms of Service</a>
                <a href='#'>Help Center</a>
            </footer>
        </div>
    )
}

export default Home
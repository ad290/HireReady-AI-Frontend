import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import axios from 'axios'
import '../style/interview-plans.scss'
import { useInterview } from '../hooks/useInterview.js'
import PageLoading from '../components/PageLoading.jsx'
import DeletePlanModal from '../components/DeletePlanModal.jsx'

function matchScoreClass(score) {
    if (score >= 80) return 'score--high'
    if (score >= 60) return 'score--mid'
    return 'score--low'
}

const InterviewPlans = () => {
    const { loading, reports, deleteReport } = useInterview()
    const navigate = useNavigate()
    const [ deletingId, setDeletingId ] = useState(null)
    const [ deleteError, setDeleteError ] = useState(null)
    const [ planToDelete, setPlanToDelete ] = useState(null)

    const openDeleteModal = (e, report) => {
        e.stopPropagation()
        setDeleteError(null)
        setPlanToDelete({ id: report._id, title: report.title })
    }

    const closeDeleteModal = () => {
        if (deletingId) return
        setPlanToDelete(null)
    }

    const confirmDelete = async () => {
        if (!planToDelete) return

        setDeleteError(null)
        setDeletingId(planToDelete.id)
        try {
            await deleteReport(planToDelete.id)
            setPlanToDelete(null)
        } catch (err) {
            const message = axios.isAxiosError(err)
                ? (err.response?.data?.message || err.message)
                : (err?.message || 'Could not delete this plan.')
            setDeleteError(message)
        } finally {
            setDeletingId(null)
        }
    }

    if (loading) {
        return (
            <PageLoading
                title='Loading your interview plans'
                subtitle='Fetching your saved strategies…'
            />
        )
    }

    return (
        <div className='interview-plans-page'>
            <header className='interview-plans-page__header'>
                <Link to='/' className='interview-plans-page__back'>
                    <svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden><polyline points='15 18 9 12 15 6' /></svg>
                    Back to Create Plan
                </Link>
                <h1>My Recent Interview Plans</h1>
                <p>{reports.length} saved {reports.length === 1 ? 'plan' : 'plans'}</p>
            </header>

            {deleteError && (
                <p className='interview-plans-page__error' role='alert'>{deleteError}</p>
            )}

            {reports.length === 0 ? (
                <div className='interview-plans-page__empty'>
                    <p>You have not created any interview plans yet.</p>
                    <Link to='/' className='interview-plans-page__cta'>Create your first plan</Link>
                </div>
            ) : (
                <ul className='plans-list'>
                    {reports.map(report => (
                        <li
                            key={report._id}
                            className='plan-item'
                            onClick={() => navigate(`/interview/${report._id}`)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault()
                                    navigate(`/interview/${report._id}`)
                                }
                            }}
                            role='button'
                            tabIndex={0}
                        >
                            <div className='plan-item__content'>
                                <h3>{report.title || 'Untitled Position'}</h3>
                                <p className='plan-item__meta'>
                                    Generated on {new Date(report.createdAt).toLocaleDateString()}
                                </p>
                                <p className={`plan-item__score ${matchScoreClass(report.matchScore)}`}>
                                    Match Score: {report.matchScore}%
                                </p>
                            </div>
                            <button
                                type='button'
                                className='plan-item__delete'
                                disabled={deletingId === report._id}
                                aria-label={`Delete ${report.title || 'interview plan'}`}
                                onClick={(e) => openDeleteModal(e, report)}
                            >
                                {deletingId === report._id ? 'Deleting…' : 'Delete'}
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {planToDelete && (
                <DeletePlanModal
                    planTitle={planToDelete.title}
                    isDeleting={deletingId === planToDelete.id}
                    onCancel={closeDeleteModal}
                    onConfirm={confirmDelete}
                />
            )}
        </div>
    )
}

export default InterviewPlans

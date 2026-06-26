import React from 'react'
import './page-loading.scss'

const SparkIcon = () => (
    <svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden>
        <path d='M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z' />
        <path d='M20 3v4' />
        <path d='M22 5h-4' />
        <path d='M4 17v2' />
        <path d='M5 18H3' />
    </svg>
)

/**
 * Full-area loading state with indeterminate progress bar (unknown duration).
 */
const PageLoading = ({ title = 'Loading…', subtitle }) => {
    return (
        <main
            className='page-loading'
            role='status'
            aria-busy='true'
            aria-live='polite'
        >
            <div className='page-loading__card'>
                <div className='page-loading__icon'>
                    <SparkIcon />
                </div>
                <h1 className='page-loading__title'>{title}</h1>
                {subtitle ? (
                    <p className='page-loading__subtitle'>{subtitle}</p>
                ) : (
                    <p className='page-loading__subtitle'>Please wait while we prepare everything.</p>
                )}
                <div className='page-loading__track' aria-hidden>
                    <div className='page-loading__bar' />
                </div>
                <div className='page-loading__dots' aria-hidden>
                    <span className='page-loading__dot' />
                    <span className='page-loading__dot' />
                    <span className='page-loading__dot' />
                </div>
            </div>
        </main>
    )
}

export default PageLoading

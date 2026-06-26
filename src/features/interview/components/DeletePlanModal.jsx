import React, { useEffect, useRef } from 'react'
import './delete-plan-modal.scss'

const DeletePlanModal = ({ planTitle, isDeleting, onCancel, onConfirm }) => {
    const cancelRef = useRef(null)

    useEffect(() => {
        cancelRef.current?.focus()

        const onKeyDown = (e) => {
            if (e.key === 'Escape' && !isDeleting) {
                onCancel()
            }
        }

        document.addEventListener('keydown', onKeyDown)
        const prevOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        return () => {
            document.removeEventListener('keydown', onKeyDown)
            document.body.style.overflow = prevOverflow
        }
    }, [ isDeleting, onCancel ])

    return (
        <div className='delete-plan-modal' role='presentation'>
            <button
                type='button'
                className='delete-plan-modal__backdrop'
                aria-label='Close dialog'
                disabled={isDeleting}
                onClick={onCancel}
            />
            <div
                className='delete-plan-modal__dialog'
                role='alertdialog'
                aria-modal='true'
                aria-labelledby='delete-plan-modal-title'
                aria-describedby='delete-plan-modal-desc'
            >
                <h2 id='delete-plan-modal-title'>Delete interview plan?</h2>
                <p id='delete-plan-modal-desc'>
                    <strong>{planTitle || 'Untitled Position'}</strong> will be permanently removed. This cannot be undone.
                </p>
                <div className='delete-plan-modal__actions'>
                    <button
                        ref={cancelRef}
                        type='button'
                        className='delete-plan-modal__btn delete-plan-modal__btn--cancel'
                        disabled={isDeleting}
                        onClick={onCancel}
                    >
                        Cancel
                    </button>
                    <button
                        type='button'
                        className='delete-plan-modal__btn delete-plan-modal__btn--confirm'
                        disabled={isDeleting}
                        onClick={onConfirm}
                    >
                        {isDeleting ? 'Deleting…' : 'Delete plan'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default DeletePlanModal

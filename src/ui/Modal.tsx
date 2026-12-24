import { useEffect, useRef, type ReactNode } from 'react'

interface Props { title: string; onClose: () => void; children: ReactNode }

/** 화면에 있는 동안 열려 있는 대화 상자 */
export function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="sheet">
        <header>
          <h2>{title}</h2>
          <button type="button" onClick={onClose}>닫기</button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

interface ConfirmProps { title: string; text: string; action: string; onConfirm: () => void; onClose: () => void }
export function Confirm({ title, text, action, onConfirm, onClose }: ConfirmProps) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="lead">{text}</p>
      <button type="button" className="primary" onClick={() => { onConfirm(); onClose() }}>{action}</button>
    </Modal>
  )
}

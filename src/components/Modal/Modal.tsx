import { useEffect, useId, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';

import { focusInitial } from './focusInitial';
import { inertOutside } from './inertOutside';
import type { ModalProps } from './Modal.types';

const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(',');

function getFocusable(root: HTMLElement | null) {
    if (!root) return [];

    return Array.from(
        root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    );
}

function Modal({
    open,
    title,
    children,
    footer,
    size = 'md',
    onClose,
    closeOnEsc = true,
    closeOnDimmed = true,
    className = '',
    panelClassName = '',
    role = 'dialog',
    ariaDescribedBy,
    initialFocusRef,
}: ModalProps) {
    const titleId = useId();
    const panelRef = useRef<HTMLElement>(null);
    // portal로 body 바로 아래에 그려지는 모달 최상위 요소 (inert에서 제외할 기준)
    const modalRef = useRef<HTMLDivElement>(null);

    // onClose가 렌더마다 새로 만들어져도 effect가 다시 실행되지 않도록 ref에 보관
    const onCloseRef = useRef(onClose);
    // initialFocusRef도 같은 이유로 보관한다. (열릴 때만 읽고, 바뀌어도 열기 effect를 다시 돌리지 않는다)
    const initialFocusRefRef = useRef(initialFocusRef);
    useEffect(() => {
        onCloseRef.current = onClose;
        initialFocusRefRef.current = initialFocusRef;
    });

    // 열릴 때: 스크롤 잠금 + 바깥 inert + 포커스 이동 / 닫힐 때: 원복 + 포커스 복귀
    useEffect(() => {
        if (!open) return;

        const previouslyFocused = document.activeElement as HTMLElement | null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        // 모달 바깥(body의 다른 직속 자식, 앱의 #root 등)을 inert로 막는다.
        // 포커스 트랩은 Tab만 막는다. inert는 코드의 focus(), 클릭, 스크린리더 가상 커서와 접근성 트리까지 막는다.
        const restoreInert = modalRef.current ? inertOutside(modalRef.current) : () => {};

        // 첫 포커스: initialFocusRef가 패널 안에 있고 포커스를 받으면 그 요소, 아니면 기존 규칙(Body → Footer → 패널)
        const panel = panelRef.current;
        focusInitial<HTMLElement>({
            panel,
            preferred: initialFocusRefRef.current?.current,
            fallback: () =>
                getFocusable(panel?.querySelector<HTMLElement>('.ui-modal__body') ?? null)[0] ??
                getFocusable(panel?.querySelector<HTMLElement>('.ui-modal__footer') ?? null)[0] ??
                getFocusable(panel)[0] ??
                panel,
            // 래퍼 요소가 안쪽 요소로 포커스를 넘겨도 성공으로 본다
            isFocused: (target) => target.contains(document.activeElement),
        });

        return () => {
            document.body.style.overflow = previousOverflow;
            // inert를 먼저 풀어야 열기 전 요소로 포커스를 돌려줄 수 있다. (inert인 요소는 focus()를 받지 않는다)
            restoreInert();
            previouslyFocused?.focus?.();
        };
    }, [open]);

    // ESC 닫기
    useEffect(() => {
        if (!open || !closeOnEsc) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.stopPropagation();
                onCloseRef.current?.();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, closeOnEsc]);

    // Tab 키가 모달 밖으로 나가지 않도록 포커스 가둠
    const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
        if (event.key !== 'Tab') return;

        const focusable = getFocusable(panelRef.current);

        if (focusable.length === 0) {
            event.preventDefault();
            panelRef.current?.focus();
            return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey && (active === first || active === panelRef.current)) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && active === last) {
            event.preventDefault();
            first.focus();
        }
    };

    if (!open) {
        /* open이 false면 아무것도 그리지 않는다. */
        return null;
    }

    const modalClassList = ['ui-modal', 'is-open', className]
        .filter(Boolean)
        .join(' ');

    const panelClassNameList = [
        'ui-modal__panel',
        `ui-modal__panel--${size}`,
        panelClassName,
    ]
        .filter(Boolean)
        .join(' ');

    return createPortal(
        <div ref={modalRef} className={modalClassList}>
            <div
                className="ui-modal__dimmed"
                aria-hidden="true"
                onClick={closeOnDimmed ? onClose : undefined}
            />

            <section
                ref={panelRef}
                className={panelClassNameList}
                role={role}
                aria-modal="true"
                aria-labelledby={title ? titleId : undefined}
                aria-describedby={ariaDescribedBy}
                tabIndex={-1}
                onKeyDown={handlePanelKeyDown}
            >
                <header className="ui-modal__header">
                    <h2 id={titleId} className="ui-modal__title">
                        {title}
                    </h2>

                    <button
                        type="button"
                        className="ui-modal__close"
                        aria-label="모달 닫기"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </header>

                <div className="ui-modal__body">{children}</div>

                {footer && (
                    <footer className="ui-modal__footer">{footer}</footer>
                )}
            </section>
        </div>,
        document.body,
    );
}

export default Modal;

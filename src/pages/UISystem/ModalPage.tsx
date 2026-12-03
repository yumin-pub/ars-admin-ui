import { useRef, useState } from 'react';

import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { Checkbox } from '../../components/Checkbox';
import { Modal } from '../../components/Modal';

function ModalPage() {
    const [isAlertOpen, setIsAlertOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isNoFooterOpen, setIsNoFooterOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const searchInputRef = useRef<HTMLInputElement>(null);

    return (
        <main className="ui-doc">
            <h1 className="ui-doc__title">Modal</h1>

            <section className="ui-doc__section">
                <h2 className="ui-doc__section-title">
                    1. HTML Modal Class
                </h2>

                <div className="ui-doc__group">
                    <h3 className="ui-doc__group-title">
                        Alert Modal
                    </h3>

                    {/* is-open 클래스를 추가하면 모달이 노출됩니다. */}
                    <div className="ui-modal">
                        <div className="ui-modal__dimmed"></div>

                        <section
                            className="ui-modal__panel ui-modal__panel--sm"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="modal-alert-title"
                        >
                            <header className="ui-modal__header">
                                <h2
                                    id="modal-alert-title"
                                    className="ui-modal__title"
                                >
                                    저장 완료
                                </h2>

                                <button
                                    type="button"
                                    className="ui-modal__close"
                                    aria-label="모달 닫기"
                                >
                                    ×
                                </button>
                            </header>

                            <div className="ui-modal__body">
                                <p>저장되었습니다.</p>
                            </div>
                        </section>
                    </div>
                </div>

                <div className="ui-doc__group">
                    <h3 className="ui-doc__group-title">
                        Body Actions / No Footer
                    </h3>

                    {/* is-open 클래스를 추가하면 모달이 노출됩니다. */}
                    <div className="ui-modal">
                        <div className="ui-modal__dimmed"></div>

                        <section
                            className="ui-modal__panel ui-modal__panel--md"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="modal-body-action-title"
                        >
                            <header className="ui-modal__header">
                                <h2
                                    id="modal-body-action-title"
                                    className="ui-modal__title"
                                >
                                    안내
                                </h2>

                                <button
                                    type="button"
                                    className="ui-modal__close"
                                    aria-label="모달 닫기"
                                >
                                    ×
                                </button>
                            </header>

                            <div className="ui-modal__body">
                                <p>
                                    footer 없이 body 내부에 버튼을 배치한 예시입니다.
                                </p>

                                <div className="ui-modal__actions">
                                    <Button
                                        variant="solid"
                                        color="primary"
                                        size="md"
                                    >
                                        확인
                                    </Button>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </section>

            <section className="ui-doc__section">
                <h2 className="ui-doc__section-title">
                    2. React Modal Component
                </h2>

                <div className="ui-doc__group">
                    <h3 className="ui-doc__group-title">
                        Alert Modal
                    </h3>

                    <Button
                        variant="solid"
                        color="primary"
                        size="md"
                        onClick={() => setIsAlertOpen(true)}
                    >
                        Alert Modal 열기
                    </Button>

                    <Modal
                        open={isAlertOpen}
                        title="저장 완료"
                        size="sm"
                        onClose={() => setIsAlertOpen(false)}
                        footer={
                            <Button
                                variant="solid"
                                color="primary"
                                size="md"
                                onClick={() => setIsAlertOpen(false)}
                            >
                                확인
                            </Button>
                        }
                    >
                        <p>저장되었습니다.</p>
                    </Modal>
                </div>

                <div className="ui-doc__group">
                    <h3 className="ui-doc__group-title">
                        Confirm Modal
                    </h3>

                    <Button
                        variant="solid"
                        color="primary"
                        size="md"
                        onClick={() => setIsConfirmOpen(true)}
                    >
                        Confirm Modal 열기
                    </Button>

                    <Modal
                        open={isConfirmOpen}
                        title="삭제 확인"
                        size="sm"
                        onClose={() => setIsConfirmOpen(false)}
                        footer={
                            <>
                                <Button
                                    variant="outline"
                                    color="secondary"
                                    size="md"
                                    onClick={() => setIsConfirmOpen(false)}
                                >
                                    취소
                                </Button>

                                <Button
                                    variant="solid"
                                    color="primary"
                                    size="md"
                                    onClick={() => setIsConfirmOpen(false)}
                                >
                                    확인
                                </Button>
                            </>
                        }
                    >
                        <p>삭제하시겠습니까?</p>
                    </Modal>
                </div>

                <div className="ui-doc__group">
                    <h3 className="ui-doc__group-title">
                        Form Modal
                    </h3>

                    <Button
                        variant="solid"
                        color="primary"
                        size="md"
                        onClick={() => setIsFormOpen(true)}
                    >
                        Form Modal 열기
                    </Button>

                    <Modal
                        open={isFormOpen}
                        title="공지 등록"
                        size="lg"
                        onClose={() => setIsFormOpen(false)}
                        footer={
                            <>
                                <Button
                                    variant="outline"
                                    color="secondary"
                                    size="md"
                                    onClick={() => setIsFormOpen(false)}
                                >
                                    취소
                                </Button>

                                <Button
                                    variant="solid"
                                    color="primary"
                                    size="md"
                                    onClick={() => setIsFormOpen(false)}
                                >
                                    저장
                                </Button>
                            </>
                        }
                    >
                        <Input
                            id="modal-title"
                            label="제목"
                            placeholder="제목을 입력하세요."
                        />

                        <Select
                            id="modal-category"
                            label="분류"
                            options={[
                                {
                                    label: '공지',
                                    value: 'notice',
                                },
                                {
                                    label: '이벤트',
                                    value: 'event',
                                },
                            ]}
                        />

                        <Checkbox
                            id="modal-fixed"
                            label="상단 고정"
                        />
                    </Modal>
                </div>

                <div className="ui-doc__group">
                    <h3 className="ui-doc__group-title">
                        Body Actions
                    </h3>

                    <Button
                        variant="solid"
                        size="md"
                        color="primary"
                        onClick={() => setIsNoFooterOpen(true)}
                    >
                        Body Actions 열기
                    </Button>

                    <Modal
                        open={isNoFooterOpen}
                        title="안내"
                        size="md"
                        onClose={() => setIsNoFooterOpen(false)}
                    >
                        <p>
                            footer 없이 body 내부에서 버튼을 사용하는 예시입니다.
                        </p>

                        <div className="ui-modal__actions">
                            <Button
                                variant="solid"
                                color="primary"
                                size="md"
                                onClick={() => setIsNoFooterOpen(false)}
                            >
                                확인
                            </Button>
                        </div>
                    </Modal>
                </div>

                <div className="ui-doc__group">
                    <h3 className="ui-doc__group-title">
                        Initial Focus
                    </h3>

                    <Button
                        variant="solid"
                        color="primary"
                        size="md"
                        onClick={() => setIsSearchOpen(true)}
                    >
                        Initial Focus 열기
                    </Button>

                    {/* 첫 요소(분류) 대신 검색어 입력에 처음 포커스를 준다 */}
                    <Modal
                        open={isSearchOpen}
                        title="게시글 검색"
                        size="md"
                        initialFocusRef={searchInputRef}
                        onClose={() => setIsSearchOpen(false)}
                        footer={
                            <>
                                <Button
                                    variant="outline"
                                    color="secondary"
                                    size="md"
                                    onClick={() => setIsSearchOpen(false)}
                                >
                                    취소
                                </Button>

                                <Button
                                    variant="solid"
                                    color="primary"
                                    size="md"
                                    onClick={() => setIsSearchOpen(false)}
                                >
                                    검색
                                </Button>
                            </>
                        }
                    >
                        <Select
                            id="modal-search-category"
                            label="분류"
                            options={[
                                {
                                    label: '전체',
                                    value: 'all',
                                },
                                {
                                    label: '공지',
                                    value: 'notice',
                                },
                            ]}
                        />

                        <Input
                            ref={searchInputRef}
                            id="modal-search-keyword"
                            label="검색어"
                            placeholder="검색어를 입력하세요."
                        />
                    </Modal>
                </div>
            </section>
        </main>
    );
}

export default ModalPage;
/**
 * 모달 바깥을 inert로 막는다. (Modal 내부용)
 *
 * Modal은 document.body 바로 아래에 portal로 그려진다.
 * 그래서 keep(모달의 최상위 요소)의 형제, 즉 body의 다른 직속 자식(앱의 #root 등)에 inert 속성을 준다.
 * inert인 요소와 그 안의 요소는 포커스·클릭을 받지 않고 접근성 트리에서도 빠진다.
 *
 * 원래 inert가 아니었던 요소만 기록해 두고, 돌려준 함수를 부르면 그것만 되돌린다.
 * - StrictMode에서 effect가 "설정 → 정리 → 설정"으로 두 번 돌아도 상태가 맞는다.
 * - 이미 inert인 요소(다른 모달이 막아 둔 것 등)는 건드리지 않는다.
 *
 * 실제 DOM 대신 아래 최소 형태만 쓰므로, 브라우저 없는 단위 테스트에서 가짜 요소로 검증할 수 있다.
 */
export interface InertTarget {
    hasAttribute(name: string): boolean;
    setAttribute(name: string, value: string): void;
    removeAttribute(name: string): void;
}

export interface InertKeep {
    parentElement: { children: ArrayLike<InertTarget> } | null;
}

export function inertOutside(keep: InertKeep): () => void {
    const siblings = keep.parentElement ? Array.from(keep.parentElement.children) : [];
    const changed: InertTarget[] = [];

    for (const element of siblings) {
        if ((element as unknown) === keep || element.hasAttribute('inert')) continue;
        element.setAttribute('inert', '');
        changed.push(element);
    }

    return () => {
        for (const element of changed) element.removeAttribute('inert');
    };
}

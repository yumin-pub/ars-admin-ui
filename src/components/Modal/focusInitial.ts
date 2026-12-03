/**
 * 모달이 열릴 때 처음 포커스할 요소를 정하고 포커스한다. (Modal 내부용, index.ts로 내보내지 않는다)
 *
 * 1. preferred(initialFocusRef로 받은 요소)가 패널 안에 있으면 그 요소에 focus()를 건다.
 *    실제로 포커스가 갔을 때만(disabled, 숨김 등이 아니어서) 그 요소로 끝낸다.
 *    포커스가 그 요소 또는 그 안쪽 요소에 있으면 성공이다. (Modal은 isFocused를 target.contains(activeElement)로 준다)
 * 2. preferred가 없거나, 패널 밖이거나, 포커스를 받지 못하면 fallback(기존 규칙: Body → Footer → 패널)으로 간다.
 *
 * 실제 DOM 대신 아래 최소 형태만 쓰므로, 브라우저 없는 단위 테스트에서 가짜 요소로 검증할 수 있다.
 */
export interface FocusTarget {
    focus(): void;
}

export interface FocusInitialOptions<T extends FocusTarget> {
    panel: { contains(node: T): boolean } | null;
    preferred: T | null | undefined;
    fallback: () => T | null | undefined;
    isFocused: (target: T) => boolean;
}

export function focusInitial<T extends FocusTarget>({
    panel,
    preferred,
    fallback,
    isFocused,
}: FocusInitialOptions<T>): T | null {
    if (preferred && panel?.contains(preferred)) {
        preferred.focus();
        if (isFocused(preferred)) return preferred;
    }

    const target = fallback() ?? null;
    target?.focus();
    return target;
}

import { describe, expect, it } from 'vitest';

import { focusInitial } from './focusInitial';
import type { FocusTarget } from './focusInitial';

/**
 * 포커스만 다루는 가짜 요소 (단위 테스트는 브라우저 없이 node에서 돈다)
 * - focusable이 false면 disabled처럼 focus()를 불러도 포커스가 가지 않는다.
 * - delegateTo가 있으면 안쪽 요소로 포커스를 넘기는 래퍼처럼 동작한다.
 * - contains는 DOM처럼 자기 자신과 자손에 true다.
 */
let activeName: string | null = null;

class FakeElement implements FocusTarget {
    readonly name: string;
    readonly focusable: boolean;
    readonly children: FakeElement[];
    delegateTo: FakeElement | null = null;
    focusCalls = 0;

    constructor(name: string, options: { focusable?: boolean; children?: FakeElement[] } = {}) {
        this.name = name;
        this.focusable = options.focusable ?? true;
        this.children = options.children ?? [];
    }

    focus() {
        this.focusCalls += 1;
        if (this.delegateTo) this.delegateTo.focus();
        else if (this.focusable) activeName = this.name;
    }

    contains(node: FakeElement): boolean {
        return node.name === this.name || this.children.some((child) => child.contains(node));
    }

    containsName(name: string): boolean {
        return name === this.name || this.children.some((child) => child.containsName(name));
    }
}

/**
 * children을 담은 가짜 패널
 */
const panel = (...children: FakeElement[]) => new FakeElement('패널', { children });

function run(options: {
    panel: FakeElement | null;
    preferred: FakeElement | null | undefined;
    fallback: FakeElement | null;
}) {
    activeName = null;
    let fallbackCalls = 0;
    const result = focusInitial<FakeElement>({
        panel: options.panel,
        preferred: options.preferred,
        fallback: () => {
            fallbackCalls += 1;
            return options.fallback;
        },
        // Modal과 같은 판정: 포커스가 target 또는 그 안쪽에 있으면 성공
        isFocused: (target) => activeName !== null && target.containsName(activeName),
    });
    return { result, fallbackCalls };
}

describe('focusInitial', () => {
    it('preferred가 패널 안에 있고 포커스를 받으면 그 요소에 포커스하고, 기존 규칙(fallback)은 부르지 않는다', () => {
        const first = new FakeElement('분류');
        const keyword = new FakeElement('검색어');

        const { result, fallbackCalls } = run({ panel: panel(first, keyword), preferred: keyword, fallback: first });

        expect(result).toBe(keyword);
        expect(activeName).toBe(keyword.name);
        expect(fallbackCalls).toBe(0);
        expect(first.focusCalls).toBe(0);
    });

    it('preferred가 없으면(undefined, null) 기존 규칙(fallback)으로 간다', () => {
        const first = new FakeElement('분류');

        expect(run({ panel: panel(first), preferred: undefined, fallback: first }).result).toBe(first);
        expect(activeName).toBe(first.name);

        expect(run({ panel: panel(first), preferred: null, fallback: first }).result).toBe(first);
        expect(activeName).toBe(first.name);
    });

    it('preferred가 패널 밖이면 focus()를 부르지 않고 기존 규칙으로 간다', () => {
        const first = new FakeElement('분류');
        const outside = new FakeElement('배경 버튼');

        const { result } = run({ panel: panel(first), preferred: outside, fallback: first });

        expect(result).toBe(first);
        expect(activeName).toBe(first.name);
        expect(outside.focusCalls).toBe(0);
    });

    it('preferred가 포커스를 받지 못하면(disabled 등) 기존 규칙으로 간다', () => {
        const first = new FakeElement('분류');
        const disabled = new FakeElement('검색어(disabled)', { focusable: false });

        const { result } = run({ panel: panel(first, disabled), preferred: disabled, fallback: first });

        expect(disabled.focusCalls).toBe(1);
        expect(result).toBe(first);
        expect(activeName).toBe(first.name);
    });

    it('preferred가 안쪽 요소로 포커스를 넘기는 래퍼면 성공으로 보고, 기존 규칙이 포커스를 빼앗지 않는다', () => {
        const first = new FakeElement('분류');
        const inner = new FakeElement('안쪽 input');
        const wrapper = new FakeElement('래퍼', { focusable: false, children: [inner] });
        wrapper.delegateTo = inner;

        const { result, fallbackCalls } = run({ panel: panel(first, wrapper), preferred: wrapper, fallback: first });

        expect(result).toBe(wrapper);
        expect(activeName).toBe(inner.name);
        expect(fallbackCalls).toBe(0);
        expect(first.focusCalls).toBe(0);
    });

    it('preferred가 패널 자신이면(contains가 자기 자신에 true) 패널에 포커스한다', () => {
        const first = new FakeElement('분류');
        const self = panel(first);

        const { result, fallbackCalls } = run({ panel: self, preferred: self, fallback: first });

        expect(result).toBe(self);
        expect(activeName).toBe(self.name);
        expect(fallbackCalls).toBe(0);
    });

    it('패널이 없으면 preferred를 쓰지 않고 기존 규칙으로 간다', () => {
        const keyword = new FakeElement('검색어');

        expect(run({ panel: null, preferred: keyword, fallback: null }).result).toBeNull();
        expect(keyword.focusCalls).toBe(0);
        expect(activeName).toBeNull();
    });
});

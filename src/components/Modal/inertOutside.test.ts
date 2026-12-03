import { describe, expect, it } from 'vitest';

import { inertOutside } from './inertOutside';
import type { InertTarget } from './inertOutside';

/**
 * 속성만 다루는 가짜 요소 (단위 테스트는 브라우저 없이 node에서 돈다)
 */
class FakeElement implements InertTarget {
    readonly name: string;
    readonly attributes = new Map<string, string>();
    parentElement: { children: FakeElement[] } | null = null;

    constructor(name: string, attributes: Record<string, string> = {}) {
        this.name = name;
        for (const [key, value] of Object.entries(attributes)) this.attributes.set(key, value);
    }

    hasAttribute(name: string) { return this.attributes.has(name); }
    setAttribute(name: string, value: string) { this.attributes.set(name, value); }
    removeAttribute(name: string) { this.attributes.delete(name); }
}

/**
 * body 아래에 children을 둔다.
 */
function body(...children: FakeElement[]) {
    const parent = { children };
    for (const child of children) child.parentElement = parent;
    return parent;
}

const inertNames = (elements: FakeElement[]) => elements.filter((e) => e.hasAttribute('inert')).map((e) => e.name);

describe('inertOutside', () => {
    it('모달을 뺀 body의 다른 직속 자식에 inert 속성(빈 값)을 준다', () => {
        const root = new FakeElement('#root');
        const script = new FakeElement('script');
        const modal = new FakeElement('.ui-modal');
        body(root, script, modal);

        inertOutside(modal);

        expect(inertNames([root, script, modal])).toEqual(['#root', 'script']);
        expect(root.attributes.get('inert')).toBe('');
        expect(modal.hasAttribute('inert')).toBe(false);
    });

    it('되돌리면 inert 속성이 없어진다', () => {
        const root = new FakeElement('#root');
        const modal = new FakeElement('.ui-modal');
        body(root, modal);

        const restore = inertOutside(modal);
        restore();

        expect(root.hasAttribute('inert')).toBe(false);
    });

    it('원래 inert였던 요소는 되돌릴 때도 그대로 둔다', () => {
        const alreadyInert = new FakeElement('aside', { inert: '' });
        const root = new FakeElement('#root');
        const modal = new FakeElement('.ui-modal');
        body(alreadyInert, root, modal);

        const restore = inertOutside(modal);
        restore();

        expect(alreadyInert.hasAttribute('inert')).toBe(true);
        expect(root.hasAttribute('inert')).toBe(false);
    });

    it('StrictMode처럼 설정 → 정리 → 설정을 거쳐도 상태가 맞다', () => {
        const root = new FakeElement('#root');
        const modal = new FakeElement('.ui-modal');
        body(root, modal);

        const first = inertOutside(modal);
        first();
        const second = inertOutside(modal);
        expect(root.hasAttribute('inert')).toBe(true);

        second();
        expect(root.hasAttribute('inert')).toBe(false);
    });

    it('중첩: 안쪽 모달은 바깥 모달만 막고, 닫힐 때 바깥 모달만 풀어 준다', () => {
        const root = new FakeElement('#root');
        const outer = new FakeElement('outer');
        const parent = body(root, outer);

        const restoreOuter = inertOutside(outer); // root를 막음

        // 바깥 모달이 열린 뒤에 안쪽 모달이 body에 붙는다
        const inner = new FakeElement('inner');
        parent.children.push(inner);
        inner.parentElement = parent;
        const restoreInner = inertOutside(inner); // root는 이미 inert라 건드리지 않고 outer만 막음

        expect(inertNames([root, outer, inner])).toEqual(['#root', 'outer']);

        restoreInner();
        expect(inertNames([root, outer, inner])).toEqual(['#root']);

        restoreOuter();
        expect(inertNames([root, outer, inner])).toEqual([]);
    });

    it('부모가 없으면 아무것도 하지 않는다', () => {
        const modal = new FakeElement('.ui-modal');

        expect(() => inertOutside(modal)()).not.toThrow();
    });
});

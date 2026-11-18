import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRenderer, h, markRaw, nextTick, ref } from 'vue';
import { useScrollReveals } from '../src/composables/use-scroll-reveals.ts';

class ListenerTarget {
    listeners = new Map();
    addEventListener(type, listener) {
        if (!this.listeners.has(type)) this.listeners.set(type, new Set());
        this.listeners.get(type).add(listener);
    }
    removeEventListener(type, listener) { this.listeners.get(type)?.delete(listener); }
    dispatch(type, target = null) { for (const listener of this.listeners.get(type) ?? []) listener({ target }); }
    count(type) { return this.listeners.get(type)?.size ?? 0; }
}

function matches(node, selector) {
    const direct = selector.split(' > ');
    if (direct.length === 2) return matches(node, direct[1]) && matches(node.parent, direct[0]);
    const descendant = selector.lastIndexOf(' ');
    if (descendant > -1) {
        if (!matches(node, selector.slice(descendant + 1))) return false;
        for (let parent = node.parent; parent; parent = parent.parent) if (matches(parent, selector.slice(0, descendant))) return true;
        return false;
    }
    const match = /^\.([\w-]+)(?::nth-child\((\d+)\))?$/.exec(selector);
    return !!node && !!match && String(node.props.class ?? '').split(' ').includes(match[1])
        && (!match[2] || node.parent?.children.indexOf(node) === Number(match[2]) - 1);
}

function mountHarness(t, { page = 'work', tops = [100, 300, 500, 900, 1100, 1300], reduced = false, supported = true, animationSupported = true } = {}) {
    const original = new Map(['window', 'document'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
    const animations = [];
    const observers = [];
    const mutationObservers = [];
    const frames = new Map();
    let frameId = 0;
    const preference = Object.assign(new ListenerTarget(), { matches: reduced });
    const fakeDocument = Object.assign(new ListenerTarget(), { hidden: false, activeElement: null });
    const fakeWindow = {
        innerHeight: 800,
        matchMedia: () => preference,
        requestAnimationFrame(callback) { frames.set(++frameId, callback); return frameId; },
        cancelAnimationFrame(id) { frames.delete(id); },
        IntersectionObserver: supported ? class {
            observed = new Set();
            constructor(callback, options) { this.callback = callback; this.options = options; observers.push(this); }
            observe(element) { this.observed.add(element); }
            unobserve(element) { this.observed.delete(element); }
            disconnect() { this.observed.clear(); }
            emit(target, isIntersecting = true) { this.callback([{ target, isIntersecting }]); }
        } : undefined,
        MutationObserver: class {
            constructor(callback) { this.callback = callback; mutationObservers.push(this); }
            observe(_root, options) { this.options = options; this.connected = true; }
            disconnect() { this.connected = false; }
            emit() { if (this.connected) this.callback([]); }
        },
    };
    class HostNode {
        constructor(tag) { markRaw(this); this.tag = tag; this.props = {}; this.children = []; this.parent = null; }
        contains(target) { return this === target || this.children.some(child => child.contains(target)); }
        getBoundingClientRect() {
            const top = this.top ?? this.props.top ?? 0;
            return { top, bottom: top + 160, width: 300, height: 160 };
        }
        querySelectorAll(selector) {
            const result = [];
            for (const child of this.children) {
                if (selector.split(', ').some(part => matches(child, part))) result.push(child);
                result.push(...child.querySelectorAll(selector));
            }
            return result;
        }
        animate = animationSupported ? (keyframes, options) => {
            let resolve;
            let reject;
            const animation = {
                element: this, keyframes, options, cancelled: false,
                finished: new Promise((res, rej) => { resolve = res; reject = rej; }),
                finish: () => resolve(),
                cancel() { this.cancelled = true; reject(new Error('cancelled')); },
            };
            animations.push(animation);
            return animation;
        } : undefined;
    }
    Object.defineProperties(globalThis, {
        window: { configurable: true, value: fakeWindow },
        document: { configurable: true, value: fakeDocument },
    });
    const renderer = createRenderer({
        createElement: tag => new HostNode(tag),
        createText: () => new HostNode('#text'),
        createComment: () => new HostNode('#comment'),
        setText() {}, setElementText() {},
        patchProp: (node, key, _previous, value) => { node.props[key] = value; },
        parentNode: node => node.parent,
        nextSibling: node => node.parent?.children[node.parent.children.indexOf(node) + 1] ?? null,
        insert(node, parent, anchor = null) {
            if (node.parent) node.parent.children.splice(node.parent.children.indexOf(node), 1);
            const index = anchor ? parent.children.indexOf(anchor) : -1;
            parent.children.splice(index < 0 ? parent.children.length : index, 0, node);
            node.parent = parent;
        },
        remove(node) { node.parent?.children.splice(node.parent.children.indexOf(node), 1); node.parent = null; },
    });
    const cards = ref(tops.map((top, index) => ({ id: index + 1, top })));
    const root = ref(null);
    let motion;
    const app = renderer.createApp({
        setup() {
            motion = useScrollReveals(root);
            return () => h('main', { ref: root }, page === 'home'
                ? h('section', { class: 'peach-projects', top: tops[0] }, [h('button')])
                : h('div', { class: page === 'work' ? 'work-page' : 'writing-page' }, [
                    h('div', { class: page === 'work' ? 'project-grid' : 'article-list' }, cards.value.map(card => h('article', {
                        key: card.id, id: card.id, top: card.top, class: page === 'work' ? 'project-card' : 'article-card',
                    }, [h('button')]))),
                ]));
        },
    });
    app.mount(new HostNode('root'));
    let unmounted = false;
    function unmount() { if (!unmounted) { unmounted = true; app.unmount(); } }
    async function flush() {
        await nextTick();
        for (let cycle = 0; cycle < 3; cycle++) {
            const callbacks = [...frames.values()];
            frames.clear();
            callbacks.forEach(callback => callback());
            await nextTick();
        }
    }
    t.after(async () => {
        unmount();
        await nextTick();
        for (const [key, descriptor] of original) {
            if (descriptor) Object.defineProperty(globalThis, key, descriptor);
            else delete globalThis[key];
        }
    });
    return {
        motion, cards, root, animations, observers, mutationObservers, preference, fakeDocument, frames, flush, unmount,
        observer: () => observers[0],
        targets: () => [...(observers[0]?.observed ?? [])],
        enter(element, top = 650) { element.top = top; observers[0].emit(element); },
    };
}

test('only the authored gallery row is observed and each arrival runs once without opacity or FLIP ownership', async t => {
    const harness = mountHarness(t, { tops: [100, 300, 500, 900, 1100, 1300, 1500, 1700, 1900] });
    await harness.flush();
    assert.deepEqual(harness.targets().map(element => element.props.id), [4, 5, 6]);
    assert.equal(harness.animations.length, 0, 'initial HTML has no animation or hidden state');
    const target = harness.targets()[0];
    harness.enter(target);
    const animation = harness.animations[0];
    assert.deepEqual(animation.keyframes, [{ translate: '0 8px' }, { translate: '0 0px' }]);
    assert.equal(animation.options.duration, 380);
    assert.ok(!harness.targets().includes(target));
    animation.finish();
    await harness.flush();
    assert.equal(animation.cancelled, true, 'finished effects release their resources');
    harness.observer().emit(target);
    harness.mutationObservers[0].emit();
    await harness.flush();
    assert.equal(harness.animations.length, 1);
    assert.deepEqual(harness.targets().map(element => element.props.id), [5, 6], 'later rows cannot refill a completed arrival');
});

test('initial viewport and above-viewport history content never becomes a delayed reveal', async t => {
    const harness = mountHarness(t, { tops: [0, 0, 0, -600, 20, 700] });
    await harness.flush();
    assert.equal(harness.targets().length, 0);
    harness.motion.resume();
    await harness.flush();
    assert.equal(harness.targets().length, 0);
    assert.equal(harness.animations.length, 0);
});

test('a visible second gallery row gives the one-shot budget to the third row', async t => {
    const harness = mountHarness(t, { tops: [100, 100, 100, 700, 700, 700, 1200, 1200, 1200, 1700] });
    await harness.flush();
    assert.deepEqual(harness.targets().map(element => element.props.id), [7, 8, 9]);
    for (const target of harness.targets()) harness.enter(target);
    harness.animations.forEach(animation => animation.finish());
    await harness.flush();
    harness.mutationObservers[0].emit();
    await harness.flush();
    assert.equal(harness.targets().length, 0, 'the following row never replenishes the three-target budget');
    assert.equal(harness.animations.length, 3);
});

test('home has one collection moment and writing has only its two authored cards', async t => {
    for (const options of [{ page: 'home', tops: [900], expected: 1 }, { page: 'blog', tops: [100, 900, 1100, 1300], expected: 2 }]) {
        await t.test(options.page, async subtest => {
            const harness = mountHarness(subtest, options);
            await harness.flush();
            assert.equal(harness.targets().length, options.expected);
        });
    }
});

test('keyboard focus settles pending and active targets immediately', async t => {
    const harness = mountHarness(t);
    await harness.flush();
    const [first, second] = harness.targets();
    harness.fakeDocument.activeElement = first.children[0];
    harness.fakeDocument.dispatch('focusin', first.children[0]);
    harness.enter(first);
    assert.equal(harness.animations.length, 0);
    harness.fakeDocument.activeElement = null;
    harness.enter(second);
    harness.fakeDocument.dispatch('focusin', second.children[0]);
    assert.equal(harness.animations[0].cancelled, true);
});

test('reduced motion and missing browser APIs leave all content immediately available', async t => {
    for (const options of [{ reduced: true }, { supported: false }, { animationSupported: false }]) {
        await t.test(JSON.stringify(options), async subtest => {
            const harness = mountHarness(subtest, options);
            await harness.flush();
            assert.equal(harness.targets().length, 0);
            assert.equal(harness.animations.length, 0);
        });
    }
});

test('preference and hidden-document changes cancel active arrivals without replay', async t => {
    for (const change of ['preference', 'hidden']) {
        await t.test(change, async subtest => {
            const harness = mountHarness(subtest);
            await harness.flush();
            harness.enter(harness.targets()[0]);
            if (change === 'preference') {
                harness.preference.matches = true;
                harness.preference.dispatch('change');
            } else {
                harness.fakeDocument.hidden = true;
                harness.fakeDocument.dispatch('visibilitychange');
            }
            await harness.flush();
            assert.ok(harness.animations.every(animation => animation.cancelled));
            assert.equal(harness.targets().length, 0);
            harness.preference.matches = false;
            harness.fakeDocument.hidden = false;
            harness.fakeDocument.dispatch('visibilitychange');
            await harness.flush();
            assert.equal(harness.targets().length, 0);
        });
    }
});

test('navigation pauses observers and a query-filter DOM change drops removed targets', async t => {
    const harness = mountHarness(t);
    await harness.flush();
    harness.enter(harness.targets()[0]);
    harness.motion.pause();
    assert.equal(harness.targets().length, 0);
    assert.equal(harness.animations[0].cancelled, true);
    assert.equal(harness.mutationObservers[0].connected, false);
    harness.cards.value = Array.from({ length: 6 }, (_, index) => ({ id: index + 20, top: 900 + index * 200 }));
    await harness.flush();
    assert.equal(harness.targets().length, 0, 'replacement DOM stays still during the page transition');
    harness.motion.resume();
    await harness.flush();
    assert.deepEqual(harness.targets().map(element => element.props.id), [23, 24, 25]);
    assert.deepEqual(harness.mutationObservers[0].options, { childList: true, subtree: true });
    harness.cards.value = harness.cards.value.slice(0, 3);
    await nextTick();
    harness.mutationObservers[0].emit();
    await harness.flush();
    assert.equal(harness.targets().length, 0);
});

test('upward entry remains still and unmount clears every observer, listener, animation, and scheduled frame', async t => {
    const harness = mountHarness(t);
    await harness.flush();
    const [first, second] = harness.targets();
    harness.enter(first, -20);
    assert.equal(harness.animations.length, 0);
    harness.enter(second);
    harness.mutationObservers[0].emit();
    harness.unmount();
    await harness.flush();
    assert.ok(harness.animations.every(animation => animation.cancelled));
    assert.equal(harness.targets().length, 0);
    assert.equal(harness.frames.size, 0);
    assert.equal(harness.mutationObservers[0].connected, false);
    assert.equal(harness.fakeDocument.count('focusin'), 0);
    assert.equal(harness.fakeDocument.count('visibilitychange'), 0);
    assert.equal(harness.preference.count('change'), 0);
});

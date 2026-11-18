import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRenderer, h, markRaw, nextTick, ref } from 'vue';
import { useProjectPreviewMotion } from '../src/composables/use-project-preview-motion.ts';

const bounds = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });

class ListenerTarget {
    listeners = new Map();

    addEventListener(type, listener) {
        if (!this.listeners.has(type)) this.listeners.set(type, new Set());
        this.listeners.get(type).add(listener);
    }

    removeEventListener(type, listener) {
        this.listeners.get(type)?.delete(listener);
    }

    dispatch(type) {
        for (const listener of [...(this.listeners.get(type) ?? [])]) listener(new Event(type));
    }

    count(type) {
        return this.listeners.get(type)?.size ?? 0;
    }
}

async function flush() {
    // Include post-flush watchers, transition nextTick, and WAAPI promise continuations.
    for (let cycle = 0; cycle < 4; cycle++) await nextTick();
}

function assertFiniteFrames(animations) {
    assert.ok(animations.length > 0, 'an animation was created');
    for (const animation of animations) {
        assert.ok(Number.isFinite(animation.options.duration) && animation.options.duration > 0);
        for (const frame of animation.frames) {
            for (const value of Object.values(frame)) {
                assert.doesNotMatch(String(value), /NaN|Infinity|undefined/);
                for (const number of String(value).match(/-?(?:\d*\.?\d+)(?:e[-+]?\d+)?/gi) ?? []) {
                    assert.ok(Number.isFinite(Number(number)));
                }
            }
        }
    }
}

function assertImageStartsAt(animation, natural, expected) {
    const match = /^translate\(([-+\d.e]+)px, ([-+\d.e]+)px\) scale\(([-+\d.e]+), ([-+\d.e]+)\)$/.exec(animation.frames[0].transform);
    assert.ok(match, 'the image has a finite starting transform');
    const [x, y, scaleX, scaleY] = match.slice(1).map(Number);
    const actual = [natural.left + x, natural.top + y, natural.width * scaleX, natural.height * scaleY];
    [expected.left, expected.top, expected.width, expected.height].forEach((value, index) => {
        assert.ok(Math.abs(actual[index] - value) < 0.0001, `image geometry ${index} starts at its visible position`);
    });
}

function mountHarness(t, { reduced = false, animationSupported = true } = {}) {
    const originalGlobals = new Map(['window', 'document', 'getComputedStyle'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
    const preference = Object.assign(new ListenerTarget(), { matches: reduced });
    const fakeWindow = Object.assign(new ListenerTarget(), { matchMedia: () => preference });
    const fakeDocument = Object.assign(new ListenerTarget(), { hidden: false });
    const fixture = {
        animations: [],
        geometry: {
            thumbnail: bounds(32, 72, 128, 80),
            panel: bounds(32, 180, 400, 296),
            content: bounds(32, 180, 400, 296),
            image: bounds(32, 196, 400, 250),
        },
        visual: {},
        captionOpacity: '1',
    };

    class HostNode {
        constructor(tag) {
            this.tag = tag;
            this.props = {};
            this.children = [];
            this.parent = null;
            if (!animationSupported) this.animate = undefined;
            markRaw(this);
        }

        get role() {
            const classes = String(this.props.class ?? '').split(' ');
            if (classes.includes('project-preview-image')) return 'image';
            if (classes.includes('project-preview-caption')) return 'caption';
            if (classes.includes('project-preview-content')) return 'content';
            return classes.find(value => value === 'panel' || value === 'thumbnail');
        }

        getBoundingClientRect() {
            const animated = fixture.animations.some(animation => animation.element === this && !animation.cancelled);
            return (animated && fixture.visual[this.role]) || fixture.geometry[this.role] || bounds(0, 0, 0, 0);
        }

        querySelector(selector) {
            for (const child of this.children) {
                if (String(child.props.class ?? '').split(' ').includes(selector.slice(1))) return child;
                const nested = child.querySelector(selector);
                if (nested) return nested;
            }
            return null;
        }

        animate(frames, options) {
            let resolveFinished;
            let rejectFinished;
            const animation = {
                element: this,
                role: this.role,
                frames: structuredClone(frames),
                options: { ...options },
                cancelled: false,
                cancelCount: 0,
                finished: new Promise((resolve, reject) => {
                    resolveFinished = resolve;
                    rejectFinished = reject;
                }),
                finish() { resolveFinished(); },
                cancel() {
                    this.cancelled = true;
                    this.cancelCount++;
                    rejectFinished(new Error('Animation cancelled'));
                },
            };
            fixture.animations.push(animation);
            return animation;
        }
    }

    Object.defineProperties(globalThis, {
        window: { configurable: true, writable: true, value: fakeWindow },
        document: { configurable: true, writable: true, value: fakeDocument },
        getComputedStyle: { configurable: true, writable: true, value: () => ({ opacity: fixture.captionOpacity }) },
    });

    const renderer = createRenderer({
        createElement: tag => new HostNode(tag),
        createText: text => Object.assign(new HostNode('#text'), { text }),
        createComment: text => Object.assign(new HostNode('#comment'), { text }),
        setText: (node, text) => { node.text = text; },
        setElementText: (node, text) => { node.text = text; node.children = []; },
        patchProp: (node, key, _previous, value) => { node.props[key] = value; },
        parentNode: node => node.parent,
        nextSibling: node => node.parent?.children[node.parent.children.indexOf(node) + 1] ?? null,
        insert(node, parent, anchor = null) {
            if (node.parent) node.parent.children.splice(node.parent.children.indexOf(node), 1);
            const index = anchor ? parent.children.indexOf(anchor) : -1;
            parent.children.splice(index < 0 ? parent.children.length : index, 0, node);
            node.parent = parent;
        },
        remove(node) {
            if (node.parent) node.parent.children.splice(node.parent.children.indexOf(node), 1);
            node.parent = null;
        },
    });
    const open = ref(false);
    const enabled = ref(true);
    let motion;
    let unmounted = false;
    const app = renderer.createApp({
        setup() {
            motion = useProjectPreviewMotion(() => open.value, () => enabled.value);
            return () => h('article', [
                h('span', { class: 'thumbnail', ref: motion.thumbnail }),
                motion.panelVisible.value ? h('div', { class: 'panel', ref: motion.panel }, [
                    h('figure', { class: 'project-preview-content' }, [
                        h('img', { class: 'project-preview-image' }),
                        h('figcaption', { class: 'project-preview-caption' }, 'Project preview'),
                    ]),
                ]) : null,
            ]);
        },
    });
    app.mount(new HostNode('root'));
    const unmount = () => {
        if (unmounted) return;
        unmounted = true;
        app.unmount();
    };
    t.after(async () => {
        unmount();
        await flush();
        for (const [key, descriptor] of originalGlobals) {
            if (descriptor) Object.defineProperty(globalThis, key, descriptor);
            else delete globalThis[key];
        }
    });
    return {
        motion, fixture, preference, fakeWindow, fakeDocument, open, enabled, unmount,
        async setOpen(value) { open.value = value; await flush(); },
        active: () => fixture.animations.filter(animation => !animation.cancelled),
    };
}

test('opening travels from the thumbnail and releases its animations after finishing', async (t) => {
    const harness = mountHarness(t);
    assert.equal(harness.motion.panelVisible.value, false);
    await harness.setOpen(true);
    const animations = harness.active();
    assertFiniteFrames(animations);
    assert.equal(harness.motion.panelVisible.value, true);
    assert.equal(harness.motion.animating.value, true);
    const panelAnimation = animations.find(animation => animation.role === 'panel');
    assert.equal(Number.parseFloat(panelAnimation.frames[0].height), 0);
    assert.equal(Number.parseFloat(panelAnimation.frames.at(-1).height), harness.fixture.geometry.panel.height);
    assertImageStartsAt(animations.find(animation => animation.role === 'image'), harness.fixture.geometry.image, harness.fixture.geometry.thumbnail);

    animations.forEach(animation => animation.finish());
    await flush();
    assert.equal(harness.motion.panelVisible.value, true);
    assert.ok(harness.motion.panel.value, 'the expanded panel remains mounted');
    assert.equal(harness.motion.animating.value, false);
    assert.equal(harness.active().length, 0);
    assert.ok(animations.every(animation => animation.cancelCount === 1));
});

test('mid-flight reversal starts at the current panel, image, and caption appearance', async (t) => {
    const harness = mountHarness(t);
    await harness.setOpen(true);
    const opening = harness.active();
    const visiblePanel = bounds(32, 180, 400, 117);
    const visibleImage = bounds(42, 130, 216, 135);
    harness.fixture.visual = { panel: visiblePanel, image: visibleImage };
    harness.fixture.captionOpacity = '0.37';
    await harness.setOpen(false);
    const closing = harness.active();
    assertFiniteFrames(closing);
    assert.ok(opening.every(animation => animation.cancelled));
    assert.equal(harness.motion.panelVisible.value, true, 'keep the panel mounted during collapse');
    assert.equal(Number.parseFloat(closing.find(animation => animation.role === 'panel').frames[0].height), visiblePanel.height);
    assertImageStartsAt(closing.find(animation => animation.role === 'image'), harness.fixture.geometry.image, visibleImage);
    assert.equal(closing.find(animation => animation.role === 'caption').frames[0].opacity, '0.37');

    closing.forEach(animation => animation.finish());
    await flush();
    assert.equal(harness.motion.panelVisible.value, false);
    assert.equal(harness.motion.panel.value, null);
    assert.equal(harness.motion.animating.value, false);
    assert.equal(harness.active().length, 0);
});

test('an obsolete closing completion cannot hide a newer opening', async (t) => {
    const harness = mountHarness(t);
    await harness.setOpen(true);
    await harness.setOpen(false);
    const closing = harness.active();
    // Resolve old completion work, then reopen before its promise continuation runs.
    closing.forEach(animation => animation.finish());
    harness.open.value = true;
    await flush();
    assert.ok(closing.every(animation => animation.cancelled));
    assert.equal(harness.motion.panelVisible.value, true);
    assert.equal(harness.motion.animating.value, true);
    const reopening = harness.active();
    assertFiniteFrames(reopening);
    reopening.forEach(animation => animation.finish());
    await flush();
    assert.equal(harness.motion.panelVisible.value, true);
    assert.ok(harness.motion.panel.value);
    assert.equal(harness.motion.animating.value, false);
});

test('reduced motion and missing WAAPI settle immediately without creating animations', async (t) => {
    for (const options of [{ reduced: true }, { animationSupported: false }]) {
        await t.test(JSON.stringify(options), async (subtest) => {
            const harness = mountHarness(subtest, options);
            await harness.setOpen(true);
            assert.equal(harness.motion.panelVisible.value, true);
            assert.equal(harness.motion.animating.value, false);
            assert.equal(harness.fixture.animations.length, 0);
            await harness.setOpen(false);
            assert.equal(harness.motion.panelVisible.value, false);
            assert.equal(harness.motion.panel.value, null);
            assert.equal(harness.fixture.animations.length, 0);
        });
    }
});

test('image loading preserves stable geometry and settles only when layout changes', async (t) => {
    const harness = mountHarness(t);
    await harness.setOpen(true);
    const opening = harness.active();
    harness.motion.onImageLoad();
    await flush();
    assert.equal(harness.motion.animating.value, true);
    assert.ok(opening.every(animation => !animation.cancelled));

    harness.fixture.geometry.content = bounds(32, 180, 400, 340);
    harness.motion.onImageLoad();
    await flush();
    assert.equal(harness.motion.panelVisible.value, true);
    assert.equal(harness.motion.animating.value, false);
    assert.ok(opening.every(animation => animation.cancelled));
    assert.equal(harness.active().length, 0);
});

test('resize and hidden-document events settle to the latest requested state', async (t) => {
    const harness = mountHarness(t);
    await harness.setOpen(true);
    const opening = harness.active();
    harness.fakeWindow.dispatch('resize');
    await flush();
    assert.ok(opening.every(animation => animation.cancelled));
    assert.equal(harness.motion.panelVisible.value, true);
    assert.equal(harness.motion.animating.value, false);

    await harness.setOpen(false);
    const closing = harness.active();
    harness.fakeDocument.hidden = true;
    harness.fakeDocument.dispatch('visibilitychange');
    await flush();
    assert.ok(closing.every(animation => animation.cancelled));
    assert.equal(harness.motion.panelVisible.value, false);
    assert.equal(harness.motion.animating.value, false);
    assert.equal(harness.motion.panel.value, null);
    await harness.setOpen(true);
    assert.equal(harness.motion.panelVisible.value, true);
    assert.equal(harness.active().length, 0, 'hidden documents do not start another animation');
});

test('unmount cancels in-flight motion and removes every browser listener', async (t) => {
    const harness = mountHarness(t);
    await harness.setOpen(true);
    const opening = harness.active();
    assert.equal(harness.fakeWindow.count('resize'), 1);
    assert.equal(harness.fakeDocument.count('visibilitychange'), 1);
    assert.equal(harness.preference.count('change'), 1);
    harness.unmount();
    await flush();
    assert.ok(opening.every(animation => animation.cancelCount === 1));
    assert.equal(harness.fakeWindow.count('resize'), 0);
    assert.equal(harness.fakeDocument.count('visibilitychange'), 0);
    assert.equal(harness.preference.count('change'), 0);
    assert.equal(harness.motion.animating.value, false);
    const created = harness.fixture.animations.length;
    harness.open.value = false;
    harness.fakeWindow.dispatch('resize');
    harness.fakeDocument.dispatch('visibilitychange');
    harness.preference.dispatch('change');
    await flush();
    assert.equal(harness.fixture.animations.length, created);
});

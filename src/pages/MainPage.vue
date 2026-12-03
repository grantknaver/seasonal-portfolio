<script setup lang="ts">
import { ref, watch, nextTick, onBeforeUnmount, computed, onMounted, onUnmounted } from 'vue';
import { useMainStore } from '../stores/main';
import { type Topic } from '../shared/types/topic';
import { v4 as uuidv4 } from 'uuid';
import { storeToRefs } from 'pinia';
import { TopicName } from '../shared/constants/topicName';
import SimonMenu from '../components/SimonMenu.vue';
import { ViewType } from '../shared/constants/viewType';
import { useViewport } from '../shared/utils/viewWidth';
import {
  mdiInformationOutline,
  mdiEmailBox,
  mdiMagnify,
  mdiViewGalleryOutline,
} from '@quasar/extras/mdi-v7';
import { CacheEntry } from 'src/shared/constants/cacheEntry';
import { useCacheStore } from 'src/stores/component-cache';
import { scrollToElement } from 'src/shared/utils/scrollToElement';
import { CacheBinding } from 'src/shared/constants/cacheBinding';
import ClarityBackground from 'src/components/ClarityBackground.vue';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import ScrollCue from '../components/ScrollCue.vue';
import LoomIntro from '../components/LoomIntro.vue';
import ClosingSection from '../components/ClosingSection.vue';
import SymptomsSection from '../components/SymptomsSection.vue';
import CommonQuestions from '../components/CommonQuestions.vue';
import { INTRO_LOOM_URL } from '../shared/constants/loom';
import { openTeardownBooking } from 'src/shared/constants/booking';
import { CLIENT_RESULTS } from 'src/shared/constants/clientResults';
import { SAMPLE_SNAPSHOT_URL } from 'src/shared/constants/sampleSnapshot';

gsap.registerPlugin(ScrollTrigger);
/* No auto-refresh on window 'load'. On a cold (uncached) visit 'load' fires
   while the hero is still animating, and a refresh reverts + rebuilds the
   hero's pin-spacer mid-tween — that's the first-visit-only stutter. We
   refresh ourselves once the hero has finished instead (see onMounted). */
ScrollTrigger.config({
  ignoreMobileResize: true,
  autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize',
});

/* Flip to true to log the exact timeline position of every dropped frame. */
const DEBUG_JANK = false;
if (DEBUG_JANK) {
  gsap.ticker.lagSmoothing(0);
  const t0 = performance.now();
  const at = () => `${((performance.now() - t0) / 1000).toFixed(2)}s`;
  (window as Window & { __jankAt?: () => string }).__jankAt = at;
  /* Anything that blocks the main thread for 50ms+ — this is what stutters an animation. */
  try {
    new PerformanceObserver((list) => {
      list
        .getEntries()
        .forEach((e) => console.warn(`[longtask] ${e.duration.toFixed(0)}ms @ ${at()}`));
    }).observe({ type: 'longtask', buffered: true });
  } catch {
    /* unsupported */
  }
  window.addEventListener('load', () => console.warn(`[page] load event @ ${at()}`));
}

/* ---------- Trust intro choreography (desktop) ----------
   Tune these four numbers to retime the whole pinned entrance. */
const VIEWPORT_DROP = 40; // px the framed viewport rests below its final position
const NAV_AT = 0.85; // when the menu buttons start popping in
const COPY_AT = 1.2; // when the first line of copy starts
const COPY_STAGGER = 0.2; // gap between each line, top to bottom
const INTRO_START = 'top 75%'; // trust intro starts when the section is a quarter of the way into view
const INTRO_SPEED = 1.25; // trust intro playback speed while the section rises
const INTRO_CATCH_UP = 2.6; // ...and if the pin engages before it's finished
const PIN_HOLD = 0.6; // opening hold of the trust pin, in timeline units (~300px of scroll)

const mainStore = useMainStore();
const cacheStore = useCacheStore();

const mobileTopics: Topic[] = [
  {
    id: uuidv4(),
    name: TopicName.Lens,
    icon: mdiMagnify,
    label: TopicName.Lens,
    cachedName: CacheEntry.PackageSection,
  },
  {
    id: uuidv4(),
    name: TopicName.Examples,
    icon: mdiViewGalleryOutline,
    label: TopicName.Examples,
    cachedName: CacheEntry.ExamplesSection,
  },
  {
    id: uuidv4(),
    name: TopicName.About,
    icon: mdiInformationOutline,
    label: TopicName.About,
    cachedName: CacheEntry.AboutSection,
  },
  {
    id: uuidv4(),
    name: TopicName.Contact,
    icon: mdiEmailBox,
    label: TopicName.Contact,
    cachedName: CacheEntry.ContactSection,
  },
];

const expandedPanel = ref<TopicName | null>();
const { activeTopic } = storeToRefs(mainStore);
const showFooter = ref<boolean>(false);
const io = ref<IntersectionObserver | null>(null);
const { lgBreakpoint, width } = useViewport();
const isResponsive = computed(() => width.value < lgBreakpoint);
const isMobileView = computed(() => width.value < 600);
const isTabletView = computed(() => width.value >= 600 && width.value < lgBreakpoint);

/* ---------- Refs ---------- */

const claritySectionRef = ref<HTMLElement | null>(null);
const homeContainerRef = ref<HTMLElement | null>(null);
const trustSectionRef = ref<HTMLElement | null>(null);
const trustViewportRef = ref<HTMLElement | null>(null);
const trustNavRef = ref<HTMLElement | null>(null);
const railRef = ref<HTMLElement | null>(null);
/* The rail lines up with the left edge of the glkFreelance logo. */
const railLeft = ref<string | undefined>(undefined);
const measureRail = () => {
  const logo = [...document.querySelectorAll<HTMLElement>('.logo-text')].find(
    (el) => el.getBoundingClientRect().width > 0,
  );
  railLeft.value = logo ? `${Math.round(logo.getBoundingClientRect().left)}px` : undefined;
};
const trustGlowRef = ref<HTMLElement | null>(null);
const trustImageA = ref<HTMLElement | null>(null);
const trustImageB = ref<HTMLElement | null>(null);
const trustCopyA = ref<HTMLElement | null>(null);
const trustCopyB = ref<HTMLElement | null>(null);
const clarityCueRef = ref<HTMLElement | null>(null);
/* The intro Loom shows once its link is set; until then only in dev, so the live site never shows an empty video. */
const showLoomIntro = !!INTRO_LOOM_URL || import.meta.env.DEV;
/* Tells the background artwork the hero copy is in. A plain DOM event, not reactive state:
   flipping a prop mid-animation re-renders the ~1000-line SVG and drops frames. */
const signalHeroCopyIn = () => {
  (window as Window & { __heroCopyIn?: boolean }).__heroCopyIn = true;
  window.dispatchEvent(new Event('hero:copy-in'));
};
const trustCueRef = ref<HTMLElement | null>(null);
/* Proof under "It's established.": the client-reported trust result. */
const trustProof = CLIENT_RESULTS.find((r) => r.label === 'Trust') ?? CLIENT_RESULTS[0]!;
const trustProofWhy = trustProof.text.split(' after ')[1]?.replace(/\.$/, '') ?? '';
/* ---------- The breath ----------
   First message ("people hesitate"): breath held. The photo sits a touch close and still.
   Second message ("trust is established"): the photo eases back and starts to breathe, drifting
   in and out, with the window light brightening on each out-breath. */
const PHOTO_HELD = 1.06; // photo scale on the first message
const BOX_HELD = 1.035; // photo box scale on the first message: a held breath, chest full
const trustCloudRef = ref<HTMLElement | null>(null);
/* Holds the photo box: carries the held / exhale scale, so the breath scale on the box inside
   (and its intro rise) never fight it. */
const trustBoxRef = ref<HTMLElement | null>(null);
const trustLightRef = ref<HTMLElement | null>(null);
let breathTl: gsap.core.Timeline | null = null;
let breathCalm = false;
let breathOnScreen = false;
let breathIo: IntersectionObserver | null = null;

const trustPhotos = () =>
  [trustImageA.value, trustImageB.value]
    .map((w) => w?.querySelector<HTMLImageElement>('img'))
    .filter((el): el is HTMLImageElement => !!el);

/* Breathe only once calm, and only while the section is on screen. Holding the breath settles
   the photo and the light back to rest. */
const updateBreath = () => {
  if (!breathTl) return;
  if (breathCalm && breathOnScreen) {
    breathTl.play();
    return;
  }
  breathTl.pause();
  if (trustViewportRef.value) {
    gsap.to(trustViewportRef.value, { scale: 1, duration: 1.2, ease: 'sine.out' });
  }
  if (trustCloudRef.value) {
    gsap.to(trustCloudRef.value, { opacity: 0, duration: 0.8, ease: 'sine.out' });
  }
  if (trustLightRef.value) {
    gsap.to(trustLightRef.value, { opacity: 0.2, duration: 1.2, ease: 'sine.out' });
  }
};

const setBreathCalm = (calm: boolean) => {
  if (calm === breathCalm) return;
  breathCalm = calm;
  /* Marks which message is showing, so only the visible one's link can be clicked. */
  trustSectionRef.value?.classList.toggle('is-established', calm);
  if (calm && breathTl) breathTl.restart(true).pause(); // start a fresh breath, from the top
  updateBreath();
};
/* Phones and tablets: switch the photo between the two messages as they scroll past. Second
   message: the photo changes, the box exhales and the breathing starts. */
const showTrustSecond = (second: boolean) => {
  const first = !second;
  const fade = { duration: 0.9, ease: 'power1.inOut', overwrite: 'auto' as const };
  const on = (el: HTMLElement | null, visible: boolean) => {
    if (el) gsap.to(el, { ...fade, opacity: visible ? 1 : 0 });
  };
  on(trustImageA.value, first);
  on(trustImageB.value, !first);
  gsap.to(trustPhotos(), {
    scale: first ? PHOTO_HELD : 1,
    duration: 1.8,
    ease: 'sine.inOut',
    overwrite: 'auto',
  });
  if (trustBoxRef.value) {
    gsap.to(trustBoxRef.value, {
      scale: first ? BOX_HELD : 1,
      duration: 1.8,
      ease: 'sine.inOut',
      overwrite: 'auto',
    });
  }
  setBreathCalm(!first);
};

/* ---------- Lifecycle-scoped GSAP state ---------- */

let heroCtx: gsap.Context | null = null;
let sceneCtx: gsap.Context | null = null;
let disposed = false;
let verified = false;

/* Resolves when the hero entrance is finished (or skipped). */
let markHeroDone: () => void = () => {};
const heroDone = new Promise<void>((r) => (markHeroDone = r));

const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const activeEntry = computed(() => {
  if (!activeTopic.value) return null;
  return CacheBinding[activeTopic.value];
});

const activeComponent = computed(() => {
  const entry = activeEntry.value;
  if (!entry) return null;
  if (!cacheStore.catalog[entry]) cacheStore.CACHE_COMPONENT(entry);
  return cacheStore.catalog[entry];
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      showFooter.value = entry.isIntersecting;
    });
  },
  { threshold: 0.1 },
);

/* ---------- Readiness helpers ---------- */

const twoFrames = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );

const withTimeout = (p: Promise<unknown>, ms: number) =>
  Promise.race([p, new Promise<void>((r) => setTimeout(r, ms))]);

/** Decode every <img> under `root` so decode never lands mid-tween. */
const decodeImagesIn = async (root: ParentNode | null) => {
  if (!root) return;
  const imgs = Array.from(root.querySelectorAll<HTMLImageElement>('img'));
  await Promise.all(
    imgs.map((img) =>
      typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve(),
    ),
  );
};

/** Decode a CSS background-image (mobile hero uses monitor.avif as a background). */
const decodeBackgroundOf = async (el: HTMLElement | null) => {
  if (!el) return;
  const raw = getComputedStyle(el).backgroundImage;
  const match = /url\(["']?(.*?)["']?\)/.exec(raw);
  if (!match?.[1]) return;
  const img = new Image();
  img.src = match[1];
  try {
    await img.decode();
  } catch {
    /* noop */
  }
};

/**
 * Gate the entrance on: fonts settled, hero background decoded, two clean frames.
 * Hard-capped so a stalled font request can never leave the hero hidden.
 */
const heroReady = async () => {
  const bg = document.querySelector<HTMLElement>('.clarity-background');
  await withTimeout(
    Promise.all([
      document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
      decodeBackgroundOf(bg),
    ]),
    1500,
  );
  await twoFrames();
};

/* ---------- Debug: report the timeline position of dropped frames ---------- */

const watchJank = (tl: gsap.core.Timeline, label: string) => {
  if (!DEBUG_JANK) return;
  let last = performance.now();
  const tick = () => {
    const now = performance.now();
    const dt = now - last;
    last = now;
    if (dt > 24) console.warn(`[${label}] jank ${dt.toFixed(0)}ms @ tl ${tl.time().toFixed(2)}s`);
    if (tl.isActive()) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

/* ---------- Misc ---------- */

const applyHomeScale = () => {
  const el = homeContainerRef.value;
  if (!el) return;
  gsap.killTweensOf(el);
  gsap.set(el, { clearProps: 'transform' });
};

const handleResize = () => {
  requestAnimationFrame(applyHomeScale);
  measureRail();
};

const verifyOnce = () => {
  if (verified || disposed) return;
  verified = true;
  const run = () => {
    void mainStore.VERIFY_IS_HUMAN();
  };
  if ('requestIdleCallback' in window) {
    (
      window as Window & { requestIdleCallback: (cb: () => void, o?: object) => number }
    ).requestIdleCallback(run, { timeout: 2000 });
  } else {
    setTimeout(run, 0);
  }
};

/* ---------- Hero entrance ---------- */

const heroTargets = () => {
  const el = claritySectionRef.value;
  if (!el) return null;

  const heroCopyEl = el.querySelector<HTMLElement>('.hero-copy');
  const kickerEl = el.querySelector<HTMLElement>('.kicker');
  const simonEl = el.querySelector<HTMLElement>('.simon');
  const headlineEl = el.querySelector<HTMLElement>('.headline');
  const subheadlineEl = el.querySelector<HTMLElement>('.subheadline');
  const ctaEls = Array.from(el.querySelectorAll<HTMLElement>('.cta'));
  const proofEls = Array.from(el.querySelectorAll<HTMLElement>('.proof-card, .proofs-caption'));

  const els = [kickerEl, simonEl, headlineEl, subheadlineEl, ...ctaEls, ...proofEls].filter(
    (x): x is HTMLElement => !!x,
  );

  if (!els.length) return null;
  return { heroCopyEl, kickerEl, simonEl, headlineEl, subheadlineEl, ctaEls, proofEls, els };
};

const release = () => claritySectionRef.value?.removeAttribute('data-hero');

/* Desktop: no scrolling until the hero card and the four menu tiles have settled, so the rest
   of the page can't slide into view mid-entrance. Always released: by the timeline, when the
   hero is done, or by a timeout as a last resort. */
let scrollLocked = false;
let scrollLockTimer = 0;
const lockScroll = () => {
  if (scrollLocked) return;
  scrollLocked = true;
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
  scrollLockTimer = window.setTimeout(() => unlockScroll(), 5000);
};
const unlockScroll = () => {
  if (!scrollLocked) return;
  scrollLocked = false;
  window.clearTimeout(scrollLockTimer);
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
};

const buildHero = (mode: ViewType, animate = true) => {
  const t = heroTargets();
  if (!t) {
    release();
    markHeroDone();
    return;
  }

  const { heroCopyEl, kickerEl, simonEl, headlineEl, subheadlineEl, ctaEls, proofEls } = t;
  /* Desktop: the caption is revealed by the first scroll (see buildScene), not on load. */
  const els = mode === ViewType.Desktop ? t.els.filter((e) => !proofEls.includes(e)) : t.els;

  heroCtx?.revert();
  heroCtx = gsap.context(() => {
    /* Resize / breakpoint swap: no replay, just a clean visible layout. */
    if (!animate || prefersReducedMotion) {
      signalHeroCopyIn();
      gsap.set(els, { clearProps: 'all' });
      if (heroCopyEl) gsap.set(heroCopyEl, { clearProps: 'all' });
      release();
      verifyOnce();
      markHeroDone();
      return;
    }

    /* Promote once, up front — not element-by-element as each tween starts. */
    gsap.set(els, { willChange: 'transform, opacity', force3D: true });

    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        /* Dropping the layers forces a re-paint (the 32ms hitch on the last frame).
           Do it once the browser is idle instead of on the final frame. */
        const cleanup = () => {
          gsap.set(els, { willChange: 'auto' });
          if (heroCopyEl) gsap.set(heroCopyEl, { willChange: 'auto', clearProps: 'transform' });
        };
        if ('requestIdleCallback' in window) {
          (
            window as Window & { requestIdleCallback: (cb: () => void, o?: object) => number }
          ).requestIdleCallback(cleanup, { timeout: 1500 });
        } else {
          setTimeout(cleanup, 500);
        }
        verifyOnce();
        markHeroDone();
      },
    });

    /* Phones and tablets: a plain fade, no slide. Sliding made the copy look like it came in
       from outside the card. */
    if (mode === ViewType.Responsive) {
      if (kickerEl) {
        tl.fromTo(
          kickerEl,
          { autoAlpha: 0 },
          { autoAlpha: 1, ease: 'power2.out', duration: 0.65, overwrite: 'auto' },
          0,
        );
      }

      if (headlineEl) {
        tl.fromTo(
          headlineEl,
          { autoAlpha: 0 },
          { autoAlpha: 1, ease: 'power2.out', duration: 1.25, overwrite: 'auto' },
          0.15,
        );
      }

      if (subheadlineEl) {
        tl.fromTo(
          subheadlineEl,
          { autoAlpha: 0 },
          { autoAlpha: 1, ease: 'power2.out', duration: 1.25 },
          '-=0.25',
        );
      }

      if (ctaEls.length) {
        tl.fromTo(
          ctaEls,
          { autoAlpha: 0 },
          { autoAlpha: 1, ease: 'power2.out', duration: 1, stagger: 0.2 },
          '-=0.7',
        );
      }

      /* Then the checklist under the card... */
      if (proofEls.length) {
        tl.fromTo(
          proofEls,
          { autoAlpha: 0 },
          { autoAlpha: 1, ease: 'power2.out', duration: 0.7, stagger: 0.15 },
          '-=0.3',
        );
      }

      /* ...and only once all of that has settled, the section rows rise in from below, one by
         one, so the eye stays on the main message first. */
      const menuRows = Array.from(
        claritySectionRef.value?.querySelectorAll<HTMLElement>('.q-list > .q-item') ?? [],
      );
      if (menuRows.length) {
        tl.fromTo(
          menuRows,
          { autoAlpha: 0, y: 36 },
          { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.6, stagger: 0.12 },
          '+=0.15',
        );
      }
      tl.call(signalHeroCopyIn);
      if (clarityCueRef.value) {
        tl.fromTo(clarityCueRef.value, { opacity: 0 }, { opacity: 1, duration: 0.6 }, '>');
      }
    }

    if (mode === ViewType.Desktop) {
      const simonWidth = simonEl?.offsetWidth ?? 250;
      const columnGap = 32; // 2rem from .simon-copy
      const shift = (simonWidth + columnGap) / 2;

      if (heroCopyEl) {
        tl.fromTo(
          heroCopyEl,
          { x: -shift, scale: 1.2 },
          { x: 0, scale: 1, duration: 2.2, ease: 'power2.inOut', force3D: true },
          0,
        );
        /* Fade the card in rather than popping it on frame one. */
        tl.fromTo(heroCopyEl, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power1.out' }, 0);
      }

      if (kickerEl) {
        tl.fromTo(
          kickerEl,
          { y: 35, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, ease: 'power2.out', duration: 0.6, overwrite: 'auto' },
          0,
        );
      }

      if (headlineEl) {
        tl.fromTo(
          headlineEl,
          { y: 75, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, ease: 'power2.out', duration: 0.9, overwrite: 'auto' },
          0.25,
        );
      }

      if (subheadlineEl) {
        tl.fromTo(
          subheadlineEl,
          { autoAlpha: 0 },
          { autoAlpha: 1, ease: 'power2.out', duration: 0.9 },
          0.55,
        );
      }

      if (ctaEls.length) {
        tl.fromTo(
          ctaEls,
          { autoAlpha: 0, x: 35 },
          { autoAlpha: 1, x: 0, ease: 'power2.out', duration: 0.8, stagger: 0.25 },
          0.85,
        );
      }

      /* Sequence: card copy → menu tiles → background → scroll cue.
         The caption and the background's cards follow on the first scroll. */
      if (simonEl) {
        tl.fromTo(simonEl, { autoAlpha: 0, x: -32 }, { autoAlpha: 1, x: 0, duration: 0.9 }, 1.6);
      }

      /* After the card has finished settling (its move/scale ends at 2.2s). */
      tl.call(signalHeroCopyIn, undefined, 2.2);
      /* Card settled (2.2s) and the menu tiles in (1.6s + 0.9s): scrolling can start. */
      tl.call(unlockScroll, undefined, 2.5);

      if (clarityCueRef.value) {
        tl.fromTo(clarityCueRef.value, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 2.9);
      }
    }

    release(); // ← curtain up, frame zero is already written
    if (DEBUG_JANK)
      console.warn(
        `[hero] start @ ${(window as Window & { __jankAt?: () => string }).__jankAt?.()}`,
      );
    tl.play();
    watchJank(tl, 'hero');
  }, claritySectionRef.value ?? undefined);
};

/* ---------- Scroll scenes (pins + trust section) ---------- */

const buildScene = () => {
  sceneCtx?.revert();
  sceneCtx = gsap.context(() => {
    if (!isResponsive.value) {
      if (claritySectionRef.value) {
        ScrollTrigger.create({
          trigger: claritySectionRef.value,
          start: 'top top',
          end: '+=1800',
          pin: true,
          pinSpacing: true,
        });
      }

      /* First thing the scroll reveals; the background cards follow (ClarityBackground). */
      const caption = claritySectionRef.value?.querySelector<HTMLElement>('.proofs-caption');
      if (caption) {
        gsap.fromTo(
          caption,
          { autoAlpha: 0, y: 12 },
          {
            autoAlpha: 1,
            y: 0,
            ease: 'none',
            scrollTrigger: { start: 0, end: 260, scrub: 0.6 },
          },
        );
      }

      if (clarityCueRef.value) {
        gsap.to(clarityCueRef.value, {
          opacity: 0,
          ease: 'none',
          scrollTrigger: { start: 0, end: 3000, scrub: true },
        });
      }

      /* Side rail: once the hero has handed off and the next section has settled into its
         pin, the menu tiles bounce in from off the left edge, top first. Scrolling back up
         sends them out the same way, bottom first. Uses the CSS translate property so it never
         fights the tiles' own hover transform. */
      const rail = railRef.value;
      const tiles = rail ? [...rail.querySelectorAll<HTMLElement>('.simon-quadrant')] : [];
      const afterHero =
        document.querySelector<HTMLElement>('.loom-intro') ?? trustSectionRef.value ?? null;
      if (rail && tiles.length && afterHero) {
        measureRail();
        const OFF = '-180px 0px';
        gsap.set(tiles, { autoAlpha: 0, translate: OFF });
        const showRail = () =>
          gsap.to(tiles, {
            autoAlpha: 1,
            translate: '0px 0px',
            duration: 0.6,
            ease: 'back.out(1.7)',
            stagger: 0.09,
            overwrite: true,
          });
        const hideRail = () =>
          gsap.to(tiles, {
            autoAlpha: 0,
            translate: OFF,
            duration: 0.45,
            ease: 'back.in(1.7)',
            stagger: { each: 0.07, from: 'end' },
            overwrite: true,
          });
        ScrollTrigger.create({
          trigger: afterHero,
          start: 'top top',
          refreshPriority: -1,
          onEnter: showRail,
          onLeaveBack: hideRail,
        });
      }
    }

    const section = trustSectionRef.value;
    const viewport = trustViewportRef.value;
    const nav = trustNavRef.value;
    const imgA = trustImageA.value;
    const imgB = trustImageB.value;
    const copyA = trustCopyA.value;
    const copyB = trustCopyB.value;
    const glow = trustGlowRef.value;
    const cue = trustCueRef.value;
    const photos = trustPhotos();

    if (!(section && imgA && imgB && copyA && copyB && glow)) return;

    /* The breath. On the first message the box is held slightly large (chest full) and still.
       When the message switches, the box exhales: it shrinks back as you scroll (see trustTl).
       After that it keeps breathing, starting with an out-breath:
         out (6s): the box settles a touch smaller, a soft cloud of light blooms out from
                   behind it and fades, and the window light brightens then settles;
         in (4s):  the box returns to rest.
       The held / exhale scale goes on the outer box (trustBox); the ongoing breath on the
       photo box inside it, so the two never fight. */
    breathCalm = false;
    breathOnScreen = false;
    section?.classList.remove('is-established');
    gsap.set(photos, { scale: PHOTO_HELD, transformOrigin: '50% 45%' });
    const box = trustBoxRef.value;
    if (box) gsap.set(box, { scale: BOX_HELD });
    const light = trustLightRef.value;
    const cloud = trustCloudRef.value;
    if (light) gsap.set(light, { opacity: 0.2 });
    if (cloud) gsap.set(cloud, { opacity: 0, scale: 0.9 });
    if (!prefersReducedMotion) {
      breathTl = gsap.timeline({ repeat: -1, paused: true });
      if (viewport) {
        breathTl
          .fromTo(viewport, { scale: 1 }, { scale: 0.985, duration: 6, ease: 'sine.inOut' }, 0)
          .fromTo(viewport, { scale: 0.985 }, { scale: 1, duration: 4, ease: 'sine.inOut' }, 6);
      }
      if (cloud) {
        breathTl
          .fromTo(
            cloud,
            { opacity: 0, scale: 0.95 },
            { opacity: 1, scale: 1.18, duration: 2.6, ease: 'sine.out' },
            0,
          )
          .to(cloud, { opacity: 0, scale: 1.34, duration: 3.4, ease: 'sine.in' }, 2.6);
      }
      if (light) {
        breathTl
          .fromTo(light, { opacity: 0.2 }, { opacity: 0.85, duration: 3, ease: 'sine.inOut' }, 0)
          .fromTo(light, { opacity: 0.85 }, { opacity: 0.2, duration: 3, ease: 'sine.inOut' }, 3);
      }
      breathIo?.disconnect();
      breathIo = new IntersectionObserver(([entry]) => {
        breathOnScreen = !!entry?.isIntersecting;
        updateBreath();
      });
      breathIo.observe(section);
    }

    gsap.set(imgB, { opacity: 0 });
    gsap.set(glow, { opacity: 0, scale: 1.18 });
    if (cue) gsap.set(cue, { opacity: 0 });

    if (isResponsive.value) {
      /* ---------- Phones and tablets: led by the scroll ----------
         The photo stays put (CSS sticky) while the two messages scroll up beneath it. When the
         second message comes into view, the photo switches and the breath is let go; scrolling
         back above it holds the breath again. */
      gsap.set(glow, { opacity: 1, scale: 1 });
      let second = false;
      const trustIo = new IntersectionObserver(
        ([entry]) => {
          if (!entry) return;
          /* In view (top above ~92% of the screen): second message. Below the screen: first.
             Scrolled past the top: stay on the second. */
          const next = entry.isIntersecting
            ? true
            : entry.boundingClientRect.top > 0
              ? false
              : second;
          if (next === second) return;
          second = next;
          showTrustSecond(second);
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      trustIo.observe(copyB);
      io.value = trustIo;
      return;
    }

    /* ---------- Desktop: pinned + scrubbed ---------- */

    /* Copy A animates line by line, top to bottom — eyebrow, headline, support.
       The container stays at opacity 1 so the scrub can still fade the group out. */
    const copyALines = Array.from(copyA.children).filter(
      (n): n is HTMLElement => n instanceof HTMLElement,
    );

    /* Menu buttons. Fall back to fading the whole nav if the inner markup
       doesn't expose individual controls — never transform .trust-nav itself,
       its CSS translateX(-50%) centring depends on staying untouched. */
    const navItems = nav
      ? Array.from(nav.querySelectorAll<HTMLElement>('.q-btn, button, a, [role="button"]'))
      : [];
    const usesNavItems = navItems.length > 0;
    const navTargets: HTMLElement[] = usesNavItems ? navItems : nav ? [nav] : [];

    gsap.set(copyA, { opacity: 1 });
    gsap.set(copyB, { opacity: 0 });

    if (copyALines.length) {
      gsap.set(copyALines, { autoAlpha: 0, y: 22, willChange: 'transform, opacity' });
    } else {
      gsap.set(copyA, { opacity: 0 });
    }

    if (viewport) {
      gsap.set(viewport, { y: VIEWPORT_DROP, willChange: 'transform', force3D: true });
    }

    if (navTargets.length) {
      gsap.set(
        navTargets,
        usesNavItems
          ? { autoAlpha: 0, y: 14, scale: 0.94, willChange: 'transform, opacity' }
          : { autoAlpha: 0 },
      );
    }

    const clearIntroHints = () => {
      if (viewport) gsap.set(viewport, { willChange: 'auto' });
      if (copyALines.length) gsap.set(copyALines, { willChange: 'auto', clearProps: 'transform' });
      if (usesNavItems) gsap.set(navItems, { willChange: 'auto', clearProps: 'transform,scale' });
    };

    /* Decode the two trust photos a screen before the pin, not at it: decoding large images
       right as the pin engages was part of the hitch on a fast scroll. */
    const preIo = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        preIo.disconnect();
        void decodeImagesIn(section);
      },
      { rootMargin: '0px 0px 100% 0px' },
    );
    preIo.observe(section);

    /* The intro plays on time (not on scroll) as the section rises into view, so it's done or
       nearly done by the time the pin engages. Scrolling is never locked. If someone arrives fast
       enough to catch the intro still running, it simply finishes quicker. */
    const introTl = gsap.timeline({
      paused: true,
      onComplete: () => {
        clearIntroHints();
      },
    });

    /* 1. The framed viewport rises into its resting position. */
    if (viewport) {
      introTl.to(viewport, { y: 0, duration: 1.15, ease: 'power3.out', force3D: true }, 0);
    }

    /* Ambience rides along with the lift. */
    introTl.fromTo(
      glow,
      { opacity: 0, scale: 1.18 },
      { opacity: 1, scale: 1, duration: 1.25, ease: 'power2.out' },
      0,
    );

    /* 2. Menu buttons pop in. */
    if (navTargets.length) {
      introTl.to(
        navTargets,
        usesNavItems
          ? { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: 'back.out(1.8)', stagger: 0.08 }
          : { autoAlpha: 1, duration: 0.6, ease: 'power2.out' },
        NAV_AT,
      );
    }

    /* 3. Copy comes in line by line, top to bottom. */
    if (copyALines.length) {
      introTl.to(
        copyALines,
        { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power2.out', stagger: COPY_STAGGER },
        COPY_AT,
      );
    } else {
      introTl.to(copyA, { opacity: 1, duration: 1, ease: 'power1.out' }, COPY_AT);
    }

    /* 4. The scroll cue, once the frame has settled. */
    const cueAt = COPY_AT + COPY_STAGGER * Math.max(copyALines.length - 1, 0) + 0.55;
    if (cue) {
      introTl.fromTo(cue, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power1.out' }, cueAt);
    }

    /* A touch quicker than before, since it now plays while the section is still moving. */
    introTl.timeScale(INTRO_SPEED);

    let introStarted = false;
    let pinned = false;
    const startIntro = () => {
      if (introStarted) return;
      introStarted = true;
      /* Decode both trust frames + settle one frame before the intro plays. */
      void decodeImagesIn(section)
        .then(twoFrames)
        .then(() => {
          if (disposed) {
            if (viewport) gsap.set(viewport, { y: 0, willChange: 'auto' });
            return;
          }
          watchJank(introTl, 'trust-desktop');
          if (pinned) introTl.timeScale(INTRO_CATCH_UP);
          introTl.play();
        });
    };

    /* Start the intro while the section is still rising into view. */
    ScrollTrigger.create({
      trigger: section,
      start: INTRO_START,
      once: true,
      refreshPriority: -2, // measured after the Loom section's pin above it
      onEnter: startIntro,
    });

    /* The pinned crossfade, built up front so it can never be skipped. It opens with a short
       hold (nothing changes) so the first state settles before anything fades. */
    const trustTl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=1500',
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.6,
        refreshPriority: -2, // measured after the Loom section's pin above it
        /* Past the switch to the second message, the breath slows; back above it, it quickens. */
        onUpdate: (self) => {
          const dur = trustTl.duration();
          if (dur) setBreathCalm(self.progress * dur > PIN_HOLD + 0.9);
        },
        onEnter: () => {
          pinned = true;
          startIntro();
          /* Arrived while the intro is still playing: let it finish quickly instead of
             holding the page. */
          if (introTl.isActive()) introTl.timeScale(INTRO_CATCH_UP);
        },
      },
    });

    const D = PIN_HOLD; // every crossfade step starts after the opening hold
    trustTl
      .to({}, { duration: D }, 0)
      .fromTo(
        section,
        { backgroundPositionY: '46%' },
        { backgroundPositionY: '56%', ease: 'none', duration: 2.4, immediateRender: false },
        D,
      );
    if (cue) {
      trustTl.fromTo(
        cue,
        { opacity: 1 },
        { opacity: 0, ease: 'none', duration: 0.4, immediateRender: false },
        D + 0.1,
      );
    }
    trustTl
      .fromTo(
        copyA,
        { opacity: 1 },
        { opacity: 0, ease: 'none', duration: 0.9, immediateRender: false },
        D + 0.2,
      )
      .fromTo(
        imgB,
        { opacity: 0 },
        { opacity: 1, ease: 'none', duration: 0.8, immediateRender: false },
        D + 0.7,
      )
      /* The exhale: the box shrinks back from held-large... */
      .fromTo(
        box,
        { scale: BOX_HELD },
        { scale: 1, ease: 'sine.inOut', duration: 1.6, immediateRender: false },
        D + 0.3,
      )
      /* ...and the photo inside eases back from slightly close. */
      .fromTo(
        photos,
        { scale: PHOTO_HELD },
        { scale: 1, ease: 'sine.inOut', duration: 1.6, immediateRender: false },
        D + 0.3,
      )
      .fromTo(
        copyB,
        { opacity: 0 },
        { opacity: 1, ease: 'none', duration: 1.1, immediateRender: false },
        D + 1.0,
      );
    trustTl.fromTo(
      glow,
      { opacity: 1, scale: 1 },
      { opacity: 0, scale: 1.25, ease: 'none', duration: 0.9, immediateRender: false },
      D + 1.5,
    );
  });
};

/* ---------- Lifecycle ---------- */

onMounted(async () => {
  const footerElement = document.getElementById('footer');
  if (footerElement) observer.observe(footerElement);
  window.addEventListener('resize', handleResize);

  /* 2. Create every pin and ScrollTrigger and measure FIRST.
        Pin-spacers reflow the hero's own container — doing this while the
        entrance was already running was the mid-timeline hitch. */
  if (!isResponsive.value && !prefersReducedMotion && window.scrollY < 40) lockScroll();
  void heroDone.then(unlockScroll);

  await nextTick();
  await twoFrames();
  if (disposed) return;

  applyHomeScale();
  buildScene();
  ScrollTrigger.refresh();

  /* 3. Only now wait for fonts + hero background, then play on clean layout. */
  await heroReady();
  if (disposed) return;

  try {
    buildHero(isResponsive.value ? ViewType.Responsive : ViewType.Desktop);
  } catch (e) {
    console.log('Main page animation error: ', e);
    heroCtx?.revert();
    const t = heroTargets();
    if (t) gsap.set(t.els, { clearProps: 'all' });
    verifyOnce();
    markHeroDone();
  }

  /* 4. One late refresh once every image/font has settled AND the hero has
        finished. Never mid-tween — on a cold load 'load' lands during the hero. */
  const pageLoaded =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise<void>((r) => window.addEventListener('load', () => r(), { once: true }));
  await Promise.all([heroDone, pageLoaded]);
  /* Desktop: the background pieces animate after the hero copy. Refreshing while they move
     is a ~50ms hitch, so wait until they've settled (capped, so it always happens). */
  if (!isResponsive.value) {
    const w = window as Window & { __heroBgDone?: boolean };
    if (!w.__heroBgDone) {
      await withTimeout(
        new Promise<void>((r) =>
          window.addEventListener('hero:bg-done', () => r(), { once: true }),
        ),
        4000,
      );
    }
  }
  if (!disposed) ScrollTrigger.refresh();
});

onBeforeUnmount(() => {
  unlockScroll();
  breathIo?.disconnect();
  breathIo = null;
  breathTl = null;
  disposed = true;
  io.value?.disconnect();
  observer.disconnect();
  window.removeEventListener('resize', handleResize);

  try {
    heroCtx?.revert();
    sceneCtx?.revert();
  } catch (e) {
    console.log('onBeforeUnmount dispose err', e);
  }

  heroCtx = null;
  sceneCtx = null;
  ScrollTrigger.getAll().forEach((st) => st.kill());
});

onUnmounted(() => {
  cacheStore.CLEAR_CACHE();
});

watch(
  isResponsive,
  async (viewNow) => {
    heroCtx?.revert();
    sceneCtx?.revert();
    io.value?.disconnect();
    io.value = null;

    await nextTick();
    await waitForLayout(homeContainerRef.value);
    if (disposed) return;

    buildScene();
    ScrollTrigger.refresh();
    buildHero(viewNow ? ViewType.Responsive : ViewType.Desktop, false);

    requestAnimationFrame(applyHomeScale);
    /* Quasar updates the header offset a beat after a breakpoint switch; re-measure then. */
    window.setTimeout(() => {
      if (!disposed) ScrollTrigger.refresh();
    }, 350);
  },
  { flush: 'post' },
);

watch(
  activeTopic,
  async (newTopic: TopicName | null) => {
    expandedPanel.value = newTopic;
    await nextTick();
  },
  { flush: 'post' },
);

const waitForLayout = async (el: HTMLElement | null, frames = 8): Promise<boolean> => {
  if (!el) return false;

  for (let i = 0; i < frames; i++) {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    if (el.offsetParent !== null && el.offsetHeight > 0 && el.offsetWidth > 0) {
      mainStore.SET_PAINTED_STATUS(true);
      return true;
    }
  }

  mainStore.SET_PAINTED_STATUS(false);
  return false;
};

/* Open a section from a link on the page. If it's already open (say, opened from the menu
   earlier), setting the same state changes nothing, so on phones and tablets scroll to it
   directly; otherwise the link looks dead. */
const openTopic = (name: TopicName) => {
  if (activeTopic.value === name && expandedPanel.value === name) {
    if (isResponsive.value) void scrollToElement(name);
    return;
  }
  mainStore.SET_ACTIVE_TOPIC(name);
  expandedPanel.value = name;
};

const toContact = () => openTopic(TopicName.Contact);

const toExamples = () => openTopic(TopicName.Examples);
</script>

<template>
  <q-page class="page-container">
    <div class="logo">
      <span class="logo-text">
        <i class="glk text-accent">glk</i><span class="freelance text-dark">Freelance</span>
      </span>
    </div>

    <section class="clarity-background" :class="{ 'is-collapsed': !!activeTopic }">
      <ClarityBackground v-if="!isResponsive" />
    </section>

    <div ref="claritySectionRef" class="clarity-section full-width q-pa-md" data-hero="priming">
      <div
        ref="homeContainerRef"
        class="home-container column justify-start q-pa-lg font-primary"
        :class="{ 'is-collapsed': !!activeTopic }"
      >
        <div class="simon-copy">
          <div class="simon"><SimonMenu /></div>

          <div class="hero-copy column justify-center q-pa-lg">
            <p class="text-caption kicker q-mt-none q-mb-sm">
              150 product reviews for technical founders
            </p>

            <h1 class="headline text-h1 q-mt-none q-mb-md">
              YOUR PRODUCT WORKS. PEOPLE JUST DON’T GET IT FAST ENOUGH.
            </h1>

            <div class="subheadline q-mt-md">
              <p class="q-ma-none">
                I find where visitors get confused, stall, or stop trusting it,
                <b class="fix-it">and fix it.</b>
              </p>
            </div>

            <div class="cta-wrap q-mt-md">
              <q-btn
                class="cta btn-primary"
                @click="openTeardownBooking()"
                color="accent"
                size="lg"
                no-caps
                unelevated
              >
                <span class="text-body-2">Book a free 20-minute call</span>
              </q-btn>
              <!-- Secondary: for people who want to see what they'd get before booking. -->
              <a
                class="cta cta--message"
                :href="SAMPLE_SNAPSHOT_URL"
                target="_blank"
                rel="noopener"
                aria-label="See a sample Decision Snapshot (PDF, made-up company)"
              >
                See a sample Snapshot &rarr;
              </a>
            </div>
          </div>
        </div>

        <p class="proofs-caption q-mb-none">
          <!-- What the free call actually gives you, right under the button that books it. -->
          <span class="gets-row">
            <b>Free, no prep.</b>
            <span>You’ll leave with one or two ideas either way.</span>
          </span>
          <button type="button" class="see-work" @click="toExamples()">See the work &rarr;</button>
        </p>
        <q-list v-if="isTabletView" class="tablet-expandable-menu full-width font-primary">
          <q-item
            v-for="topic in mobileTopics"
            :key="topic.id"
            :id="topic.name"
            class="full-width bg-transparent q-pa-none q-mb-sm"
          >
            <q-expansion-item
              group="responsive-main-menu"
              :icon="topic.icon"
              :label="topic.label"
              :model-value="expandedPanel === topic.name"
              @after-show="
                () => {
                  scrollToElement(topic.name);
                  mainStore.SET_ACTIVE_TOPIC(topic.name);
                }
              "
              @hide="
                () => {
                  if (expandedPanel === topic.name) {
                    expandedPanel = null;
                    mainStore.SET_ACTIVE_TOPIC(null);
                  }
                }
              "
              :header-class="['text-dark', 'bg-secondary']"
              class="expansion-item full-width"
              switch-toggle-side
            >
              <div v-if="expandedPanel === topic.name" class="anchor full-width">
                <div v-if="!activeEntry" class="text-white q-pa-md">
                  <p>No active Topic - Error</p>
                </div>
                <Suspense v-else>
                  <template #default>
                    <component :is="activeComponent" />
                  </template>
                  <template #fallback>
                    <q-skeleton type="rect" height="100dvh" />
                  </template>
                </Suspense>
              </div>
            </q-expansion-item>
          </q-item>
        </q-list>
      </div>
      <div ref="clarityCueRef" class="clarity-cue" :class="{ 'is-hidden': !!activeTopic }">
        <ScrollCue :has-text="false" minimal />
      </div>
      <q-list v-if="isMobileView" class="full-width font-primary">
        <q-item
          v-for="topic in mobileTopics"
          :key="topic.id"
          :id="topic.name"
          class="full-width bg-transparent q-pa-none q-mb-sm"
        >
          <q-expansion-item
            group="responsive-main-menu"
            :icon="topic.icon"
            :label="topic.label"
            :model-value="expandedPanel === topic.name"
            @after-show="
              () => {
                scrollToElement(topic.name);
                mainStore.SET_ACTIVE_TOPIC(topic.name);
              }
            "
            @hide="
              () => {
                if (expandedPanel === topic.name) {
                  expandedPanel = null;
                  mainStore.SET_ACTIVE_TOPIC(null);
                }
              }
            "
            :header-class="['text-dark', 'bg-secondary']"
            class="expansion-item full-width"
            switch-toggle-side
          >
            <div v-if="expandedPanel === topic.name" class="anchor full-width">
              <div v-if="!activeEntry" class="text-white q-pa-md">
                <p>No active Topic - Error</p>
              </div>
              <Suspense v-else>
                <template #default>
                  <component :is="activeComponent" />
                </template>
                <template #fallback>
                  <q-skeleton type="rect" height="100dvh" />
                </template>
              </Suspense>
            </div>
          </q-expansion-item>
        </q-item>
      </q-list>
    </div>
    <!-- Glue between "what I do" and "why people hesitate": the cost of friction, in my voice. -->
    <!-- Soft edge: the hero's fixed artwork dissolves into the Loom section's colour instead of
         being cut off where the section slides up over it. -->
    <div class="hero-fade" aria-hidden="true"></div>
    <LoomIntro v-if="showLoomIntro" />
    <!-- Sound familiar? The problems founders describe, in their words, with the fix for each. -->
    <SymptomsSection />
    <div class="section-transition"></div>
    <section ref="trustSectionRef" class="trust-section">
      <!-- Exhale cloud: very light glow that blooms from behind the photo on each out-breath. -->
      <div ref="trustCloudRef" class="trust-cloud" aria-hidden="true"></div>
      <div ref="trustBoxRef" class="trust-box">
        <div ref="trustViewportRef" class="trust-viewport">
          <div ref="trustImageA" class="trust-image-wrap">
            <img
              src="../assets/trust-breathing-in.avif"
              alt=""
              class="trust-image"
              decoding="async"
              fetchpriority="low"
            />
          </div>

          <div ref="trustImageB" class="trust-image-wrap trust-image-wrap--b">
            <img
              src="../assets/trust-breathing-out.avif"
              alt=""
              class="trust-image"
              decoding="async"
              fetchpriority="low"
            />
          </div>

          <!-- Window light: brightens on each out-breath. -->
          <div ref="trustLightRef" class="trust-light" aria-hidden="true"></div>
          <div ref="trustGlowRef" class="trust-glow" aria-hidden="true"></div>
          <div ref="trustCueRef" class="trust-cue">
            <ScrollCue :is-dark="false" :has-text="false" minimal />
          </div>
          <div class="trust-frame" aria-hidden="true"></div>
        </div>
      </div>
      <!-- The words sit on the page itself, beside the photo (above it on phones), in the
           site's own type. -->
      <div class="trust-text">
        <div ref="trustCopyA" class="trust-copy">
          <span class="eyebrow">Why people hesitate</span>
          <h2 class="trust-title">People hesitate when they have to guess.</h2>
          <p class="trust-support">
            Every visitor is trusting you with their time and attention. Each question your product
            leaves open spends some of it.
          </p>
          <ul class="trust-questions">
            <li>What is this?</li>
            <li>What’s it doing?</li>
            <li>What happens next?</li>
          </ul>
        </div>

        <div ref="trustCopyB" class="trust-copy">
          <span class="eyebrow">Where trust comes from</span>
          <h2 class="trust-title">
            Trust isn’t claimed.<br /><span class="trust-fill">It’s established.</span>
          </h2>
          <p class="trust-support">
            Say clearly who you are and what you do. Then show it. When what you say and what the
            product does line up, there’s nothing left to guess and nothing in the way.
          </p>
          <p class="trust-proof">
            <b>{{ trustProof.stat }}</b>
            <span>{{ trustProof.short }} after {{ trustProofWhy }}</span>
            <em>Client-reported</em>
          </p>
          <button type="button" class="trust-link" @click="openTeardownBooking()">
            See where your product makes people guess &rarr;
          </button>
        </div>
      </div>
    </section>

    <!-- The close: where to start, and the route your answer takes. -->
    <ClosingSection @message="toContact()" />

    <!-- The questions that stall people before they book. -->
    <CommonQuestions />

    <!-- Desktop: after the hero, the menu moves to a rail under the logo and stays there. -->
    <nav
      v-if="!isResponsive"
      ref="railRef"
      class="side-rail"
      :style="railLeft ? { left: railLeft } : undefined"
      aria-label="Sections"
    >
      <SimonMenu layout="column" />
    </nav>
  </q-page>
</template>

<style scoped lang="scss">
@use '../css/tokens' as tokens;

.page-container {
  position: relative;
  min-height: 100vh;
  background: color-mix(in srgb, var(--q-accent) 5%, transparent);

  @media #{tokens.$tablet-only} {
    display: flex;
    align-items: center;
    flex-direction: column;
  }
}

.logo {
  display: none;
  position: fixed;
  top: 2%;
  left: 2%;
  z-index: 2;

  @media (min-width: tokens.$breakpoint-lg) {
    display: flex !important;
    align-items: center;
  }

  .logo-text {
    @media (min-width: tokens.$breakpoint-lg) {
      padding-left: 0.5rem;
      font-size: 1.5rem;
    }
  }

  .glk {
    @media (min-width: tokens.$breakpoint-lg) {
      margin-right: 2px;
      font-weight: 700;
    }
  }

  .freelance {
    @media (min-width: tokens.$breakpoint-lg) {
      font-weight: 500;
    }
  }
}

/* ---------- Clarity ---------- */

/* Phones: center the hero in the space instead of leaving a gap below it. */
@media (max-width: 599.98px) {
  .home-container {
    justify-content: center !important;
  }
}

.clarity-cue.is-hidden {
  visibility: hidden;
}

.see-work {
  margin-left: 0.35rem;
  padding: 0;
  border: 0;
  background: none;
  color: var(--q-accent);
  font: inherit;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}

.cta--message {
  padding: 0.4rem 0;
  border: 0;
  text-decoration: none;
  background: none;
  color: var(--q-primary);
  font: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  opacity: 0.85;

  &:hover {
    opacity: 1;
    text-decoration: underline;
  }

  @media (max-width: calc(#{tokens.$breakpoint-lg} - 0.02px)) {
    text-align: center;
  }
}

.gets-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.9rem;
  align-items: baseline;
  justify-content: center;
  margin-bottom: 0.35rem;
  text-wrap: wrap;

  b {
    color: var(--q-dark);
    font-weight: 700;
  }

  span {
    white-space: nowrap;

    &::before {
      content: '✓';
      margin-right: 0.3rem;
      color: var(--q-accent);
      font-weight: 800;
    }
  }
}

.proofs-caption {
  margin-top: 1.5rem;
  color: var(--q-dark);
  font-size: clamp(0.9rem, 1vw, 1.02rem);
  font-weight: 500;
  line-height: 1.45;
  text-align: center;
  text-wrap: balance;

  i {
    color: var(--q-accent);
    font-style: normal;
    font-weight: 700;
  }
}

.clarity-background {
  position: fixed;
  inset: 0;
  justify-content: center;
  align-items: center;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  background: url('../assets/monitor.avif') center / cover no-repeat;
  animation: bg-fade 2500ms ease-out both;

  /* Phones and tablets: the site's pale blue with two soft glows, instead of the busy monitor
     photo. */
  @media (max-width: tokens.$breakpoint-lg - 0.02px) {
    background:
      radial-gradient(80% 45% at 85% 12%, rgb(91 147 255 / 0.16), transparent 70%),
      radial-gradient(70% 40% at 10% 85%, rgb(91 147 255 / 0.12), transparent 70%), #f4f7fe;
  }

  @media (min-width: tokens.$breakpoint-lg) {
    background: #f7f9fe;
    animation: bg-fade 900ms ease-out both;
  }

  &.is-collapsed {
    filter: blur(4px);
  }
}

.clarity-section {
  width: 100%;
  max-width: 600px;

  @media #{tokens.$tablet-only} {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-height: calc(100vh - 56px);
    min-height: calc(100svh - 56px);
    padding-block: 2rem;
    max-width: none;
  }

  @media (min-width: tokens.$breakpoint-lg) {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100vh;
    height: 100svh;
    max-width: none;
    background: none;
  }

  .clarity-cue {
    display: none;
    color: tokens.$text-muted;

    @media (min-width: tokens.$breakpoint-lg) {
      display: block;
      position: relative;
      z-index: 2;
    }
  }
}

.clarity-section[data-hero='priming'] {
  visibility: hidden;
}

.q-item__section--side {
  display: none !important;
}

/* Phones and tablets: the section list as clean white rows, not flat blue bars. */
@media (max-width: tokens.$breakpoint-lg - 0.02px) {
  .expansion-item :deep(.q-expansion-item__container > .q-item) {
    border: 1px solid rgb(18 96 240 / 0.14);
    border-radius: 12px;
    background: #fff !important;
    box-shadow: 0 4px 14px -8px rgb(10 30 60 / 0.18);
  }
}

/* ---------- Home Container ---------- */

.home-container {
  position: relative;
  z-index: 2;
  margin-inline: auto;
  margin-bottom: 1rem;
  padding: 1.5rem;
  min-height: calc(100vh - 56px - 3rem);
  min-height: calc(100svh - 56px - 3rem);
  background-color: var(--q-secondary);
  text-align: center;
  box-shadow: none;
  flex-wrap: nowrap;

  /* Phones: no flat blue panel; the dark card sits straight on the pale page, and the
     section list follows right after it instead of a screen further down. */
  @media (max-width: tokens.$breakpoint-sm - 0.02px) {
    min-height: 0;
    margin-bottom: 0;
    padding-block: 2.5rem 1.25rem;
    background-color: transparent;
  }

  /* Tablets: like phones, no dark panel around everything; only the hero card is dark, and the
     checklist and section rows sit on the pale page. */
  @media #{tokens.$tablet-only} {
    max-width: 640px;
    min-height: 0;
    justify-content: flex-start;
    padding: 1.5rem;
    background: transparent;
  }

  @media (min-width: tokens.$breakpoint-lg) {
    max-width: 760px;
    min-height: 0;
    margin-top: 3rem;
    margin-bottom: 0;
    padding: 2rem;
    justify-content: center;
    text-align: left;
    background-color: transparent;
    transition:
      max-width 0.5s ease,
      padding 0.5s ease,
      transform 0.5s ease;

    .hero-copy,
    h1,
    .subheadline {
      max-width: none;
      margin-inline: 0;
    }

    /* ---------- Drawer open ---------- */

    &.is-collapsed {
      max-width: max-content;
      padding: 1rem;

      /* Card matches the 250px tile grid exactly: no stray gap on the right. */
      .hero-copy {
        width: 250px;
        padding: 0.75rem !important; /* beats Quasar's q-pa-lg */
      }
      transform: translateX(calc(var(--panel-offset, 0px) / -2));

      .simon-copy {
        grid-template-columns: 1fr;
        row-gap: 1rem;

        .hero-copy {
          .kicker,
          h1,
          .subheadline {
            display: none;
          }

          .cta-wrap {
            grid-template-columns: 1fr;
            margin-top: 0;
          }

          /* The card is only 250px wide here, so the label wraps onto two lines instead of
             spilling out of the card. */
          .cta-wrap .cta {
            width: 100%;
            min-width: 0;
            white-space: normal;

            .text-body-2 {
              display: block;
              font-size: 0.82rem;
              line-height: 1.3;
              white-space: normal;
              text-wrap: balance;
            }
          }

          /* Keep the collapsed hero compact: just the menu and the booking button. */
          .cta--message {
            display: none;
          }
        }
      }

      .proofs,
      .proofs-caption {
        display: none;
      }
    }
  }

  .simon {
    display: none;

    @media (min-width: tokens.$breakpoint-lg) {
      display: flex;
      align-items: center;
      min-width: 250px;
      max-width: 250px;
    }
  }

  .simon-copy {
    display: flex;
    flex-direction: column;
    flex: 0 1 auto; /* don't stretch the card to fill the screen */
    min-height: 0;

    @media #{tokens.$tablet-only} {
      flex: 0 1 auto;
    }

    @media (min-width: tokens.$breakpoint-lg) {
      display: grid;
      grid-template-columns: auto 1fr;
      column-gap: 2rem;
      flex: 0 1 auto;
    }

    .hero-copy {
      flex: 0 1 auto;
      min-height: 0;
      max-width: 34rem;
      padding: clamp(0.85rem, 2.4vh, 1.5rem);
      background: color-mix(in srgb, tokens.$ink-soft 82%, tokens.$ivory 6%);
      box-shadow:
        0 0 64px color-mix(in srgb, var(--q-accent) 38%, transparent),
        0 28px 80px color-mix(in srgb, var(--q-accent) 38%, transparent);
      border: 1px solid var(--q-accent);
      border-radius: 1rem;

      @media #{tokens.$tablet-only} {
        flex: 0 1 auto;
        max-width: none;
        padding: 1.75rem 2rem;
      }

      @media (min-width: tokens.$breakpoint-lg) {
        flex: 0 1 auto;
        padding: 1.5rem;
      }

      .kicker {
        color: tokens.$champagne;
        text-transform: uppercase;
        margin-bottom: clamp(0.25rem, 0.9vh, 0.5rem);

        @media (min-width: tokens.$breakpoint-lg) {
          margin-bottom: 0.5rem;
        }
      }

      h1 {
        max-width: 26rem;
        margin-inline: auto;
        margin-bottom: clamp(0.5rem, 1.6vh, 1rem);
        color: tokens.$text;
        line-height: 1.16;
        letter-spacing: -0.025em;
        font-weight: 400;
        text-wrap: balance;

        @media (min-width: tokens.$breakpoint-lg) {
          margin-bottom: 1rem;
        }
      }

      /* Intentional break: the promise lands on its own line. */
      .fix-it {
        font-weight: 700;

        @media (min-width: tokens.$breakpoint-lg) {
          display: block;
        }
      }

      .subheadline {
        max-width: 100%;
        margin-top: clamp(0.5rem, 1.4vh, 1rem);
        color: var(--q-primary);
        line-height: 1.5;

        @media (min-width: tokens.$breakpoint-lg) {
          line-height: 1.35;
          margin-top: 1rem;
        }
      }

      .cta-wrap {
        display: grid;
        grid-template-columns: 1fr;
        margin-top: clamp(0.6rem, 1.6vh, 1rem);

        @media (min-width: tokens.$breakpoint-lg) {
          grid-template-columns: auto;
          justify-content: start;
          justify-items: start;
          gap: 0.35rem;
          margin-top: 1rem;

          .cta {
            white-space: nowrap;
          }
        }
      }
    }
  }

  .proofs {
    display: grid;
    grid-template-columns: 1fr;
    grid-auto-rows: 1fr;
    flex: 1 1 auto;
    min-height: 0;
    gap: clamp(0.4rem, 1.1vh, 0.75rem);
    margin-top: clamp(0.6rem, 1.8vh, 1.25rem);
    font-size: 1rem;

    @media #{tokens.$tablet-only} {
      flex: 0 1 auto;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      grid-auto-rows: auto;
      gap: 0.5rem;
      margin-top: 1.25rem;
    }

    @media (min-width: tokens.$breakpoint-lg) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      grid-auto-rows: auto;
      flex: 0 1 auto;
      gap: 0.75rem;
      margin-top: 1.5rem;
      font-size: 1rem;
    }

    .proof-card {
      display: flex;
      align-items: center;
      justify-content: center;
      /* Open layout: no box, so the main card stays the focal point. */
      padding: clamp(0.35rem, 1vh, 0.75rem) 0.5rem;
      border: 0;
      background: transparent;
      box-shadow: none;

      @media #{tokens.$tablet-only} {
        padding: 0.85rem 0.5rem;
        border-radius: 5px;
      }

      @media (min-width: tokens.$breakpoint-lg) {
        display: grid;
        justify-items: center;
        gap: 0.4rem;
        padding: 0.85rem 0.6rem 0.8rem;
        border-radius: 5px;
      }

      /* Small icon so the message lands before the words are read. */
      .proof-icon {
        color: var(--q-accent);
        font-size: 1.5rem;

        @media (max-width: calc(#{tokens.$breakpoint-lg} - 0.02px)) {
          margin-right: 0.6rem;
        }
      }

      .proof-label {
        display: block;
        text-align: center;
        color: var(--q-dark);
        line-height: 1.35;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        font-weight: 600;

        @media (max-width: calc(#{tokens.$breakpoint-lg} - 0.02px)) {
          font-size: 0.9rem;
          letter-spacing: 0.04em;
        }

        @media (min-width: tokens.$breakpoint-lg) {
          font-size: 0.74rem;
          letter-spacing: 0.04em;
          white-space: nowrap;
        }
      }
    }
  }
}

.tablet-expandable-menu {
  @media #{tokens.$tablet-only} {
    margin-top: 1rem;

    :deep(.q-item__section--side) {
      min-width: 0;
      padding-right: 0;
    }
  }
}

/* ---------- Hero → Loom soft edge ---------- */

.hero-fade {
  position: relative;
  z-index: 1;
  display: none; /* desktop only: phones have no fixed hero artwork to dissolve */
  height: 0;
  pointer-events: none;

  @media (min-width: tokens.$breakpoint-lg) {
    display: block;
  }

  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: clamp(120px, 20vh, 200px);
    background: linear-gradient(
      180deg,
      rgba(247, 249, 254, 0) 0%,
      rgba(247, 249, 254, 0.75) 55%,
      #f7f9fe 100%
    );
  }
}

/* ---------- Side rail (desktop, after the hero) ---------- */

.side-rail {
  position: fixed;
  top: 50%;
  left: 2vw;
  z-index: 6;
  transform: translateY(-50%);

  /* Hidden until the script brings the tiles in after the hero. Without this they showed for a
     frame on page load, before GSAP hid them. (GSAP's inline visibility overrides this.) */
  :deep(.simon-quadrant) {
    visibility: hidden;
  }

  /* Solid white tiles here: they sit over every section, so the frosted glass from the hero
     read as murky. Hover and the open-section state keep their own colours. */
  :deep(.simon-quadrant:not(:hover):not(.active-topic)) {
    background: #fff;
  }
}

/* ---------- Section Transition ---------- */

.section-transition {
  /* Retired: the Loom section now melds straight into the trust section (see the fades on
     .trust-section). Kept in the markup in case a divider is wanted again. */
  display: none;

  position: relative;
  z-index: 1;
  height: 28px;
  width: 100%;
  background: radial-gradient(
    120% 260% at 50% 100%,
    var(--q-accent) 0%,
    color-mix(in srgb, var(--q-dark) 88%, var(--q-accent) 12%) 38%
  );
  filter: drop-shadow(0px 3px 3px var(--q-accent));
}

/* ---------- Trust ---------- */

/* Stable viewport units, not dvh: dvh changes as a phone's address bar hides mid-scroll, which
   resized the hero and this section and shifted everything.
   On phones and tablets this is the last section (not pinned), so it fits exactly between the
   fixed header and the footer: you never land with its top hidden under the header. */
$trust-radius: clamp(1.75rem, 2.6vw, 3rem); /* soft, organic corners on the photo */

/* The photo's box. Phones and tablets: the
   top part, with the words below. Large screens: the right half, with the words on the left. */
@mixin trust-photo-box {
  position: absolute;
  top: 1.25rem;
  right: 1rem;
  bottom: auto;
  left: 1rem;
  height: 44%;

  @media #{tokens.$tablet-only} {
    top: 2.25rem;
    right: 2rem;
    left: 2rem;
  }

  @media (min-width: tokens.$breakpoint-lg) {
    top: clamp(7rem, 15vh, 10.5rem);
    right: clamp(4rem, 7vw, 9rem);
    bottom: clamp(6rem, 13vh, 9.5rem);
    left: 52%;
    height: auto;
  }
}

.trust-section {
  position: relative;
  isolation: isolate; /* so the edge fades below sit above the background, under the content */
  width: 100%;
  height: calc(100vh - 56px - 50px);
  height: calc(100svh - 56px - 50px);
  overflow: hidden;
  /* The background artwork stays, but a pale wash keeps it quiet behind the words: below the
     photo on phones, on the left half on large screens. */
  background:
    linear-gradient(
      180deg,
      rgb(242 246 254 / 0) 30%,
      rgb(242 246 254 / 0.9) 52%,
      rgb(242 246 254 / 0.96) 100%
    ),
    url('../assets/trust-section-background.avif') center 46% / cover no-repeat;

  @media (min-width: tokens.$breakpoint-lg) {
    background:
      linear-gradient(
        90deg,
        rgb(242 246 254 / 0.96) 0%,
        rgb(242 246 254 / 0.9) 42%,
        rgb(242 246 254 / 0.35) 58%,
        rgb(242 246 254 / 0) 72%
      ),
      url('../assets/trust-section-background.avif') center 46% / cover no-repeat;
  }

  @media (min-width: tokens.$breakpoint-lg) {
    height: 100vh;
    height: 100svh;
  }

  /* Soft edges: the background fades in from the Loom section's colour at the top and out to
     the closing section's colour at the bottom, so the three read as one surface. */
  &::before,
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    z-index: -1;
    pointer-events: none;
  }

  &::before {
    top: 0;
    height: 24%;
    background: linear-gradient(
      180deg,
      #eef3fd 0%,
      rgba(238, 243, 253, 0.7) 40%,
      rgba(238, 243, 253, 0) 100%
    );
  }

  &::after {
    bottom: 0;
    height: 26%;
    background: linear-gradient(
      0deg,
      #f2f6fe 0%,
      rgba(242, 246, 254, 0.75) 40%,
      rgba(242, 246, 254, 0) 100%
    );
  }

  .trust-box {
    z-index: 1;
    @include trust-photo-box;
  }

  .trust-viewport {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border: 6px solid rgb(255 255 255 / 0.92); /* a thin white edge, like a print */
    border-radius: $trust-radius;
    background-color: #e8eefb;
    /* A thin outline and a soft drop shadow, like the other cards on the site. */
    box-shadow:
      0 0 0 1px rgb(18 60 140 / 0.1),
      0 6px 18px -8px rgb(10 30 60 / 0.12),
      0 30px 64px -30px rgb(10 30 60 / 0.32);
  }

  /* Exhale cloud: a very light, soft glow just behind the photo. Mostly hidden while the photo
     sits on top; as it scales up it spills out past the edges and fades. */
  .trust-cloud {
    z-index: 0;
    opacity: 0;
    pointer-events: none;
    border-radius: $trust-radius;
    background: radial-gradient(
      ellipse at 50% 50%,
      rgb(91 147 255 / 0.55) 0%,
      rgb(110 160 255 / 0.5) 65%,
      rgb(140 180 255 / 0.4) 100%
    );
    filter: blur(40px);
    will-change: transform, opacity;
    @include trust-photo-box;
  }

  &.is-established .trust-copy .trust-link {
    pointer-events: auto;
  }

  .trust-text {
    position: absolute;
    top: calc(44% + 1.25rem);
    right: 1.5rem;
    bottom: 1.25rem;
    left: 1.5rem;
    z-index: 2;

    @media #{tokens.$tablet-only} {
      top: calc(44% + 4.5rem);
      right: 3rem;
      bottom: 2.25rem;
      left: 3rem;
    }

    @media (min-width: tokens.$breakpoint-lg) {
      /* The free space between the menu rail and the photo; the copy block is centred in it. */
      top: clamp(7rem, 15vh, 10.5rem);
      right: calc(48% + 2rem);
      bottom: clamp(6rem, 13vh, 9.5rem);
      left: clamp(10rem, 13vw, 16rem);
    }
  }
  .trust-image-wrap {
    position: absolute;
    inset: 0;
    will-change: opacity;

    &::before {
      content: '';
      position: absolute;
      inset: 0;
      z-index: 1;
      backdrop-filter: blur(7px) saturate(0.88);
      -webkit-backdrop-filter: blur(7px) saturate(0.88);
      mask-image: radial-gradient(110% 82% at 58% 48%, transparent 26%, #000 76%);
      -webkit-mask-image: radial-gradient(110% 82% at 58% 48%, transparent 26%, #000 76%);
      pointer-events: none;
    }

    /* A pale, cool wash: soft morning light rather than a dark vignette. */
    &::after {
      content: '';
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      background: linear-gradient(
        180deg,
        rgb(238 243 253 / 0.22) 0%,
        rgb(238 243 253 / 0.08) 45%,
        rgb(238 243 253 / 0.14) 100%
      );
    }
  }

  .trust-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 42% 40%;
    filter: saturate(0.82) contrast(0.9) brightness(1.12);
  }

  .trust-image-wrap--b {
    opacity: 0;
  }

  .trust-copy {
    opacity: 0;
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    text-align: left;
    color: #0b1f2e;
    font-size: clamp(1.45rem, 5.4vw, 1.8rem);
    font-weight: 600;
    line-height: 1.12;
    letter-spacing: -0.025em;
    will-change: transform, opacity;

    @media (min-width: tokens.$breakpoint-lg) {
      right: 0;
      left: 0;
      width: min(100%, 31rem);
      margin-inline: auto;
      font-size: clamp(1.9rem, 2.6vw, 2.6rem);
    }

    .trust-fill {
      color: #1260f0;
    }

    .eyebrow {
      margin-bottom: 0.9rem;
      color: #1260f0;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      line-height: 1.4;
      text-transform: uppercase;

      @media (min-width: tokens.$breakpoint-lg) {
        margin-bottom: 1.2rem;
        font-size: 0.78rem;
      }
    }

    p,
    .trust-title {
      margin: 0;
      max-width: 20ch;
      text-wrap: balance;
    }

    /* Real headings (for search engines and screen readers), styled exactly like the copy. */
    .trust-title {
      font: inherit;
      letter-spacing: inherit;
    }

    .trust-support {
      max-width: 44ch;
      margin-top: 1rem;
      color: rgb(11 31 46 / 0.68);
      font-size: 0.98rem;
      font-weight: 400;
      letter-spacing: 0;
      line-height: 1.6;
      text-wrap: pretty;

      @media (min-width: tokens.$breakpoint-lg) {
        margin-top: 1.5rem;
        font-size: clamp(1rem, 1.1vw, 1.12rem);
      }
    }

    /* The three questions people are left guessing at. */
    .trust-questions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin: 1rem 0 0;
      padding: 0;
      list-style: none;

      li {
        padding: 0.3rem 0.75rem 0.3rem 0.4rem;
        border: 1px solid rgb(18 96 240 / 0.18);
        border-radius: 999px;
        background: rgb(255 255 255 / 0.7);
        color: rgb(11 31 46 / 0.75);
        font-size: 0.84rem;
        font-weight: 500;
        letter-spacing: 0;
        line-height: 1.3;

        &::before {
          content: '?';
          display: inline-grid;
          place-items: center;
          width: 1.15rem;
          height: 1.15rem;
          margin-right: 0.4rem;
          border-radius: 50%;
          background: rgb(18 96 240 / 0.1);
          color: #1260f0;
          font-size: 0.72rem;
          font-weight: 700;
        }
      }

      @media (min-width: tokens.$breakpoint-lg) {
        margin-top: 1.4rem;
      }
    }

    /* One client-reported result, so the claim has something behind it. */
    .trust-proof {
      display: grid;
      grid-template-columns: auto 1fr;
      column-gap: 0.75rem;
      align-items: baseline;
      max-width: 44ch;
      margin-top: 1.25rem;
      padding-top: 1rem;
      border-top: 1px solid rgb(18 96 240 / 0.15);
      letter-spacing: 0;

      b {
        grid-row: span 2;
        color: #1260f0;
        font-size: 1.6rem;
        font-weight: 700;
        line-height: 1;
      }

      span {
        color: rgb(11 31 46 / 0.75);
        font-size: 0.9rem;
        font-weight: 400;
        line-height: 1.45;
      }

      em {
        color: rgb(11 31 46 / 0.5);
        font-size: 0.72rem;
        font-style: normal;
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
    }

    .trust-link {
      margin-top: 1rem;
      padding: 0;
      border: 0;
      background: none;
      color: #1260f0;
      font: inherit;
      font-size: 0.95rem;
      text-align: left;
      font-weight: 700;
      letter-spacing: 0;
      cursor: pointer;
      pointer-events: none; /* only clickable while this message shows (see .is-established) */

      &:hover,
      &:focus-visible {
        text-decoration: underline;
        text-underline-offset: 0.2em;
      }
    }

    /* Short phones: a more compact block. */
    @media (max-height: 760px) and (max-width: tokens.$breakpoint-lg) {
      font-size: clamp(1.25rem, 4.8vw, 1.5rem);

      .trust-questions li {
        font-size: 0.74rem;
      }

      .trust-proof {
        margin-top: 0.7rem;
        padding-top: 0.6rem;

        b {
          font-size: 1.25rem;
        }

        span {
          font-size: 0.8rem;
        }
      }

      .trust-link {
        margin-top: 0.6rem;
        font-size: 0.85rem;
      }

      .eyebrow {
        margin-bottom: 0.5rem;
        font-size: 0.68rem;
      }

      .trust-support {
        margin-top: 0.6rem;
        font-size: 0.86rem;
        line-height: 1.5;
      }
    }
  }

  /* Warm light from the window (upper right of the photo). Its opacity rises and falls with
     the breath once the second message shows. */
  .trust-light {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    opacity: 0.2;
    background: radial-gradient(
      48% 58% at 74% 30%,
      rgb(255 228 186 / 0.7) 0%,
      rgb(255 228 186 / 0.25) 50%,
      rgb(255 228 186 / 0) 100%
    );
    mix-blend-mode: screen;
    will-change: opacity;
  }

  .trust-glow {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    opacity: 0;
    border-radius: $trust-radius;
    will-change: opacity, transform;
    background: none;
    /* Barely there now: a soft inner edge, not a dark vignette. */
    box-shadow: inset 0 0 90px 10px rgba($dark, 0.14);
  }

  .trust-frame {
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
    border: 1px solid rgb(255 255 255 / 0.4);
    border-radius: $trust-radius;
  }

  .trust-cue {
    position: absolute;
    bottom: 16%;
    left: 50%;
    transform: translateX(-50%);
    z-index: 2;
    opacity: 0;
    color: tokens.$ivory;
    margin-top: 1rem;
  }

  /* ---------- Phones and tablets ----------
     A plain flowing section on its own pale band. The photo sticks below the header while the
     first message scrolls up under it; the script switches the photo as the second message
     arrives. The second message then sticks just below the photo, and the two hold together
     for a moment (the final, settled state) before leaving together. Large screens untouched.

     Sizes: --pt photo top, --ph photo height, --gap photo → message, --mh message height
     (fills the rest of the screen, so the photo and message can be released at the same time). */
  @media (max-width: tokens.$breakpoint-lg - 0.02px) {
    --pt: calc(56px + 0.75rem);
    --ph: 42svh;
    --gap: 1.25rem;
    --mh: calc(100svh - var(--pt) - var(--ph) - var(--gap) - 0.75rem);
    --hold: 45svh; /* how long the final state holds */

    height: auto;
    overflow: clip; /* clips like hidden, but keeps position: sticky working */
    /* Gives back the room taken by .trust-text's negative margin (see there), plus breathing
       room before the next section. */
    padding: 2rem 0 calc(var(--gap) + var(--mh) + 2.5rem);
    border-top: 1px solid rgb(18 96 240 / 0.12);
    background: #eaf1fd;

    &::before,
    &::after {
      display: none;
    }

    .trust-cloud,
    .trust-box {
      position: sticky;
      top: var(--pt);
      right: auto;
      bottom: auto;
      left: auto;
      height: var(--ph);
      margin-inline: 1.25rem;
    }

    .trust-box {
      z-index: 2;
      margin-top: calc(-1 * var(--ph)); /* sits exactly over the cloud, which sticks with it */

      /* Covers the strip between the header and the photo, so the words scrolling up under
         the photo don't peek out above it. */
      &::before {
        content: '';
        position: absolute;
        top: calc(-0.75rem - 2px);
        right: -1.25rem;
        left: -1.25rem;
        z-index: -1;
        height: calc(0.75rem + 40px);
        background: #eaf1fd;
      }
    }

    .trust-cue {
      display: none;
    }

    .trust-text {
      position: relative;
      inset: auto;
      z-index: 1;
      padding: 0 2rem;
      /* The photo is released when the section's content ends. Ending it one message-height
         early releases the photo at the same moment the second message is released, so they
         leave together and the message never slides under the photo. */
      margin-bottom: calc(-1 * (var(--gap) + var(--mh)));

      /* The hold: scroll room during which the photo and second message both stay put. */
      &::after {
        content: '';
        display: block;
        height: var(--hold);
      }
    }

    .trust-copy {
      position: relative;
      inset: auto;
      justify-content: flex-start;
      min-height: 70svh; /* time to read the first message before the photo switches */
      padding-top: 2rem;
      opacity: 1;
    }

    /* The second message: a short gap first (the photo exhales on its own), then it sticks
       just below the photo for the hold. */
    .trust-copy + .trust-copy {
      position: sticky;
      top: calc(var(--pt) + var(--ph) + var(--gap));
      height: var(--mh);
      min-height: 0;
      margin-top: 14svh;
      padding-top: 0;
    }
  }

  /* Short phones (iPhone SE): a slightly shorter photo leaves room for the message. */
  @media (max-width: tokens.$breakpoint-sm - 0.02px) and (max-height: 760px) {
    --ph: 36svh;
  }

  @media #{tokens.$tablet-only} {
    --ph: 44svh;

    .trust-cloud,
    .trust-box {
      margin-inline: 3rem;
    }

    .trust-box::before {
      right: -3rem;
      left: -3rem;
    }

    .trust-text {
      padding: 0 4rem;
    }
  }
}

.panel-skeleton {
  height: clamp(320px, 60vh, 720px);
}

/* ---------- Keyframes ---------- */

@keyframes bg-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>

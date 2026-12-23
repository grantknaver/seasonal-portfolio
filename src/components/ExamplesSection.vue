<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mdiOpenInNew, mdiPlayCircleOutline } from '@quasar/extras/mdi-v7';
import { useViewport } from '../shared/utils/viewWidth';
import { type PictureData } from '../shared/types/pictureData';

import agentgateA from 'src/assets/examples/agentgate-a.jpg?w=720;1200&format=avif;webp;jpg&as=picture';
import agentgateB from 'src/assets/examples/agentgate-b.jpg?w=720;1200&format=avif;webp;jpg&as=picture';
import parallaxReview from 'src/assets/examples/parallax-review.png?w=720;1200&format=avif;webp;jpg&as=picture';
import parallax from 'src/assets/examples/parallax.png?w=720;1200&format=avif;webp;jpg&as=picture';
import futureframeA from 'src/assets/examples/futureframe-a.jpg?w=720;1200&format=avif;webp;jpg&as=picture';
import futureframeB from 'src/assets/examples/futureframe-b.jpg?w=720;1200&format=avif;webp;jpg&as=picture';
import fizzcoA from 'src/assets/examples/fizzco-a.jpg?w=720;1200&format=avif;webp;jpg&as=picture';
import fizzcoB from 'src/assets/examples/fizzco-b.jpg?w=720;1200&format=avif;webp;jpg&as=picture';
import seasonalA from 'src/assets/examples/seasonal-a.jpg?w=720;1200&format=avif;webp;jpg&as=picture';
import seasonalB from 'src/assets/examples/seasonal-b.jpg?w=720;1200&format=avif;webp;jpg&as=picture';
import whenthenA from 'src/assets/examples/whenthen-a.jpg?w=720;1200&format=avif;webp;jpg&as=picture';
import whenthenB from 'src/assets/examples/whenthen-b.jpg?w=720;1200&format=avif;webp;jpg&as=picture';
import robotA from 'src/assets/examples/robot-a.jpg?w=720;1200&format=avif;webp;jpg&as=picture';
import { openTeardownBooking } from 'src/shared/constants/booking';

gsap.registerPlugin(ScrollTrigger);

const props = defineProps<{ preview?: boolean }>();
const emit = defineEmits<{ 'show-all': [] }>();

const { lgBreakpoint, width } = useViewport();
const isResponsive = computed(() => width.value < lgBreakpoint);

/* Works on every layout: MainPage syncs its mobile/tablet accordion to activeTopic. */

const ROBOT_URL = 'https://robot-narrator.pages.dev/';

interface ShowcaseItem {
  id: string;
  title: string;
  kind: string;
  tags: string[];
  what: string;
  why: string;
  url: string;
  /** Before / after frames. The card resolves from a to b. */
  a: PictureData;
  b?: PictureData;
  stateA: string;
  linkLabel?: string;
  badge?: string;
  stateB?: string;
  featured?: boolean;
  live?: boolean;
}

const items: ShowcaseItem[] = [
  {
    id: 'parallax',
    title: 'Parallax',
    kind: 'Demo',
    tags: ['AI orchestration', 'AI legibility'],
    what: 'Find out where you lose people. I built Parallax to give me a first draft. I bring my own analysis to that draft, set the priorities, and write the recommendations you receive.',
    why: 'Follow a prepared demo of a fictional payroll signup. Four AI agents examine the same screen independently, a fifth challenges their findings, and a sixth turns what holds up into a draft Diagnostic.',
    url: 'https://parallax.glkfreelance.com',
    a: parallax,
    b: parallaxReview,
    stateA: 'Find out where you lose people',
    stateB: 'Independent analysis, Vetting and Confirm findings',
    badge: 'Demo · Sample data',
    linkLabel: 'View demo',
    featured: true,
  },
  {
    id: 'agentgate',
    title: 'AgentGate',
    kind: 'Demo',
    tags: ['AI legibility', 'Trust'],
    what: 'Can an AI agent approve a $1,200 refund? Follow the request to see which checks give the agent permission to act.',
    why: 'The team can review the agent’s identity, its authority, and the policy behind the decision before handing it this kind of work.',
    url: 'https://agentgate-bpb.pages.dev/',
    a: agentgateA,
    b: agentgateB,
    stateA: 'Checks resolving',
    stateB: 'Authorized',
    featured: true,
  },
  {
    id: 'whenthen',
    title: 'WhenThen',
    kind: 'Demo',
    tags: ['Clarity'],
    what: 'Help readers decide whether a technical guide is worth their time. The launch page shows what the free guide covers and puts the PDF download beside that explanation.',
    why: 'The “given, when, then” sequence gives readers a way into software verification before they open the guide.',
    url: 'https://when-then.pages.dev/',
    a: whenthenA,
    b: whenthenB,
    stateA: 'The idea',
    stateB: 'The next step',
    featured: true,
  },
  {
    id: 'futureframe',
    title: 'Futureframe',
    kind: 'Demo',
    tags: ['AI legibility'],
    what: 'Explore how a face might change with age. As you move through the years, the projection shows which features change and where the estimate becomes less certain.',
    why: 'Showing the assumptions alongside the image gives users a way to judge how much weight to give an AI result.',
    url: 'https://futureframe-8ep.pages.dev/',
    a: futureframeA,
    b: futureframeB,
    stateA: 'Age 8',
    stateB: 'Age 67',
  },
  {
    id: 'robot',
    title: 'Readbot',
    kind: 'Interactive demo',
    tags: ['AI legibility'],
    what: 'Give readers a way to listen. Choose a narrator and press play to hear the story while the robot’s mouth moves with the voice.',
    why: 'Playback controls and elapsed time help listeners pause, resume, or start the reading again.',
    url: ROBOT_URL,
    a: robotA,
    stateA: 'Try it here',
    live: true,
  },
  {
    id: 'fizzco',
    title: 'Fizzco',
    kind: 'Demo',
    tags: ['Clarity'],
    what: 'See what comes in a Fizzco 12-pack as it comes together on scroll. Shoppers can recognize the Yuzu Lime flavor, pack size, and offer before choosing “Shop Now.”',
    why: 'The sequence connects the product image to the buying decision on the same page.',
    url: 'https://fizzco.pages.dev/',
    a: fizzcoA,
    b: fizzcoB,
    stateA: 'First frame',
    stateB: 'One scroll later',
  },
  {
    id: 'seasonal',
    title: 'Seasons',
    kind: 'Motion study',
    tags: ['Clarity'],
    what: 'Switch between four seasons and see the same screen respond with a different palette and weather. The change makes the selected season immediately visible.',
    why: 'The controls stay in place as the scene changes, so visitors can compare seasons without losing their bearings.',
    url: 'https://seasonal-example.pages.dev/',
    a: seasonalA,
    b: seasonalB,
    stateA: 'Fall',
    stateB: 'Winter',
  },
];

const featured = items.filter((i) => i.featured);

/* Connect common product opportunities to the corresponding demo. */
const bridge = [
  { id: 'parallax', lens: 'AI legibility', finding: 'Make multi-agent decisions easy to follow and review', build: 'Parallax' },
  { id: 'agentgate', lens: 'Trust', finding: 'Show when an AI action is authorized', build: 'AgentGate' },
  { id: 'futureframe', lens: 'AI legibility', finding: 'Help people evaluate an AI answer', build: 'Futureframe' },
  { id: 'robot', lens: 'Momentum', finding: 'Make progress visible as the system works', build: 'Readbot' },
  { id: 'whenthen', lens: 'Clarity', finding: 'Explain a technical offer in one screen', build: 'WhenThen' },
];

const jumpTo = (id: string) => {
  root.value
    ?.querySelector<HTMLElement>(`[data-card="${id}"]`)
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
const rest = items.filter((i) => !i.featured);

/* ---------- Before → after playback ---------- */

const resolved = reactive<Record<string, boolean>>({});
const timers: Record<string, number> = {};

const play = (id: string, delay = 700) => {
  window.clearTimeout(timers[id]);
  resolved[id] = false;
  timers[id] = window.setTimeout(() => (resolved[id] = true), delay);
};

const onHover = (id: string, e: PointerEvent) => {
  if (e.pointerType === 'mouse') play(id, 450);
};

/* The robot iframe only mounts when asked for, so it never loads (or breaks) unseen. */
const robotLive = ref(false);

let io: IntersectionObserver | null = null;
const root = ref<HTMLElement | null>(null);

let entranceMotion: gsap.MatchMedia | undefined;

function sequenceFeatured(container: HTMLElement) {
  entranceMotion = gsap.matchMedia();
  entranceMotion.add('(prefers-reduced-motion: no-preference)', () => {
    const targets = [...container.querySelectorAll<HTMLElement>('.ex-card--featured, .ex-more')];
    targets.forEach((element, index) => {
      gsap.from(element, {
        opacity: 0.35,
        x: element.matches('button') ? -10 : -20,
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start: 'top ' + (97 - index * 5) + '%',
          end: 'top ' + (79 - index * 5) + '%',
          scrub: true,
          refreshPriority: -1,
        },
      });
    });
  });
}

onMounted(() => {
  const cards = root.value?.querySelectorAll<HTMLElement>('[data-card]') ?? [];
  if (!('IntersectionObserver' in window)) {
    items.forEach((i) => (resolved[i.id] = true));
    return;
  }
  if (props.preview && root.value) sequenceFeatured(root.value);
  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const id = (e.target as HTMLElement).dataset.card!;
        if (e.isIntersecting && resolved[id] === undefined) play(id, 900);
      });
    },
    { threshold: 0.45 },
  );
  cards.forEach((card) => {
    if (card.querySelector('.ex-frame--b')) io!.observe(card);
  });
});

onBeforeUnmount(() => {
  entranceMotion?.revert();
  io?.disconnect();
  Object.values(timers).forEach((t) => window.clearTimeout(t));
});
</script>

<template>
  <section
    ref="root"
    class="examples-section full-width column"
    :id="preview ? 'featured-work' : undefined"
    :class="preview ? 'examples-preview' : isResponsive ? 'responsive-view q-pa-xs' : 'desktop-view q-pa-md'"
  >
    <div class="ex-sheet">
      <header class="ex-intro">
        <h2 class="q-mt-none q-mb-sm">See the product changes in action</h2>
        <p class="lead q-ma-none">
          {{ preview
            ? 'Three demos show how to make technical products easier to understand, check when AI can act, and coordinate multiple agents while keeping people in control.'
            : 'Explore demonstrations of clearer technical offers, more usable AI, and motion that guides attention.' }}
        </p>
      </header>

      <!-- Bridge: the kind of finding → the build that fixes it -->
      <div v-if="!preview" class="bridge">
        <p class="bridge__label q-ma-none">Find an example by opportunity</p>
        <button
          v-for="b in bridge"
          :key="b.id"
          type="button"
          class="bridge__row"
          @click="jumpTo(b.id)"
        >
          <span class="bridge__lens">{{ b.lens }}</span>
          <span class="bridge__finding">{{ b.finding }}</span>
          <span class="bridge__arrow" aria-hidden="true">&rarr;</span>
          <span class="bridge__build">{{ b.build }}</span>
        </button>
      </div>

      <!-- Featured -->
      <template v-for="it in featured" :key="it.id">
        <article
          class="ex-card ex-card--featured"
          :data-card="it.id"
          @pointerenter="it.b && onHover(it.id, $event)"
        >
          <a class="ex-media" :href="it.url" target="_blank" rel="noopener noreferrer" :aria-label="it.badge ? `Open ${it.title} · ${it.badge}` : `Open ${it.title} live`">
            <picture class="ex-frame">
              <source v-for="(s, k) in it.a.sources" :key="k" :srcset="s" :type="`image/${k}`" sizes="(min-width: 1440px) 900px, 95vw" />
              <img :src="it.a.img.src" :alt="`${it.title}: ${it.stateA}`" loading="lazy" decoding="async" />
            </picture>
            <picture v-if="it.b" class="ex-frame ex-frame--b" :class="{ 'is-on': resolved[it.id] }">
              <source v-for="(s, k) in it.b.sources" :key="k" :srcset="s" :type="`image/${k}`" sizes="(min-width: 1440px) 900px, 95vw" />
              <img :src="it.b.img.src" :alt="`${it.title}: ${it.stateB}`" loading="lazy" decoding="async" />
            </picture>
            <span v-if="it.badge" class="ex-state">{{ it.badge }}</span>
            <span v-else-if="it.b" class="ex-state">
              <i :class="{ 'is-on': resolved[it.id] }"></i>
              {{ resolved[it.id] ? it.stateB : it.stateA }}
            </span>
          </a>
          <div class="ex-body">
            <div class="ex-col">
              <div class="ex-meta">
                <span class="ex-kind">{{ it.kind }}</span>
                <span v-for="t in it.tags" :key="t" class="ex-tag">{{ t }}</span>
              </div>
              <h3 class="q-my-none">{{ it.title }}</h3>
              <p class="ex-what q-ma-none">{{ it.what }}</p>
              <p v-if="!preview" class="ex-why q-ma-none">{{ it.why }}</p>
              <a class="ex-link" :href="it.url" target="_blank" rel="noopener noreferrer">
                {{ it.linkLabel ?? 'Open live' }} <q-icon :name="mdiOpenInNew" size="16px" />
              </a>
            </div>
          </div>
        </article>
      </template>

      <!-- The rest -->
      <div v-if="!preview" class="ex-grid">
        <article
          v-for="it in rest"
          :key="it.id"
          class="ex-card"
          :class="{ 'ex-card--live': it.live && robotLive }"
          :data-card="it.id"
          @pointerenter="onHover(it.id, $event)"
        >
          <!-- Robot narrator: poster until asked, then the real iframe -->
          <div v-if="it.live" class="ex-media ex-media--live">
            <div v-if="robotLive" class="narrator-container">
              <iframe
                title="Robot narrator waveform visualizer"
                class="narrator"
                :src="ROBOT_URL"
              ></iframe>
            </div>
            <button v-else type="button" class="ex-play" @click="robotLive = true">
              <picture class="ex-frame">
                <source v-for="(s, k) in it.a.sources" :key="k" :srcset="s" :type="`image/${k}`" sizes="(min-width: 1440px) 450px, 95vw" />
                <img :src="it.a.img.src" :alt="it.title" loading="lazy" decoding="async" />
              </picture>
              <span class="ex-play__btn">
                <q-icon :name="mdiPlayCircleOutline" size="22px" /> {{ it.stateA }}
              </span>
            </button>
          </div>

          <a v-else class="ex-media" :href="it.url" target="_blank" rel="noopener noreferrer" :aria-label="`Open ${it.title} live`">
            <picture class="ex-frame">
              <source v-for="(s, k) in it.a.sources" :key="k" :srcset="s" :type="`image/${k}`" sizes="(min-width: 1440px) 450px, 95vw" />
              <img :src="it.a.img.src" :alt="`${it.title}: ${it.stateA}`" loading="lazy" decoding="async" />
            </picture>
            <picture v-if="it.b" class="ex-frame ex-frame--b" :class="{ 'is-on': resolved[it.id] }">
              <source v-for="(s, k) in it.b.sources" :key="k" :srcset="s" :type="`image/${k}`" sizes="(min-width: 1440px) 450px, 95vw" />
              <img :src="it.b.img.src" :alt="`${it.title}: ${it.stateB}`" loading="lazy" decoding="async" />
            </picture>
            <span v-if="it.b" class="ex-state">
              <i :class="{ 'is-on': resolved[it.id] }"></i>
              {{ resolved[it.id] ? it.stateB : it.stateA }}
            </span>
          </a>

          <div class="ex-body">
            <div class="ex-meta">
              <span class="ex-kind">{{ it.kind }}</span>
              <span v-for="t in it.tags" :key="t" class="ex-tag">{{ t }}</span>
            </div>
            <h3 class="q-my-none">{{ it.title }}</h3>
            <p class="ex-what q-ma-none">{{ it.what }}</p>
            <p class="ex-why q-ma-none">{{ it.why }}</p>
            <a class="ex-link" :href="it.url" target="_blank" rel="noopener noreferrer">
              Open live <q-icon :name="mdiOpenInNew" size="16px" />
            </a>
          </div>
        </article>
      </div>

      <button v-if="preview" type="button" class="ex-more" @click="emit('show-all')">
        Browse all demos <span aria-hidden="true">&rarr;</span>
      </button>
      <div v-else class="ex-close">
        <p class="q-ma-none"><b>Have a product change in mind?</b> Book a free 20-minute call. We’ll talk through what it could achieve and what it would take to build.</p>
        <q-btn class="ex-cta btn-primary" color="accent" size="lg" no-caps unelevated @click="openTeardownBooking()">
          <span class="text-body-2">Book a free 20-minute call</span>
        </q-btn>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../css/tokens' as tokens;
$ink: #0b1f2e;
$muted: rgba(11, 31, 46, 0.66);
$blue: #1260f0;
$navy: #0a3487;
$soft: #e5ecfd;
$line: rgba(18, 96, 240, 0.18);

.ex-sheet {
  display: grid;
  gap: 1.25rem;
  width: 100%;
  padding: clamp(1.25rem, 2.6vw, 2.5rem);
  border-radius: 1rem;
  background: #f7f9fe;
  box-shadow: 0 18px 50px rgba(6, 17, 31, 0.28);
  color: $ink;
}

.kicker {
  color: $blue;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.ex-intro {
  margin-bottom: 0.25rem;

  h2 {
    color: $ink;
    font-size: clamp(1.75rem, 2.4vw, 2.4rem);
    font-weight: 400;
    line-height: 1.12;
    letter-spacing: -0.025em;
    text-wrap: balance;
  }

  .lead {
    color: $muted;
    font-size: 1.02rem;
    font-weight: 600;
    line-height: 1.45;
  }
}

/* ---------- Cards ---------- */

.bridge {
  display: grid;
  gap: 0.4rem;
  padding: 0.9rem;
  border: 1px solid $line;
  border-radius: 0.9rem;
  background: #fff;
}

.bridge__between {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.6rem;
  align-items: baseline;
  margin-top: 0.35rem !important;
  padding-top: 0.7rem;
  border-top: 1px solid $line;
  color: rgba(11, 31, 46, 0.66);
  font-size: 0.84rem;
  line-height: 1.4;
}

.bridge__label {
  margin-bottom: 0.2rem !important;
  color: $blue;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.bridge__row {
  display: grid;
  grid-template-columns: 6.6rem minmax(0, 1fr) auto 6.2rem;
  gap: 0.6rem;
  align-items: center;
  padding: 0.5rem 0.6rem;
  border: 1px solid #e6ecf8;
  border-radius: 0.6rem;
  background: #f7f9fe;
  color: $ink;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background 0.2s ease;

  &:hover {
    border-color: $blue;
    background: #f0f5ff;
  }
}

.bridge__lens {
  justify-self: start;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: $soft;
  color: $navy;
  font-size: 0.68rem;
  font-weight: 700;
}

.bridge__finding {
  font-size: 0.86rem;
  line-height: 1.3;
}

.bridge__arrow {
  color: $blue;
}

.bridge__build {
  color: $blue;
  font-size: 0.86rem;
  font-weight: 700;
}

.ex-card {
  scroll-margin-top: 1rem;
}

.ex-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.ex-card {
  display: grid;
  align-content: start;
  overflow: hidden;
  border: 1px solid $line;
  border-radius: 0.9rem;
  background: #fff;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    border-color: rgba(18, 96, 240, 0.4);
    box-shadow: 0 10px 28px rgba(10, 52, 135, 0.1);
  }
}

.ex-card--featured {
  .ex-media {
    aspect-ratio: 2 / 1;
  }

  &[data-card='parallax'] .ex-frame img {
    object-fit: contain;
    background: #f5f3ee;
  }

  .ex-body--split {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 1.25rem;
    padding: 1.2rem 1.35rem 1.35rem;
  }

  .ex-col {
    display: grid;
    align-content: start;
    gap: 0.55rem;
  }

  h3 {
    font-size: 1.6rem;
  }
}

/* When the robot is playing, give it the full row. */
.ex-card--live {
  grid-column: 1 / -1;
}

.ex-media {
  position: relative;
  display: block;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-bottom: 1px solid $line;
  background: #eef2fb;
}

.ex-card--live .ex-media--live {
  aspect-ratio: auto;
}

.ex-frame {
  position: absolute;
  inset: 0;

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
    transition: transform 0.6s ease;
  }
}

.ex-card:hover .ex-frame img {
  transform: scale(1.02);
}

.ex-frame--b {
  opacity: 0;
  transition: opacity 0.9s ease;

  &.is-on {
    opacity: 1;
  }
}

.ex-state {
  max-width: calc(100% - 1.2rem);
  position: absolute;
  left: 0.6rem;
  bottom: 0.6rem;
  display: inline-flex;
  gap: 0.4rem;
  align-items: center;
  padding: 0.25rem 0.55rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 4px 12px rgba(6, 17, 31, 0.15);
  color: $navy;
  font-size: 0.72rem;
  font-weight: 700;

  i {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: #c9d6ef;
    transition: background 0.3s ease;

    &.is-on {
      background: #12a15a;
    }
  }
}

/* Robot poster */
.ex-play {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: #f6f5f1;
  cursor: pointer;

  .ex-frame img {
    object-fit: contain;
    object-position: center;
  }
}

.ex-play__btn {
  position: absolute;
  left: 50%;
  bottom: 0.8rem;
  translate: -50% 0;
  display: inline-flex;
  gap: 0.35rem;
  align-items: center;
  padding: 0.4rem 0.85rem;
  border-radius: 999px;
  background: $blue;
  color: #fff;
  font-size: 0.8rem;
  font-weight: 700;
  box-shadow: 0 8px 20px rgba(18, 96, 240, 0.3);
}

/* Readbot fits short viewports, so a compact frame keeps its player in view. */
.narrator-container {
  display: flex;
  justify-content: center;
  height: 600px;
  min-height: 600px;
  background: #f6f5f1;

  .narrator {
    width: 100%;
    height: 100%;
    border: 0;
    background: #fff;
  }
}

/* Body */
.ex-body {
  display: grid;
  gap: 0.5rem;
  padding: 1rem 1.1rem 1.1rem;

  h3 {
    color: $ink;
    font-size: 1.2rem;
    font-weight: 700;
    letter-spacing: -0.01em;
    line-height: 1.2;
  }
}

.ex-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.ex-kind,
.ex-tag {
  padding: 0.14rem 0.5rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 1.3;
}

.ex-kind {
  border: 1px solid rgba(11, 31, 46, 0.14);
  color: $muted;
}

.ex-tag {
  background: $soft;
  color: $navy;
}

.ex-what {
  color: $ink;
  font-size: 0.9rem;
  line-height: 1.45;
}

.ex-why {
  padding: 0.6rem 0.75rem;
  border-left: 3px solid $blue;
  border-radius: 0.4rem;
  background: #f3f7ff;
  color: $muted;
  font-size: 0.84rem;
  line-height: 1.4;

  b {
    display: block;
    margin-bottom: 0.1rem;
    color: $blue;
    font-size: 0.66rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
}

.ex-momentum {
  display: flex;
  gap: 0.35rem;
  align-items: flex-start;
  color: $muted;
  font-size: 0.82rem;
  line-height: 1.4;

  .q-icon {
    flex: none;
    margin-top: 0.05rem;
    color: $blue;
  }

  b {
    color: $ink;
    font-weight: 700;
  }
}

.ex-link {
  display: inline-flex;
  gap: 0.3rem;
  align-items: center;
  justify-self: start;
  margin-top: 0.15rem;
  color: $blue;
  font-size: 0.86rem;
  font-weight: 700;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}

/* Close */
.ex-close {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
  padding: 0.9rem 1rem;
  border: 1px solid $line;
  border-radius: 0.8rem;
  background: #fff;

  p {
    color: $muted;
    line-height: 1.4;
  }

  b {
    color: $ink;
  }
}

.ex-cta {
  flex: none;
  border-radius: 0.75rem;
  white-space: nowrap;
}

/* ---------- Layout variants ---------- */

.examples-preview {
  :focus-within.ex-card, .ex-more:focus-visible {
    opacity: 1 !important;
    transform: none !important;
  }

  position: relative;
  z-index: 1;
  padding: clamp(1.75rem, 5vh, 3.5rem) 1rem;
  scroll-margin-top: 4.5rem;
  background: #fff;
  font-family: tokens.$primary-font;

  .ex-sheet {
    max-width: 1240px;
    margin-inline: auto;
    padding: 0;
    background: transparent;
    box-shadow: none;

    /* Tablets and split-screen windows: same reading width as the other sections. */
    @media (min-width: tokens.$breakpoint-sm) and (max-width: tokens.$breakpoint-lg - 0.02px) {
      max-width: 736px; /* the hero card's width on tablets */
    }
  }

  .ex-meta {
    display: none;
  }

  @media (min-width: 760px) {
    .ex-sheet {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .ex-card--featured {
      grid-template-rows: auto 1fr;
      align-content: stretch;

      .ex-col {
        grid-template-rows: auto 1fr auto;
      }
    }

    .ex-intro,
    .ex-more {
      grid-column: 1 / -1;
    }
  }

  @media (min-width: tokens.$breakpoint-lg) {
    padding-left: calc(2vw + 14.5rem);
    padding-right: calc(2vw + 11.5rem);
  }
}

.ex-more {
  justify-self: start;
  padding: 0;
  border: 0;
  background: transparent;
  color: $navy;
  font: inherit;
  font-weight: 700;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
}

.desktop-view .ex-sheet {
  max-width: 960px;
  margin-inline: auto;
}

.responsive-view {
  .ex-grid,
  .ex-card--featured {
    grid-template-columns: 1fr;
  }

  .ex-card--featured .ex-body--split {
    grid-template-columns: 1fr;
  }

  .narrator-container {
    height: 600px;
    min-height: 600px;
  }

  .ex-close {
    flex-direction: column;
    align-items: stretch;
  }

  .bridge__row {
    grid-template-columns: minmax(0, 1fr) auto;

    .bridge__lens {
      grid-column: 1 / -1;
    }

    .bridge__arrow {
      display: none;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .ex-frame--b,
  .ex-frame img {
    transition: none;
  }
}
</style>

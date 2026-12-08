<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { CLIENT_RESULTS, CLIENT_RESULTS_NOTE } from '../shared/constants/clientResults';

/* A compact row of client-reported results.
   The band sits on the homepage and the compact variant sits by the booking button.
   With animate, the row plays once it's on screen: each result slides in from the right, one
   after another, then the disclaimer. Without it (Contact), everything is simply visible. */
withDefaults(
  defineProps<{ variant?: 'band' | 'compact'; title?: string; animate?: boolean }>(),
  { variant: 'band', title: 'What clients reported', animate: false },
);
const emit = defineEmits<{ shown: [] }>();

const rootRef = ref<HTMLElement | null>(null);
const playing = ref(false);
let io: IntersectionObserver | null = null;
let raf = 0;

/* Each stat split into sign, number and suffix ("−16%" → "−", 16, "%"), so it can count up. */
const parts = CLIENT_RESULTS.map((r) => {
  const m = /^([+−-]?)(\d+(?:\.\d+)?)(.*)$/.exec(r.stat);
  return { sign: m?.[1] ?? '', value: Number(m?.[2] ?? 0), suffix: m?.[3] ?? '', down: /^[−-]/.test(r.stat) };
});
/* Shown values start final, so without JavaScript (or with reduced motion) the real numbers show. */
const shown = ref(CLIENT_RESULTS.map((r) => r.stat));

/* Count each figure up from zero, one after another. */
const countUp = () => {
  const start = performance.now();
  const dur = 900;
  const step = (now: number) => {
    let done = true;
    shown.value = parts.map((p, i) => {
      const t = Math.min(1, Math.max(0, (now - start - i * 140) / dur));
      if (t < 1) done = false;
      const eased = 1 - Math.pow(1 - t, 3);
      return `${p.sign}${Math.round(p.value * eased)}${p.suffix}`;
    });
    if (!done) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
};

const show = () => {
  playing.value = true;
  emit('shown');
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) countUp();
};

onMounted(() => {
  if (!rootRef.value || !('IntersectionObserver' in window)) return show();
  io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io?.disconnect();
        show();
      }
    },
    { threshold: 0.4 },
  );
  io.observe(rootRef.value);
});

onBeforeUnmount(() => {
  io?.disconnect();
  cancelAnimationFrame(raf);
});
</script>

<template>
  <section
    ref="rootRef"
    class="results"
    :class="[`results--${variant}`, { 'results--animate': animate, 'is-playing': playing }]"
    :aria-label="title"
  >
    <p class="results__title q-ma-none">{{ title }}</p>
    <ul class="results__list q-ma-none">
      <li v-for="(r, i) in CLIENT_RESULTS" :key="r.label" class="results__card" :style="{ '--i': i }">
        <span class="results__tag">{{ r.label }}</span>
        <b class="results__stat" :aria-label="r.stat">
          <span class="results__arrow" :class="{ 'is-down': parts[i]?.down }" aria-hidden="true">
            <svg viewBox="0 0 16 16"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>
          </span>
          <span aria-hidden="true">{{ shown[i] }}</span>
        </b>
        <span class="results__what">{{ r.short }}</span>
        <span v-if="variant === 'band'" class="results__context">{{ r.context }}</span>
      </li>
    </ul>
    <p class="results__note q-ma-none">{{ CLIENT_RESULTS_NOTE }}</p>
  </section>
</template>

<style scoped lang="scss">
@use '../css/tokens' as tokens;

$ink: #0b1f2e;
$muted: rgba(11, 31, 46, 0.62);
$blue: #1260f0;
$line: rgba(18, 96, 240, 0.16);

.results {
  display: grid;
  gap: 0.6rem;
  font-family: tokens.$primary-font;
  color: $ink;
}

.results__title {
  color: $blue;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.results__list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.6rem;
  padding: 0;
  list-style: none;

  li {
    display: grid;
    gap: 0.15rem;
    align-content: start;
    min-width: 0;
  }
}

.results__stat {
  font-size: clamp(1.4rem, 1.9vw, 1.75rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.results__what {
  font-size: 0.9rem;
  font-weight: 600;
  color: $ink;
  line-height: 1.3;
}

.results__context {
  color: $muted;
  font-size: 0.78rem;
  line-height: 1.4;
}

.results__note {
  max-width: 62rem;
  color: $muted;
  font-size: 0.74rem;
  line-height: 1.45;
}

/* Band: a quiet row with hairline dividers between results. */
.results--band {
  padding-top: clamp(1rem, 2.5vh, 1.5rem);
  border-top: 1px solid $line;

  .results__list li + li {
    padding-left: 0.9rem;
    border-left: 1px solid $line;
  }
}

/* Compact: smaller figures, framed, for the booking area. */
.results--compact {
  gap: 0.6rem;
  padding: 0.85rem 0.95rem;
  border: 1px solid $line;
  border-radius: 0.7rem;
  background: #fff;

  .results__stat {
    font-size: 1.3rem;
  }

  .results__what {
    font-size: 0.78rem;
  }
}

/* Sequenced reveal: title, then each result from the right, then the disclaimer. */
$ease: cubic-bezier(0.22, 1, 0.36, 1);

.results--animate {
  .results__title,
  .results__list li,
  .results__note {
    opacity: 0;
    transition:
      opacity 0.7s $ease,
      transform 0.7s $ease;
  }

  .results__title {
    transform: translateY(8px);
    transition-delay: 0.05s;
  }

  .results__list li {
    transform: translateX(28px);
    transition-delay: calc(0.2s + var(--i) * 0.16s);
  }

  .results__note {
    transform: translateY(6px);
    transition-delay: 0.95s;
  }

  &.is-playing {
    .results__title,
    .results__list li,
    .results__note {
      opacity: 1;
      transform: none;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .results--animate {
    .results__title,
    .results__list li,
    .results__note {
      opacity: 1;
      transform: none;
      transition: none;
    }
  }
}

@media (max-width: 760px) {
  .results__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 0.9rem;
  }

  .results--band .results__list li + li {
    padding-left: 0;
    border-left: 0;
  }
}

/* Result cards: each figure gets its own tinted card, a big bold number, a direction arrow
   (green: every result is an improvement, including the drop in drop-off) and its outcome tag. */
.results__card {
  position: relative;
  gap: 0.35rem !important;
  padding: 0.85rem 0.9rem 0.8rem;
  border: 1px solid rgba(18, 96, 240, 0.14);
  border-radius: 12px;
  background: linear-gradient(180deg, #f5f8ff 0%, #ffffff 100%);
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #1260f0, #5b9bff);
  }
}

.results__tag {
  justify-self: start;
  color: #0a3487;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.results .results__stat {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: #1260f0;
  font-size: clamp(1.9rem, 2.6vw, 2.4rem);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1;
}

.results__arrow {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 1.35rem;
  height: 1.35rem;
  border-radius: 50%;
  background: rgba(17, 132, 91, 0.12);

  svg {
    width: 0.8rem;
    height: 0.8rem;
    fill: none;
    stroke: #11845b;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &.is-down svg {
    transform: rotate(180deg);
  }
}

.results--compact {
  padding: 1rem;
  container-type: inline-size;

  /* Two by two so each figure has room; four across only when the panel is wide. */
  .results__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
  }

  @container (min-width: 640px) {
    .results__list {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  .results__stat {
    font-size: clamp(1.6rem, 9cqi, 2.2rem);
    white-space: nowrap;
  }

  .results__what {
    font-size: 0.8rem;
    color: rgba(11, 31, 46, 0.72);
  }
}
</style>

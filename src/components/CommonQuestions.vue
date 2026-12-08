<script setup lang="ts">
import { openTeardownBooking } from 'src/shared/constants/booking';

/* The questions that stall people before they book, answered before the first call.
   Drawn from real objections on prospect calls and threads. */
const questions: { q: string; a: string }[] = [
  {
    q: 'Is the first call really free?',
    a: 'Yes. 20 minutes, no prep, nothing to send ahead.',
  },
  {
    q: 'We already have a dev team.',
    a: 'Good. I set the direction and the visuals, then build it with them or hand it over ready to ship.',
  },
  {
    q: 'We’re about to launch a new version.',
    a: 'Then now is the right time. It’s cheaper to fix the first screen before people see it than after.',
  },
  {
    q: 'How do I know it’ll be built right?',
    a: 'I build it myself, or review it with your developer after it ships.',
  },
  {
    q: 'Who should join the call?',
    a: 'Whoever decides. If a co-founder signs off, bring them; it saves a second round.',
  },
  {
    q: 'Can you improve existing AI or add a new capability?',
    a: 'Yes. I can make existing AI easier to understand and control, or evaluate and integrate a new capability where it would save time or improve the product.',
  },
];
</script>

<template>
  <section class="faq" aria-labelledby="faq-title">
    <div class="faq__inner">
      <header class="faq__head">
        <p class="faq__eyebrow q-ma-none">Common questions</p>
        <h2 id="faq-title" class="faq__title q-ma-none">Before you book.</h2>
      </header>

      <div class="faq__list">
        <details v-for="item in questions" :key="item.q" class="faq__item">
          <summary>{{ item.q }}</summary>
          <p class="q-ma-none">{{ item.a }}</p>
        </details>
      </div>

      <div class="faq__close">
        <p class="faq__close-title q-ma-none">Talk through what your product could do better.</p>
        <button type="button" class="faq__book" @click="openTeardownBooking()">
          Book a free 20-minute call <span aria-hidden="true">&rarr;</span>
        </button>
        <p class="faq__meta q-ma-none">
          Free, no prep. You’ll leave with one or two ideas either way.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../css/tokens' as tokens;

$ink: #0b1f2e;
$blue: #1260f0;
$muted: rgba(11, 31, 46, 0.66);
$line: rgba(18, 96, 240, 0.16);

.faq {
  position: relative;
  z-index: 1;
  width: 100%; /* full-width band; the content inside keeps its own width */
  padding: clamp(3.5rem, 9vh, 5.5rem) 1rem;
  border-top: 1px solid $line;
  background: #fff;
  color: $ink;
  font-family: tokens.$primary-font;

  @media (min-width: tokens.$breakpoint-lg) {
    padding-left: calc(2vw + 14.5rem);
    padding-right: calc(2vw + 11.5rem);
  }
}

.faq__inner {
  display: grid;
  gap: clamp(1.5rem, 4vh, 2.5rem);
  width: 100%;
  max-width: 1240px;
  margin-inline: auto;

  /* Tablets and split-screen windows: keep the reading width in line with the hero card. */
  @media (min-width: tokens.$breakpoint-sm) and (max-width: tokens.$breakpoint-lg - 0.02px) {
    max-width: 736px; /* the hero card's width on tablets */
  }

  @media (min-width: tokens.$breakpoint-lg) {
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    grid-template-rows: auto 1fr;
    align-items: start;
  }
}

.faq__head {
  display: grid;
  gap: 0.75rem;
}

.faq__eyebrow {
  color: $blue;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.faq__title {
  font-size: clamp(1.6rem, 2.2vw, 2.2rem);
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.1;
}

.faq__list {
  display: grid;
  border-top: 1px solid $line;

  @media (min-width: tokens.$breakpoint-lg) {
    grid-column: 2;
    grid-row: 1 / span 2;
  }
}

.faq__item {
  border-bottom: 1px solid $line;

  summary {
    position: relative;
    padding: 1rem 2rem 1rem 0;
    font-size: 1.02rem;
    font-weight: 600;
    list-style: none;
    cursor: pointer;

    &::-webkit-details-marker {
      display: none;
    }

    &::after {
      content: '+';
      position: absolute;
      top: 50%;
      right: 0.25rem;
      color: $blue;
      font-size: 1.3rem;
      font-weight: 400;
      transform: translateY(-50%);
    }
  }

  &[open] summary::after {
    content: '\2212';
  }

  p {
    padding: 0 2rem 1.1rem 0;
    color: $muted;
    font-size: 0.97rem;
    line-height: 1.5;
  }
}

.faq__close {
  display: grid;
  gap: 0.7rem;
  justify-items: start;

  @media (min-width: tokens.$breakpoint-lg) {
    grid-column: 1;
    grid-row: 2;
  }
}

.faq__close-title {
  font-size: 1.15rem;
  font-weight: 700;
}

.faq__book {
  padding: 0.85rem 1.4rem;
  border: 0;
  border-radius: 999px;
  background: $blue;
  color: #fff;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover,
  &:focus-visible {
    background: #0a3487;
  }
}

.faq__meta {
  color: rgba(11, 31, 46, 0.55);
  font-size: 0.85rem;
}
</style>

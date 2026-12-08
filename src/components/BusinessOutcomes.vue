<script setup lang="ts">
import { ref } from 'vue';
import { useReveal } from 'src/shared/composables/useReveal';

const outcomes = [
  {
    title: 'Buyers who understand the offer',
    description: 'A clear first screen and proof that lands, so more of the right people book.',
  },
  {
    title: 'Users who reach a result',
    description: 'Smoother first steps, so more signups get real value and stay.',
  },
  {
    title: 'AI people trust and use',
    description: 'AI people can follow, plus proven tools that take busywork off your team.',
  },
];

const section = ref<HTMLElement | null>(null);

/* Outcomes slide up one after another, then the testimonial card on its own. */
useReveal(section, ['.outcomes__list > li', '.review']);
</script>

<template>
  <section ref="section" id="business-outcomes" class="outcomes" aria-labelledby="outcomes-title">
    <div class="outcomes__inner">
      <h2 id="outcomes-title" class="q-ma-none">What changes when people get it</h2>
      <ul class="outcomes__list q-ma-none">
        <li v-for="outcome in outcomes" :key="outcome.title">
          <h3 class="q-ma-none">{{ outcome.title }}</h3>
          <p class="q-ma-none">{{ outcome.description }}</p>
        </li>
      </ul>
      <figure id="flow-myna-review" class="review">
        <blockquote class="q-ma-none">
          “Grant Knaver did a teardown of our Flow Myna landing page and gave us two changes we
          could make straight away…”
        </blockquote>
        <figcaption>
          <img class="review__logo" src="/logos/flowmyna.svg" alt="" width="36" height="36" />
          <span>
            Daniel Murrell · Flow Myna landing page review.
            <a href="https://www.linkedin.com/feed/update/urn:li:activity:7525556352883011585/"
               target="_blank" rel="noopener noreferrer">Read Daniel’s post on LinkedIn</a>
          </span>
        </figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../css/tokens' as tokens;

.outcomes {
  position: relative;
  z-index: 1;
  padding: clamp(1.75rem, 5vh, 3.5rem) 1rem;
  background: #f7f9fe;
  color: #0b1f2e;
  font-family: tokens.$primary-font;

  @media (min-width: tokens.$breakpoint-lg) {
    padding-left: calc(2vw + 14.5rem);
    padding-right: calc(2vw + 11.5rem);
  }
}

.outcomes__inner {
  display: grid;
  gap: 1.2rem;
  max-width: 1240px;
  margin-inline: auto;

  /* Tablets and split-screen windows: keep the reading width in line with the hero card. */
  @media (min-width: tokens.$breakpoint-sm) and (max-width: tokens.$breakpoint-lg - 0.02px) {
    max-width: 736px; /* the hero card's width on tablets */
  }
}

.results {
  display: grid;
  justify-items: center;
  gap: 0.5rem;
  padding-block: clamp(1.5rem, 4vw, 3rem);
  border-block: 1px solid rgba(18, 96, 240, 0.16);
  margin-top: clamp(0.75rem, 2vw, 1.75rem);
  text-align: center;
}

.result-title {
  font-size: clamp(1.3rem, 2vw, 2rem);
  line-height: 1.15;
  font-weight: 600;

  strong {
    display: block;
    color: #0a3487;
    font-size: clamp(3.25rem, 6vw, 5rem);
  }
}

.result-note {
  max-width: 64ch;
  color: rgba(11, 31, 46, 0.72);
  font-size: 0.8rem;
}

.review {
  position: relative;
  max-width: 44rem;
  margin: 1.25rem 0 0;
  padding: 1.6rem 1.6rem 1.4rem 1.6rem;
  border: 1px solid rgba(18, 96, 240, 0.18);
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 10px 30px -12px rgba(10, 52, 135, 0.22);
  scroll-margin-top: 5rem;

  /* A label and an oversized quote mark so the testimonial reads as one at a glance. */
  &::before {
    content: 'Client feedback';
    display: block;
    margin-bottom: 0.6rem;
    color: #1260f0;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  &::after {
    content: '\201C';
    position: absolute;
    top: 0.2rem;
    right: 1.1rem;
    color: rgba(18, 96, 240, 0.14);
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 6rem;
    line-height: 1;
    pointer-events: none;
  }

  > p {
    margin: 0 0 0.75rem;
    color: rgba(11, 31, 46, 0.62);
    font-size: 0.9rem;
    line-height: 1.45;
  }

  blockquote {
    margin: 0;
    color: #0b1f2e;
    font-size: clamp(1.1rem, 1.5vw, 1.3rem);
    font-weight: 600;
    line-height: 1.45;
    letter-spacing: -0.01em;
  }

  figcaption {
    margin-top: 0.9rem;
    padding-top: 0.8rem;
    border-top: 1px solid rgba(18, 96, 240, 0.12);
    color: rgba(11, 31, 46, 0.7);
    font-size: 0.9rem;
  }

  a {
    color: #1260f0;
    font-weight: 600;
  }
}

h2 {
  font-size: clamp(1.6rem, 2.2vw, 2.2rem);
  font-weight: 600;
  line-height: 1.12;
  letter-spacing: -0.025em;
}

.outcomes__list {
  display: grid;
  gap: 0.85rem;
  padding: 0;
  list-style: none;

  @media (min-width: tokens.$breakpoint-sm) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  li {
    padding-left: 0.75rem;
    border-left: 2px solid rgba(18, 96, 240, 0.3);
  }

  h3 {
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.4;
  }

  p {
    margin-top: 0.25rem;
    color: rgba(11, 31, 46, 0.75);
    font-size: 0.9rem;
    line-height: 1.45;
  }
}

.review figcaption {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.review__logo {
  flex: none;
  width: 36px;
  height: 36px;
  padding: 5px;
  border-radius: 8px;
  background: #0b1f2e; /* Flow Myna's bird is white, made for a dark ground */
  object-fit: contain;
}

/* Outcome entrance: each item's blue line draws down, then its words follow it in. */
.reveal-ready .outcomes__list li {
  position: relative;
  border-left-color: transparent;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: -2px;
    width: 2px;
    background: #1260f0;
    transform: scaleY(0);
    transform-origin: var(--rorigin, top);
    transition:
      transform 0.55s cubic-bezier(0.22, 1, 0.36, 1) calc(var(--ri, 0) * 0.14s),
      background 0.8s ease calc(var(--ri, 0) * 0.14s + 0.6s);
  }

  h3,
  p {
    opacity: 0;
    transform: translateX(-12px);
    transition:
      opacity 0.5s ease,
      transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
  }

  h3 {
    transition-delay: calc(var(--ri, 0) * 0.14s + 0.25s);
  }

  p {
    transition-delay: calc(var(--ri, 0) * 0.14s + 0.38s);
  }

  &.is-in {
    &::before {
      transform: scaleY(1);
      background: rgba(18, 96, 240, 0.3); /* bright while it draws, then settles to the resting line */
    }

    h3,
    p {
      opacity: 1;
      transform: none;
    }
  }
}

/* Testimonial entrance: the card settles in, then the quote mark and the logo pop. */
.reveal-ready .review {
  opacity: 0;
  transform: translateY(calc(var(--rdir, 1) * 28px)) scale(0.97);
  transition:
    opacity 0.6s ease,
    transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);

  &::after {
    opacity: 0;
    transform: scale(0.4) rotate(-14deg);
    transition:
      opacity 0.4s ease 0.35s,
      transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.35s;
  }

  .review__logo {
    opacity: 0;
    transform: scale(0.6);
    transition:
      opacity 0.3s ease 0.55s,
      transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.55s;
  }

  &.is-in {
    opacity: 1;
    transform: none;

    &::after,
    .review__logo {
      opacity: 1;
      transform: none;
    }
  }
}
</style>

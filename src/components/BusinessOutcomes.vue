<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import gsap from 'gsap';
import { CLIENT_RESULTS, CLIENT_RESULTS_NOTE } from '../shared/constants/clientResults';

const featuredResult = CLIENT_RESULTS.find((result) => result.short === 'qualified inquiries')!;

const outcomes = [
  {
    title: 'Conversion and revenue',
    description: 'Help buyers see what sets your product apart, feel confident about the next step, and reach out when there’s a fit. Give sales conversations a head start.',
  },
  {
    title: 'Product adoption and retention',
    description: 'Help more users get a useful first result, finish important tasks, and discover features worth coming back for.',
  },
  {
    title: 'AI integration and product enablement',
    description: 'Take repetitive work out of existing workflows and give customers useful capabilities they didn’t have before.',
  },
];

const section = ref<HTMLElement | null>(null);
let motion: gsap.MatchMedia | undefined;

onMounted(() => {
  const root = section.value;
  if (!root || !('IntersectionObserver' in window)) return;
  motion = gsap.matchMedia();
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const list = root.querySelector<HTMLElement>('.outcomes__list')!;
    const results = root.querySelector<HTMLElement>('.results')!;
    let resultsInView = false;
    let outcomesComplete = false;

    const resultsEntrance = gsap.timeline({ paused: true })
      .from(results.children, {
        opacity: 0, x: -32, duration: 0.65, stagger: 0.18, ease: 'power2.out',
      });
    const outcomesEntrance = gsap.from(list.children, {
      paused: true, opacity: 0, y: 26, duration: 0.75, stagger: 0.25, ease: 'power2.out',
      onComplete: () => {
        outcomesComplete = true;
        if (resultsInView) resultsEntrance.play();
      },
    });

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === results) resultsInView = entry.isIntersecting;
        if (entry.isIntersecting) outcomesEntrance.play();
      }
      if (outcomesComplete && resultsInView) resultsEntrance.play();
    }, { threshold: 0.12 });
    observer.observe(list);
    observer.observe(results);
    return () => observer.disconnect();
  });
});

onBeforeUnmount(() => motion?.revert());
</script>

<template>
  <section ref="section" id="business-outcomes" class="outcomes" aria-labelledby="outcomes-title">
    <div class="outcomes__inner">
      <h2 id="outcomes-title" class="q-ma-none">Where your product can deliver more</h2>
      <ul class="outcomes__list q-ma-none">
        <li v-for="outcome in outcomes" :key="outcome.title">
          <h3 class="q-ma-none">{{ outcome.title }}</h3>
          <p class="q-ma-none">{{ outcome.description }}</p>
        </li>
      </ul>
      <section class="results" aria-label="Client-reported result">
        <h3 class="result-title q-ma-none">
          <strong>{{ featuredResult.stat }}</strong> {{ featuredResult.short }}
        </h3>
        <p class="q-ma-none">{{ featuredResult.context }}</p>
        <p class="result-note q-ma-none">{{ CLIENT_RESULTS_NOTE }}</p>
      </section>
      <figure id="flow-myna-review" class="review">
        <blockquote class="q-ma-none">
          “Grant Knaver did a teardown of our Flow Myna landing page and gave us two changes we
          could make straight away…”
        </blockquote>
        <figcaption>
          Daniel Murrell · Flow Myna landing page review.
          <a href="https://www.linkedin.com/feed/update/urn:li:activity:7525556352883011585/"
             target="_blank" rel="noopener noreferrer">Read Daniel’s post on LinkedIn</a>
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
  max-width: 44rem;
  margin: 0;
  padding-left: 1rem;
  border-left: 2px solid rgba(18, 96, 240, 0.35);
  scroll-margin-top: 5rem;

  blockquote { font-weight: 600; }
  figcaption { margin-top: 0.5rem; font-size: 0.9rem; }
  a { color: inherit; }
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
</style>

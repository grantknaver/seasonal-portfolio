<script setup lang="ts">
import { computed, ref } from 'vue';
import { openTeardownBooking } from 'src/shared/constants/booking';

type Symptom = { topic: string; said: string; line: string; fix: string; result: string };

const symptoms: Symptom[] = [
  {
    topic: 'Sales conversations',
    said: '“I have to explain it every time.”',
    line: 'Every demo starts from zero, and even investors don’t quite get it.',
    fix: 'Rebuild the hero and first screens so the product explains itself, often with one visual or motion sequence showing it working.',
    result: 'Give sales calls a head start because buyers already understand the offer.',
  },
  {
    topic: 'Buyer fit',
    said: '“Buyers don’t see their problem in it.”',
    line: 'The page describes the solution before visitors recognize their own situation.',
    fix: 'Lead with their situation (industry, risk, workflow) before your solution.',
    result: 'Help more of the right buyers recognize a fit and inquire.',
  },
  {
    topic: 'Onboarding',
    said: '“People sign up and don’t use it.”',
    line: 'Signups are already coming in. The opportunity is to help more of those people become active customers.',
    fix: 'Redesign the first minutes after signup so people reach one real result fast.',
    result: 'More users reach a meaningful first result in their first session.',
  },
  {
    topic: 'Feature discovery',
    said: '“Our best feature is hidden.”',
    line: 'Until someone stumbles on it, they don’t know what makes you different.',
    fix: 'Bring it to the surface, in the hero and at the moment of use.',
    result: 'More users discover what makes the product worth coming back to.',
  },
  {
    topic: 'Trust in AI',
    said: '“People don’t trust the AI yet.”',
    line: 'When people can’t check the output or see where they have control, they may avoid using the feature.',
    fix: 'Show what the AI did, why, and where a person stays in control, on a page or inside a chat.',
    result: 'Help users make informed decisions and finish more AI-assisted tasks.',
  },
  {
    topic: 'Workflow automation',
    said: 'We could take this work off our customers’ plates.',
    line: 'Customers already use the product to get the job done. Some steps still take time and attention every week.',
    result: 'Give customers a faster way to finish the work they already do.',
    fix: 'Identify a repeatable step and add automation or AI with review where it matters.',
  },
];

const selectedIndex = ref(0);
const selected = computed(() => symptoms[selectedIndex.value]!);
</script>

<template>
  <section class="symptoms" aria-labelledby="symptoms-title">
    <span class="symptoms__grid" aria-hidden="true"></span>
    <div class="symptoms__inner">
      <header class="symptoms__head">
        <h2 id="symptoms-title" class="symptoms__title q-ma-none">
          Founders rarely tell me their product is unclear. They tell me what it’s costing them.
        </h2>
      </header>

      <div class="situation-picker">
        <label for="founder-situation">Choose a situation</label>
        <select id="founder-situation" v-model="selectedIndex">
          <option v-for="(s, index) in symptoms" :key="s.topic" :value="index">
            {{ s.topic }}
          </option>
        </select>
        <div class="situation-controls">
          <button type="button" aria-label="Previous situation" @click="selectedIndex = (selectedIndex + symptoms.length - 1) % symptoms.length">&larr;</button>
          <span aria-live="polite">{{ selectedIndex + 1 }} of {{ symptoms.length }}</span>
          <button type="button" aria-label="Next situation" @click="selectedIndex = (selectedIndex + 1) % symptoms.length">&rarr;</button>
        </div>
      </div>

      <div aria-live="polite" aria-atomic="true">
        <article :key="selected.topic" class="card">
          <h3 class="card__said q-ma-none">{{ selected.said }}</h3>
          <p class="card__line q-ma-none">{{ selected.line }}</p>
          <dl class="card__fix q-ma-none">
            <div>
              <dt>What to aim for</dt>
              <dd>{{ selected.result }}</dd>
            </div>
            <div>
              <dt>How I can help</dt>
              <dd>{{ selected.fix }}</dd>
            </div>
          </dl>
        </article>
      </div>

      <p class="symptoms__next q-ma-none">
        Have an opportunity in mind?
        <button type="button" class="symptoms__cta" @click="openTeardownBooking()">
          Book a free 20-minute call <span aria-hidden="true">&rarr;</span>
        </button>
      </p>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../css/tokens' as tokens;

$ink: #0b1f2e;
$blue: #1260f0;
$muted: rgba(11, 31, 46, 0.66);
$line: rgba(18, 96, 240, 0.16);

/* Same light family as the Loom and closing sections: white to pale blue, a faint grid. */
.symptoms {
  position: relative;
  z-index: 1;
  overflow: hidden;
  padding: clamp(2rem, 6vh, 4rem) 1rem;
  background: linear-gradient(180deg, #fff 0%, #f2f6fe 100%);
  color: $ink;
  font-family: tokens.$primary-font;

  @media (min-width: tokens.$breakpoint-lg) {
    padding-left: calc(2vw + 14.5rem);
    padding-right: calc(2vw + 11.5rem);
  }
}

.symptoms__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(18, 96, 240, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(18, 96, 240, 0.05) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(80% 70% at 40% 40%, #000 20%, transparent 100%);
  pointer-events: none;
}

.symptoms__inner {
  position: relative;
  display: grid;
  gap: clamp(1.75rem, 4vh, 2.75rem);
  width: 100%;
  max-width: 1240px;
  margin-inline: auto;

  /* Tablets and split-screen windows: keep the reading width in line with the hero card. */
  @media (min-width: tokens.$breakpoint-sm) and (max-width: tokens.$breakpoint-lg - 0.02px) {
    max-width: 736px; /* the hero card's width on tablets */
  }
}

.symptoms__head {
  display: grid;
  gap: 0.75rem;
}

.symptoms__title {
  max-width: 28ch;
  font-size: clamp(1.6rem, 2.2vw, 2.2rem);
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.12;
  text-wrap: balance;
}

.situation-picker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  font-weight: 600;

  select, button {
    min-height: 44px;
    padding: 0.4rem 0.75rem;
    border: 1px solid rgba(18, 96, 240, 0.35);
    border-radius: 0.5rem;
    background: #fff;
    color: $ink;
    font: inherit;
    cursor: pointer;
  }
}

.situation-controls {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-variant-numeric: tabular-nums;

  button {
    min-width: 44px;
    color: $blue;
  }
}

.card {
  display: grid;
  max-width: 44rem;
  gap: 0.6rem;
  padding: 1.35rem 1.35rem 1.25rem;
  border: 1px solid $line;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.85);
  box-shadow: 0 1px 2px rgba(11, 31, 46, 0.04);

}

.card__said {
  font-size: 1.12rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.25;
}

@media screen and (prefers-reduced-motion: no-preference) {
  .card {
    animation: situation-enter 450ms ease-out both;
  }

  @keyframes situation-enter {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: none; }
  }
}

.card__line {
  color: $muted;
  font-size: 0.95rem;
  line-height: 1.45;
}

.card__fix {
  display: grid;
  align-content: start;
  gap: 0.55rem;
  margin-top: 0.35rem;
  padding-top: 0.8rem;
  border-top: 1px solid $line;

  dt {
    color: $blue;
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  dd {
    margin: 0.15rem 0 0;
    font-size: 0.92rem;
    line-height: 1.42;
  }
}

.symptoms__next {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.9rem;
  color: $muted;
  font-size: 1rem;
}

.symptoms__cta {
  padding: 0;
  border: 0;
  background: none;
  color: $blue;
  font: inherit;
  font-weight: 700;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
}
</style>

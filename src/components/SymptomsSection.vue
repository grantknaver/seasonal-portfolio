<script setup lang="ts">
import { openTeardownBooking } from 'src/shared/constants/booking';

/* Sound familiar? Founders rarely say "our product is unclear". They describe what it costs
   them. Each card pairs their words with what I do about it and what changes. Wording comes
   from real prospect calls and threads, kept anonymous. */
type Symptom = { said: string; line: string; fix: string; result: string };

const symptoms: Symptom[] = [
  {
    said: '“I have to explain it every time.”',
    line: 'Every demo starts from zero, and even investors don’t quite get it.',
    fix: 'Rebuild the hero and first screens so the product explains itself, often with one visual or motion sequence showing it working.',
    result: 'Shorter calls. Buyers arrive already getting it.',
  },
  {
    said: '“Buyers don’t see their problem in it.”',
    line: 'The page describes the solution before visitors recognize their own situation.',
    fix: 'Lead with their situation (industry, risk, workflow) before your solution.',
    result: 'Visitors recognize themselves in the first 10 seconds.',
  },
  {
    said: '“People sign up and don’t use it.”',
    line: 'Plenty of signups, very few first results. The first step is a cliff.',
    fix: 'Redesign the first minutes after signup so people reach one real result fast.',
    result: 'More signups become active users.',
  },
  {
    said: '“Our best feature is hidden.”',
    line: 'Until someone stumbles on it, they don’t know what makes you different.',
    fix: 'Bring it to the surface, in the hero and at the moment of use.',
    result: 'People find what makes you different on their own.',
  },
  {
    said: '“People don’t trust the AI yet.”',
    line: 'Not because the model is bad, but because nobody can see what it’s doing well enough to rely on it.',
    fix: 'Show what the AI did, why, and where a person stays in control, on a page or inside a chat.',
    result: 'Cautious buyers say yes sooner.',
  },
  {
    said: '“First impressions decide it.”',
    line: 'Investors, buyers, and partners judge you well before they read a line of copy.',
    fix: 'Art direction and motion for the first screen investors and buyers see.',
    result: 'You look as credible as the product is.',
  },
];
</script>

<template>
  <section class="symptoms" aria-labelledby="symptoms-title">
    <span class="symptoms__grid" aria-hidden="true"></span>
    <div class="symptoms__inner">
      <header class="symptoms__head">
        <p class="symptoms__eyebrow q-ma-none">Sound familiar?</p>
        <h2 id="symptoms-title" class="symptoms__title q-ma-none">
          Founders rarely tell me their product is unclear. They tell me what it’s costing them.
        </h2>
      </header>

      <ul class="symptoms__list q-ma-none">
        <li v-for="s in symptoms" :key="s.said" class="card">
          <h3 class="card__said q-ma-none">{{ s.said }}</h3>
          <p class="card__line q-ma-none">{{ s.line }}</p>
          <dl class="card__fix q-ma-none">
            <div>
              <dt>What I do</dt>
              <dd>{{ s.fix }}</dd>
            </div>
            <div>
              <dt>What changes</dt>
              <dd>{{ s.result }}</dd>
            </div>
          </dl>
        </li>
      </ul>

      <p class="symptoms__next q-ma-none">
        Recognize one of these?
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
  padding: clamp(4rem, 10vh, 6rem) 1rem;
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
}

.symptoms__head {
  display: grid;
  gap: 0.75rem;
}

.symptoms__eyebrow {
  color: $blue;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.symptoms__title {
  max-width: 28ch;
  font-size: clamp(1.6rem, 2.2vw, 2.2rem);
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.12;
  text-wrap: balance;
}

.symptoms__list {
  display: grid;
  gap: 1rem;
  padding: 0;
  list-style: none;

  @media (min-width: tokens.$breakpoint-sm) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: tokens.$breakpoint-md) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.card {
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: 0.6rem;
  padding: 1.35rem 1.35rem 1.25rem;
  border: 1px solid $line;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.85);
  box-shadow: 0 1px 2px rgba(11, 31, 46, 0.04);

  /* Line up the quote, the line under it and the fix across each row of cards. */
  @supports (grid-template-rows: subgrid) {
    grid-row: span 3;
    grid-template-rows: subgrid;
  }
}

.card__said {
  font-size: 1.12rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.25;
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

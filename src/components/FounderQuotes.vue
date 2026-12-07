<script setup lang="ts">
/* Proof: what founders said after working with me, in their own words. Quoted exactly. */
type Quote = { text: string; name: string; role: string; context: string };

const quotes: Quote[] = [
  {
    text: 'Your comment about CLARIXO being legible but the operator layer still feeling implicit really stayed with me. I ended up spending a lot of time pushing on exactly that gap. Your earlier feedback was honestly one of the most useful pushes for where this went next.',
    name: 'Stone Shi',
    role: 'Founder, TGTRACING / CLARIXO',
    context: 'Paid written diagnostic',
  },
];
</script>

<template>
  <section class="quotes" aria-labelledby="quotes-title">
    <div class="quotes__inner">
      <p id="quotes-title" class="quotes__eyebrow q-ma-none">What founders said</p>
      <ul class="quotes__list q-ma-none" :class="{ 'is-single': quotes.length === 1 }">
        <li v-for="q in quotes" :key="q.name" class="quote">
          <blockquote class="quote__text q-ma-none">“{{ q.text }}”</blockquote>
          <p class="quote__who q-ma-none">
            <b>{{ q.name }}</b>
            <span>{{ q.role }} · {{ q.context }}</span>
          </p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../css/tokens' as tokens;

$ink: #0b1f2e;
$blue: #1260f0;
$muted: rgba(11, 31, 46, 0.66);
$line: rgba(18, 96, 240, 0.16);

.quotes {
  position: relative;
  z-index: 1;
  padding: clamp(3rem, 8vh, 4.5rem) 1rem;
  background: #f2f6fe;
  color: $ink;
  font-family: tokens.$primary-font;

  @media (min-width: tokens.$breakpoint-lg) {
    padding-left: calc(2vw + 14.5rem);
    padding-right: calc(2vw + 11.5rem);
  }
}

.quotes__inner {
  display: grid;
  gap: 1.25rem;
  width: 100%;
  max-width: 1240px;
  margin-inline: auto;
}

.quotes__eyebrow {
  color: $blue;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.quotes__list {
  display: grid;
  gap: 1rem;
  padding: 0;
  list-style: none;

  @media (min-width: tokens.$breakpoint-md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));

    &.is-single {
      grid-template-columns: minmax(0, 52rem);
    }
  }
}

.quote {
  display: grid;
  gap: 1rem;
  padding: 1.5rem;
  border: 1px solid $line;
  border-radius: 14px;
  background: #fff;
}

.quote__text {
  font-size: clamp(1.05rem, 1.4vw, 1.25rem);
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: -0.005em;
}

.quote__who {
  display: grid;
  gap: 0.15rem;
  font-size: 0.92rem;

  span {
    color: $muted;
  }
}
</style>

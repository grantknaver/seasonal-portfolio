<script setup lang="ts">
import { computed, ref } from 'vue';
import { useReveal } from 'src/shared/composables/useReveal';

const root = ref<HTMLElement | null>(null);
/* The column text wipes up into view, Stone's card settles in, then the integrations picker
   arrives and its mock-up plays (and replays on every tab). */
useReveal(root, ['.ai-capabilities__columns > div > h3, .ai-capabilities__columns > div > p', '.ai-feedback', '.integrations']);
type Integration = { key: string; title: string; value: string; tools: string[] };
const integrations: Integration[] = [
  { key: 'docs', title: 'Document processing', value: 'Pull key fields out of incoming documents. People check them before anything is saved.', tools: ['Claude or OpenAI', 'Google Document AI'] },
  { key: 'search', title: 'Search and retrieval', value: 'Answers from your own documents, with the source one click away.', tools: ['OpenAI embeddings', 'Supabase pgvector', 'Pinecone'] },
  { key: 'reports', title: 'Reporting and content', value: 'Draft recurring reports from approved data, so your team reviews instead of writes.', tools: ['Claude or OpenAI', 'n8n'] },
  { key: 'onboarding', title: 'Onboarding and guidance', value: 'Guide each new user to a first real result, based on what they came to do.', tools: ['Claude or OpenAI', 'PostHog'] },
  { key: 'automation', title: 'Analysis and automation', value: 'Summarize what matters and hand routine steps to connected tools, with approval where it counts.', tools: ['n8n', 'Zapier', 'Make'] },
];
const activeKey = ref('docs');
const active = computed(() => integrations.find((i) => i.key === activeKey.value)!);
/* Arrow keys move between tabs, as screen-reader users expect from a tab list. */
const onTabKey = (e: KeyboardEvent) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const i = integrations.findIndex((x) => x.key === activeKey.value);
  const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
  const next = integrations[(i + step + integrations.length) % integrations.length]!;
  activeKey.value = next.key;
  document.getElementById(`ai-tab-${next.key}`)?.focus();
};
const clarixoLogoOk = ref(true);
</script>

<template>
  <section ref="root" class="ai-capabilities" aria-labelledby="ai-capabilities-title">
    <div class="ai-capabilities__inner">
      <h2 id="ai-capabilities-title" class="q-ma-none">Make your AI easy to trust, and add it where it helps.</h2>
      <div class="ai-capabilities__columns">
        <div>
          <h3 class="q-ma-none">AI experience and legibility</h3>
          <p class="q-ma-none">
            Help people understand what AI did, what informed its decisions, and when to step in.
            Give them enough information to judge the result and move forward with confidence.
          </p>
          <figure class="ai-feedback">
            <blockquote class="q-mx-none q-my-sm">“Your earlier feedback was honestly one of the most useful pushes for where this went next.”</blockquote>
            <figcaption>
              <img v-if="clarixoLogoOk" class="review-logo" src="/logos/clarixo.svg" alt="" @error="clarixoLogoOk = false" />
              <span v-else class="review-logo review-logo--text" aria-hidden="true">CLARIXO</span>
              <span>Stone Shi, Founder, CLARIXO</span>
            </figcaption>
          </figure>
        </div>
        <div>
          <h3 class="q-ma-none">AI integration and orchestration</h3>
          <p class="q-ma-none">
            Bring AI into the workflows your customers already use. Connect services, coordinate
            specialized agents, and build in checks so people can decide when to act.
          </p>
          <p>
            <a href="https://parallax.glkfreelance.com" target="_blank" rel="noopener noreferrer">
              See how the Parallax demo coordinates six AI agents &rarr;
            </a>
          </p>
        </div>
      </div>
      <div class="integrations">
        <p class="integrations__label q-ma-none">Where AI could help your product</p>
        <div class="integrations__tabs" role="tablist" aria-label="Possible AI integrations" @keydown="onTabKey">
          <button
            v-for="it in integrations"
            :id="`ai-tab-${it.key}`"
            :key="it.key"
            type="button"
            role="tab"
            class="integrations__tab"
            :class="{ 'is-active': activeKey === it.key }"
            :aria-selected="activeKey === it.key"
            aria-controls="ai-integration-panel"
            :tabindex="activeKey === it.key ? 0 : -1"
            @click="activeKey = it.key"
          >
            {{ it.title }}
          </button>
        </div>
        <div id="ai-integration-panel" class="integrations__stage" role="tabpanel" :aria-labelledby="`ai-tab-${activeKey}`">
          <Transition name="swap" mode="out-in">
            <div :key="active.key" class="integrations__show">
              <div class="mock" aria-hidden="true">
                <!-- Document processing: a document and the fields pulled from it, waiting for a check. -->
                <template v-if="active.key === 'docs'">
                  <div class="mock__doc">
                    <b>INVOICE</b><i></i><i class="hl"></i><i></i><i class="short"></i><i class="hl short"></i><i></i>
                  </div>
                  <div class="mock__fields">
                    <span><small>Vendor</small>Northwind Supply <em>✓</em></span>
                    <span><small>Amount</small>$4,280.00 <em>✓</em></span>
                    <span class="warn"><small>Due date</small>Mar 14? <em>!</em></span>
                    <button tabindex="-1">Review &amp; save</button>
                  </div>
                </template>
                <!-- Search: a question, an answer, and the source it came from. -->
                <template v-else-if="active.key === 'search'">
                  <div class="mock__col">
                    <div class="mock__search">What’s our refund window?</div>
                    <div class="mock__answer">
                      <span>Customers can request a refund within <mark>30 days</mark> of purchase.</span>
                      <span class="mock__sources"><span>Policy.pdf · p.4</span><span>Help center</span></span>
                    </div>
                  </div>
                </template>
                <!-- Reporting: a drafted weekly report waiting for a person to approve it. -->
                <template v-else-if="active.key === 'reports'">
                  <div class="mock__col">
                    <div class="mock__report">
                      <b>Weekly summary</b>
                      <span class="mock__bars"><i style="height: 40%"></i><i style="height: 65%"></i><i style="height: 52%"></i><i style="height: 80%"></i><i style="height: 92%"></i></span>
                      <i class="line"></i><i class="line short"></i>
                    </div>
                    <span class="mock__status">Draft ready · waiting for your review</span>
                  </div>
                </template>
                <!-- Onboarding: a short path to the first result, with the next step lit. -->
                <template v-else-if="active.key === 'onboarding'">
                  <div class="mock__col">
                    <div class="mock__progress"><i style="width: 66%"></i></div>
                    <ul class="mock__steps">
                      <li class="done">Create your workspace</li>
                      <li class="done">Import your first file</li>
                      <li class="next">See your first result <span>→</span></li>
                    </ul>
                  </div>
                </template>
                <!-- Automation: data in, an AI summary, a person approves, the tool acts. -->
                <template v-else>
                  <div class="mock__flow">
                    <span>New orders</span><b>→</b><span class="ai">AI summary</span><b>→</b><span class="ok">Approve</span><b>→</b><span>CRM updated</span>
                  </div>
                </template>
              </div>
              <div class="integrations__copy">
                <h4 class="q-ma-none">{{ active.title }}</h4>
                <p class="q-ma-none">{{ active.value }}</p>
                <p class="tools-label q-ma-none">Typical tools</p>
                <ul class="tools q-ma-none">
                  <li v-for="t in active.tools" :key="t">{{ t }}</li>
                </ul>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../css/tokens' as tokens;

.ai-capabilities {
  position: relative;
  z-index: 1;
  padding: clamp(2rem, 6vh, 4rem) 1rem;
  background: #f2f6fe;
  color: #0b1f2e;
  font-family: tokens.$primary-font;

  @media (min-width: tokens.$breakpoint-lg) {
    padding-left: calc(2vw + 14.5rem);
    padding-right: calc(2vw + 11.5rem);
  }
}

.ai-capabilities__inner {
  display: grid;
  gap: 1.25rem;
  max-width: 1240px;
  margin-inline: auto;

  /* Tablets and split-screen windows: keep the reading width in line with the hero card. */
  @media (min-width: tokens.$breakpoint-sm) and (max-width: tokens.$breakpoint-lg - 0.02px) {
    max-width: 736px; /* the hero card's width on tablets */
  }
}

.ai-feedback {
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

.ai-capabilities__columns {
  display: grid;
  gap: 1rem;

  @media (min-width: tokens.$breakpoint-sm) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

h2 {
  max-width: 32ch;
  font-size: clamp(1.6rem, 2.2vw, 2.2rem);
  font-weight: 600;
  line-height: 1.12;
  letter-spacing: -0.025em;
}

h3 {
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.3;
}

p {
  margin: 0.35rem 0 0;
  color: rgba(11, 31, 46, 0.75);
  line-height: 1.5;
}


/* ---------- Client logo on the feedback card ---------- */

.ai-feedback figcaption {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.review-logo {
  flex: none;
  height: 28px;
  width: auto;
}

.review-logo--text {
  display: inline-grid;
  place-items: center;
  height: 28px;
  padding: 0 0.6rem;
  border-radius: 6px;
  background: #0b1f2e;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.12em;
}

/* ---------- AI integrations: tabs + a live mock of each ---------- */

.integrations {
  display: grid;
  gap: 0.9rem;
  margin-top: 1rem;
  padding: 1.25rem;
  border: 1px solid rgba(18, 96, 240, 0.16);
  border-radius: 18px;
  background: #fff;

  @media (min-width: tokens.$breakpoint-lg) {
    grid-template-columns: 15rem minmax(0, 1fr);
    grid-template-rows: auto 1fr;
    column-gap: 1.75rem;
    padding: 1.5rem;
  }
}

.integrations__label {
  color: #1260f0;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;

  @media (min-width: tokens.$breakpoint-lg) {
    grid-column: 1 / -1;
  }
}

/* Mobile and tablet: a row of chips you can swipe. Desktop: a vertical list beside the stage. */
.integrations__tabs {
  display: flex;
  gap: 0.5rem;
  margin: 0 -1.25rem;
  padding: 0 1.25rem 0.25rem;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: tokens.$breakpoint-lg) {
    flex-direction: column;
    margin: 0;
    padding: 0;
    overflow: visible;
  }
}

.integrations__tab {
  flex: none;
  padding: 0.55rem 0.95rem;
  border: 1px solid rgba(18, 96, 240, 0.18);
  border-radius: 999px;
  background: #f5f8ff;
  color: #0a3487;
  font: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease;

  &:hover {
    border-color: rgba(18, 96, 240, 0.45);
  }

  &.is-active {
    border-color: #1260f0;
    background: #1260f0;
    color: #fff;
  }

  &:focus-visible {
    outline: 2px solid #1260f0;
    outline-offset: 2px;
  }

  @media (min-width: tokens.$breakpoint-lg) {
    border-radius: 10px;
    text-align: left;
  }
}

.integrations__show {
  display: grid;
  gap: 1rem;

  @media (min-width: tokens.$breakpoint-sm) {
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
    align-items: center;
    gap: 1.5rem;
  }
}

.integrations__copy {
  h4 {
    font-size: 1.15rem;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  p {
    margin-top: 0.4rem;
  }
}

.swap-enter-active,
.swap-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.swap-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.swap-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .swap-enter-active,
  .swap-leave-active {
    transition: none;
  }
}

/* Typical tools for the selected integration: quiet chips, not logos, so they read as tools
   I'd use rather than partnerships. */
.integrations__copy .tools-label {
  margin-top: 0.9rem;
  color: rgba(11, 31, 46, 0.5);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.tools {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.4rem;
  padding: 0;
  list-style: none;

  li {
    padding: 0.2rem 0.6rem;
    border: 1px solid rgba(18, 96, 240, 0.18);
    border-radius: 999px;
    background: #f5f8ff;
    color: #0a3487;
    font-size: 0.76rem;
    font-weight: 600;
  }
}

/* ---------- The mocks: small product scenes drawn in CSS ---------- */

$m-ink: #0b1f2e;
$m-blue: #1260f0;
$m-line: rgba(11, 31, 46, 0.12);

.mock {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.9rem;
  min-height: 190px;
  padding: 1.1rem;
  border-radius: 14px;
  background:
    radial-gradient(120% 90% at 0% 0%, rgba(18, 96, 240, 0.12), transparent 60%),
    linear-gradient(180deg, #eef3fe, #e6eefc);
  font-size: 0.78rem;
  color: $m-ink;
  user-select: none;
}

.mock__col {
  display: grid;
  gap: 0.6rem;
  width: 100%;
  max-width: 300px;
}

.mock__doc {
  display: grid;
  gap: 0.45rem;
  width: 42%;
  max-width: 130px;
  padding: 0.8rem 0.7rem;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 8px 20px -10px rgba(10, 52, 135, 0.35);

  b {
    font-size: 0.6rem;
    letter-spacing: 0.12em;
    color: rgba(11, 31, 46, 0.55);
  }

  i {
    display: block;
    height: 6px;
    border-radius: 3px;
    background: $m-line;

    &.short {
      width: 60%;
    }

    &.hl {
      background: rgba(18, 96, 240, 0.35);
    }
  }
}

.mock__fields {
  display: grid;
  gap: 0.4rem;
  width: 55%;
  max-width: 180px;

  span {
    position: relative;
    display: grid;
    padding: 0.4rem 1.6rem 0.4rem 0.55rem;
    border: 1px solid rgba(18, 96, 240, 0.2);
    border-radius: 7px;
    background: #fff;
    font-weight: 600;
  }

  small {
    color: rgba(11, 31, 46, 0.5);
    font-size: 0.62rem;
    font-weight: 500;
  }

  em {
    position: absolute;
    top: 50%;
    right: 0.5rem;
    translate: 0 -50%;
    color: #11845b;
    font-style: normal;
    font-weight: 800;
  }

  .warn {
    border-color: #e0a21b;
    background: #fff8e8;

    em {
      color: #b07400;
    }
  }

  button {
    margin-top: 0.15rem;
    padding: 0.4rem;
    border: 0;
    border-radius: 7px;
    background: $m-blue;
    color: #fff;
    font: inherit;
    font-weight: 700;
  }
}

.mock__search {
  padding: 0.55rem 0.8rem;
  border: 1px solid rgba(18, 96, 240, 0.3);
  border-radius: 999px;
  background: #fff;
  font-weight: 600;

  &::before {
    content: '⌕ ';
    color: $m-blue;
  }
}

.mock__answer {
  display: grid;
  gap: 0.55rem;
  padding: 0.75rem 0.85rem;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 8px 20px -12px rgba(10, 52, 135, 0.35);
  line-height: 1.45;

  mark {
    padding: 0 0.15rem;
    border-radius: 3px;
    background: rgba(18, 96, 240, 0.16);
    color: inherit;
    font-weight: 700;
  }
}

.mock__sources {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;

  span {
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    background: #eef3fe;
    color: $m-blue;
    font-size: 0.68rem;
    font-weight: 700;
  }
}

.mock__report {
  display: grid;
  gap: 0.5rem;
  padding: 0.8rem 0.9rem;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 8px 20px -12px rgba(10, 52, 135, 0.35);

  .line {
    display: block;
    height: 6px;
    border-radius: 3px;
    background: $m-line;

    &.short {
      width: 65%;
    }
  }
}

.mock__bars {
  display: flex;
  align-items: flex-end;
  gap: 0.4rem;
  height: 60px;

  i {
    flex: 1;
    border-radius: 4px 4px 0 0;
    background: linear-gradient(180deg, $m-blue, rgba(18, 96, 240, 0.45));
  }
}

.mock__status {
  justify-self: start;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: #fff8e8;
  color: #8a5b00;
  font-size: 0.7rem;
  font-weight: 700;
}

.mock__progress {
  height: 8px;
  border-radius: 999px;
  background: #fff;

  i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: $m-blue;
  }
}

.mock__steps {
  display: grid;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.7rem;
    border-radius: 8px;
    background: #fff;
    font-weight: 600;

    &::before {
      content: '';
      flex: none;
      width: 14px;
      height: 14px;
      border: 2px solid rgba(18, 96, 240, 0.35);
      border-radius: 50%;
    }

    &.done {
      color: rgba(11, 31, 46, 0.5);

      &::before {
        border-color: #11845b;
        background: #11845b;
      }
    }

    &.next {
      outline: 2px solid $m-blue;
      color: $m-blue;

      span {
        margin-left: auto;
      }
    }
  }
}

.mock__flow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;

  span {
    padding: 0.5rem 0.7rem;
    border-radius: 8px;
    background: #fff;
    font-weight: 700;
    box-shadow: 0 6px 16px -10px rgba(10, 52, 135, 0.4);

    &.ai {
      background: $m-blue;
      color: #fff;
    }

    &.ok {
      outline: 2px dashed #11845b;
      color: #11845b;
    }
  }

  b {
    color: rgba(18, 96, 240, 0.6);
  }
}

/* Column text: a wipe upward, line by line, instead of a plain fade. */
.reveal-ready .ai-capabilities__columns > div > h3,
.reveal-ready .ai-capabilities__columns > div > p {
  clip-path: inset(0 0 100% 0);
  transform: translateY(calc(var(--rdir, 1) * 14px));
  transition:
    clip-path 0.7s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: calc(var(--ri, 0) * 0.1s);

  &.is-in {
    clip-path: inset(0 0 -10% 0);
    transform: none;
  }
}

/* Testimonial entrance: the card settles in, then the quote mark and the logo pop. */
.reveal-ready .ai-feedback {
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

  .review-logo {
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
    .review-logo {
      opacity: 1;
      transform: none;
    }
  }
}

/* The picker arrives as one panel; the mock-up inside then plays its scene. */
.reveal-ready .integrations {
  opacity: 0;
  transform: translateY(calc(var(--rdir, 1) * 24px));
  transition:
    opacity 0.6s ease,
    transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);

  &.is-in {
    opacity: 1;
    transform: none;
  }
}

@keyframes m-rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}

@keyframes m-in-left {
  from {
    opacity: 0;
    transform: translateX(-14px) rotate(-3deg);
  }
}

@keyframes m-in-right {
  from {
    opacity: 0;
    transform: translateX(14px);
  }
}

@keyframes m-pop {
  0% {
    opacity: 0;
    transform: scale(0.4);
  }
  70% {
    opacity: 1;
    transform: scale(1.15);
  }
}

@keyframes m-grow-y {
  from {
    transform: scaleY(0);
  }
}

@keyframes m-grow-x {
  from {
    transform: scaleX(0);
  }
}

@keyframes m-type {
  from {
    clip-path: inset(0 100% 0 0);
  }
}

@keyframes m-glow {
  50% {
    box-shadow: 0 0 0 6px rgba(18, 96, 240, 0.18);
  }
}

/* Scenes only play once the panel is in view; each tab switch mounts a fresh mock, so they replay. */
.reveal-ready .integrations.is-in .mock {
  $e: cubic-bezier(0.22, 1, 0.36, 1);
  $b: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Documents: the invoice lands, the fields fill in one by one, the checks tick, then Save. */
  .mock__doc {
    animation: m-in-left 0.5s $e both;
  }

  .mock__fields {
    span {
      animation: m-in-right 0.45s $e both;

      @for $i from 1 through 3 {
        &:nth-child(#{$i}) {
          animation-delay: #{0.25 + $i * 0.15}s;

          em {
            animation: m-pop 0.4s $b both #{0.5 + $i * 0.15}s;
          }
        }
      }
    }

    button {
      animation:
        m-rise 0.4s $e both 1.05s,
        m-glow 1.2s ease 1.5s;
    }
  }

  /* Search: the question types itself, the answer rises, the sources pop. */
  .mock__search {
    animation: m-type 0.7s steps(26) both;
  }

  .mock__answer {
    animation: m-rise 0.5s $e both 0.75s;
  }

  .mock__sources span {
    animation: m-pop 0.4s $b both;

    &:nth-child(1) {
      animation-delay: 1.15s;
    }

    &:nth-child(2) {
      animation-delay: 1.3s;
    }
  }

  /* Reports: the card rises, the bars grow, the "waiting for review" badge pops. */
  .mock__report {
    animation: m-rise 0.45s $e both;
  }

  .mock__bars i {
    transform-origin: bottom;
    animation: m-grow-y 0.6s $e both;

    @for $i from 1 through 5 {
      &:nth-child(#{$i}) {
        animation-delay: #{0.2 + $i * 0.08}s;
      }
    }
  }

  .mock__status {
    animation: m-pop 0.45s $b both 0.95s;
  }

  /* Onboarding: progress fills, steps check off, the next step lights up. */
  .mock__progress i {
    transform-origin: left;
    animation: m-grow-x 0.9s $e both 0.2s;
  }

  .mock__steps li {
    animation: m-rise 0.4s $e both;

    @for $i from 1 through 3 {
      &:nth-child(#{$i}) {
        animation-delay: #{0.1 + $i * 0.15}s;
      }
    }

    &.next {
      animation:
        m-rise 0.4s $e both 0.55s,
        m-glow 1.2s ease 1s;
    }
  }

  /* Automation: the steps light up left to right, like work moving through. */
  .mock__flow > * {
    animation: m-rise 0.4s $e both;

    @for $i from 1 through 7 {
      &:nth-child(#{$i}) {
        animation-delay: #{$i * 0.12}s;
      }
    }
  }

  .mock__flow .ok {
    animation:
      m-pop 0.45s $b both 0.6s,
      m-glow 1.2s ease 1.2s;
  }
}
/* The tool chips sequence in after the scene starts; each tab switch replays them. */
.reveal-ready .integrations.is-in .tools-label {
  animation: m-rise 0.35s cubic-bezier(0.22, 1, 0.36, 1) both 0.45s;
}

.reveal-ready .integrations.is-in .tools li {
  animation: m-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both;

  @for $i from 1 through 4 {
    &:nth-child(#{$i}) {
      animation-delay: #{0.5 + $i * 0.12}s;
    }
  }
}
</style>

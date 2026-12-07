<script setup lang="ts">
const opportunities = [
  { title: 'Document processing', value: 'Pull key fields from incoming documents and give people a chance to review them before saving.' },
  { title: 'Search and retrieval', value: 'Help users find relevant answers across their own documents and check the sources.' },
  { title: 'Reporting and content', value: 'Draft recurring reports or routine content from approved inputs so teams can spend more time reviewing.' },
  { title: 'Onboarding and guidance', value: 'Guide users toward a useful first result based on what they came to do.' },
  { title: 'Analysis and automation', value: 'Summarize information for decisions and hand routine steps to connected services, with approvals where needed.' },
];
</script>

<template>
  <section class="ai-capabilities" aria-labelledby="ai-capabilities-title">
    <div class="ai-capabilities__inner">
      <h2 id="ai-capabilities-title" class="q-ma-none">Make existing AI easier to use. Add capabilities where they help.</h2>
      <div class="ai-capabilities__columns">
        <div>
          <h3 class="q-ma-none">AI experience and legibility</h3>
          <p class="q-ma-none">
            Help people understand what the AI is doing, read its outputs, check the sources, and
            see when they can review or override a decision. That makes AI-assisted tasks easier
            to complete and results easier to evaluate.
          </p>
          <figure class="ai-feedback">
            <p>Reviewing CLARIXO’s console, I found that operators could see what the AI was doing
              but had little guidance on when to intervene.</p>
            <blockquote class="q-mx-none q-my-sm">“Your earlier feedback was honestly one of the most useful pushes for where this went next.”</blockquote>
            <figcaption>Stone Shi, Founder, CLARIXO</figcaption>
          </figure>
        </div>
        <div>
          <h3 class="q-ma-none">AI integration and augmentation</h3>
          <p class="q-ma-none">
            Add useful capabilities to the product or workflow you already have. I evaluate,
            select, and integrate the services that fit, weighing security, privacy, licensing,
            ongoing costs, reliability, maintenance, and reliance on outside providers.
          </p>
        </div>
      </div>
      <details>
        <summary>Explore possible AI integrations</summary>
        <p>These are opportunities we could explore for your product.</p>
        <dl class="q-mb-none">
          <div v-for="opportunity in opportunities" :key="opportunity.title">
            <dt>{{ opportunity.title }}</dt>
            <dd>{{ opportunity.value }}</dd>
          </div>
        </dl>
      </details>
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
}

.ai-feedback {
  margin: 1rem 0 0;
  padding-left: 1rem;
  border-left: 2px solid rgba(18, 96, 240, 0.35);

  blockquote { font-weight: 600; }
  figcaption { font-size: 0.85rem; }
}

.ai-capabilities__columns,
dl {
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

p,
dd {
  margin: 0.35rem 0 0;
  color: rgba(11, 31, 46, 0.75);
  line-height: 1.5;
}

details {
  padding: 1rem;
  border: 1px solid rgba(18, 96, 240, 0.16);
  border-radius: 0.85rem;
  background: #fff;
}

summary,
dt {
  font-weight: 700;
}

summary {
  color: #0a3487;
  cursor: pointer;
}
</style>

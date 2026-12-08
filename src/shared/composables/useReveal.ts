import { onBeforeUnmount, onMounted, type Ref } from 'vue';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';

gsap.registerPlugin(ScrollTrigger);

/* Entrances for informational sections. Each group of elements gets `is-in` when its first
   element scrolls into view; the component's own CSS decides what that entrance looks like
   (a line drawing down, a card settling, a mock-up working), so each kind of element can move
   in its own way while the page keeps one top-to-bottom rhythm. Each element also gets --ri
   (its index in the group) for staggering.
   The hidden starting state only applies under `.reveal-ready`, which is added here, so without
   JavaScript, or with reduced motion, everything is simply visible. */
export function useReveal(root: Ref<HTMLElement | null>, groups: string[]) {
  const triggers: ScrollTrigger[] = [];

  onMounted(() => {
    const el = root.value;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    el.classList.add('reveal-ready');
    groups.forEach((selector) => {
      const targets = Array.from(el.querySelectorAll<HTMLElement>(selector));
      const first = targets[0];
      if (!first) return;
      targets.forEach((t, i) => t.style.setProperty('--ri', String(i)));
      triggers.push(
        ScrollTrigger.create({
          trigger: first,
          start: 'top 88%',
          once: true,
          onEnter: () => targets.forEach((t) => t.classList.add('is-in')),
        }),
      );
    });
  });

  onBeforeUnmount(() => triggers.forEach((t) => t.kill()));
}

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface EcoJourneyController {
  destroy: () => void;
}

export function mountEcoJourney(container: HTMLElement): EcoJourneyController {
  const stages = Array.from(container.querySelectorAll<HTMLElement>('[data-eco-stage]'));
  const ticks = Array.from(container.querySelectorAll<HTMLElement>('[data-eco-tick]'));
  const physBar = container.querySelector<HTMLElement>('[data-eco-phys-bar]');
  const compBar = container.querySelector<HTMLElement>('[data-eco-comp-bar]');
  const activePhysEl = container.querySelector<HTMLElement>('[data-eco-active-phys]');
  const activeCompEl = container.querySelector<HTMLElement>('[data-eco-active-comp]');

  function setActiveStage(stageEl: HTMLElement | undefined): void {
    if (!stageEl) return;
    const num = stageEl.dataset.ecoStage ?? '01';
    for (const s of stages) {
      s.dataset.active = s === stageEl ? 'true' : 'false';
    }
    for (const t of ticks) {
      t.dataset.active = t.dataset.ecoTick === num ? 'true' : 'false';
    }
    if (activePhysEl && stageEl.dataset.physScale) {
      activePhysEl.textContent = stageEl.dataset.physScale;
    }
    if (activeCompEl && stageEl.dataset.compUnits) {
      activeCompEl.textContent = stageEl.dataset.compUnits;
    }
  }

  let destroyed = false;
  const mm = gsap.matchMedia();

  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    container.dataset.ecoMode = 'gsap';
    setActiveStage(stages[0]);

    const bars = [physBar, compBar].filter((el): el is HTMLElement => el !== null);
    if (bars.length > 0) {
      gsap.fromTo(
        bars,
        { scaleX: 0.08 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 25%',
            end: 'bottom 75%',
            scrub: 0.6,
          },
        }
      );
    }

    for (const stage of stages) {
      const plates = Array.from(stage.querySelectorAll<HTMLElement>('[data-eco-plate]'));
      if (plates.length > 0) {
        gsap.fromTo(
          plates,
          { y: 16, scale: 0.965 },
          {
            y: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: stage,
              start: 'top 88%',
              end: 'top 42%',
              scrub: 0.6,
            },
          }
        );
      }

      const layers = Array.from(stage.querySelectorAll<SVGGElement | HTMLElement>('[data-eco-svg-layer]'));
      if (layers.length > 0) {
        gsap.fromTo(
          layers,
          { x: -8 },
          {
            x: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: stage,
              start: 'top 90%',
              end: 'bottom 20%',
              scrub: 0.6,
            },
          }
        );
      }

      ScrollTrigger.create({
        trigger: stage,
        start: 'top 58%',
        end: 'bottom 42%',
        onEnter: () => setActiveStage(stage),
        onEnterBack: () => setActiveStage(stage),
      });
    }

    return () => {
      container.dataset.ecoMode = 'static';
      setActiveStage(stages[0]);
      const targets: Element[] = [
        ...bars,
        ...container.querySelectorAll('[data-eco-plate], [data-eco-svg-layer]'),
      ];
      if (targets.length > 0) {
        gsap.set(targets, { clearProps: 'transform' });
      }
    };
  });

  ScrollTrigger.refresh();

  function destroy(): void {
    if (destroyed) return;
    destroyed = true;
    mm.revert();
    container.dataset.ecoMode = 'static';
    setActiveStage(stages[0]);
    const bars = [physBar, compBar].filter((el): el is HTMLElement => el !== null);
    const targets: Element[] = [
      ...bars,
      ...container.querySelectorAll('[data-eco-plate], [data-eco-svg-layer]'),
    ];
    if (targets.length > 0) {
      gsap.set(targets, { clearProps: 'transform' });
    }
  }

  return { destroy };
}

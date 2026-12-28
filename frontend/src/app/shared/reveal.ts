import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/** Lets a part of the page arrive softly the first time it enters the screen. */
@Directive({ selector: '[appReveal]' })
export class Reveal {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const observer = new IntersectionObserver(
        ([{ isIntersecting }]) => {
          if (isIntersecting) {
            element.classList.add('revealed');
            observer.disconnect();
          }
        },
        { rootMargin: '0px 0px -12% 0px' },
      );
      element.classList.add('will-reveal');
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}

const nativeTimeline = CSS.supports(
  '(animation-timeline: view()) and (view-timeline-name: --project-depth) and (animation-range: cover)',
);

if (!nativeTimeline && 'IntersectionObserver' in window) mountProjectMotion();

function mountProjectMotion() {
  const projects = document.querySelectorAll<HTMLElement>('[data-project-depth]');
  if (projects.length === 0) return;

  const visible = new Set<HTMLElement>();
  const systemReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let frame = 0;

  function paint() {
    frame = 0;
    if (systemReduced.matches || root.dataset.motion === 'off') return;

    const viewport = root.clientHeight;
    const progress = Array.from(visible, (project) => {
      const { top, height } = project.getBoundingClientRect();
      const fraction = Math.min(1, Math.max(0, (viewport - top) / (viewport + height)));
      return { project, time: fraction * -1000 };
    });

    for (const { project, time } of progress) {
      project.style.setProperty('--project-time', `${time}ms`);
      project.setAttribute('data-depth-progress', '');
    }
  }

  function schedule() {
    if (frame || visible.size === 0 || systemReduced.matches || root.dataset.motion === 'off') return;
    frame = requestAnimationFrame(paint);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const project = entry.target as HTMLElement;
      if (entry.isIntersecting) {
        visible.add(project);
      } else {
        visible.delete(project);
        project.removeAttribute('data-depth-progress');
      }
    }
    schedule();
  });
  projects.forEach((project) => observer.observe(project));

  const preference = new MutationObserver(schedule);
  preference.observe(root, { attributeFilter: ['data-motion'] });
  systemReduced.addEventListener('change', schedule);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
}

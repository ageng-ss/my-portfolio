// Mobile nav toggle and small enhancements
document.addEventListener('DOMContentLoaded',function(){
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');
  const siteHeader = document.querySelector('.site-header');
  if(navToggle){
    navToggle.addEventListener('click', function(){
      const expanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', String(!expanded));
      // Toggle a class on the header instead of manipulating inline styles
      if(siteHeader) siteHeader.classList.toggle('nav-open');
      // Clear any inline style left behind
      if(siteNav) siteNav.style.display = '';
    });
  }

  // Set year
  const yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  // Smooth scroll for internal links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',function(e){
      const href = this.getAttribute('href');
      if(href.length>1){
        e.preventDefault();
        const target = document.querySelector(href);
        if(target) target.scrollIntoView({behavior:'smooth'});
      }
    });
  });

  // Projects carousel: auto horizontal sliding with loop
  (function(){
    const projectsGrid = document.querySelector('.projects .grid');
    // console.log(projectsGrid)
    if(!projectsGrid) return;
    projectsGrid.classList.add('carousel');
    const originalCards = Array.from(projectsGrid.querySelectorAll('.card'));
    if(originalCards.length === 0) return;

    // append a clone of the first card to make looping appear seamless
    const firstClone = originalCards[0].cloneNode(true);
    projectsGrid.appendChild(firstClone);

    let index = 0;
    const originalCount = originalCards.length;
    // Read configurable durations from data attributes on the grid element.
    // Use milliseconds. Example: <div class="grid" data-auto-ms="4000" data-smooth-ms="600">
    const autoMsAttr = projectsGrid.dataset.autoMs;
    const smoothMsAttr = projectsGrid.dataset.smoothMs;
    const AUTO_MS = parseInt(autoMsAttr, 10) || 3000;
    const SMOOTH_MS = parseInt(smoothMsAttr, 10) || 500; // should roughly match visual smoothness
    let timer = null;
    let resumeTimer = null;

    function getStepWidth(){
      const first = projectsGrid.querySelector('.card');
      const style = getComputedStyle(projectsGrid);
      const gap = parseFloat(style.gap) || 16;
      return Math.round(first.getBoundingClientRect().width + gap);
    }

    function advance(){
      index++;
      const step = getStepWidth();
      projectsGrid.scrollBy({left: step, behavior: 'smooth'});
      if(index >= originalCount){
        // after the smooth scroll finishes, jump back to start instantly
        setTimeout(()=>{
          projectsGrid.scrollLeft = 0;
          index = 0;
        }, SMOOTH_MS);
      }
    }

    function manualMove(delta){
      // delta: +1 next, -1 prev
      stop();
      clearTimeout(resumeTimer);
      const step = getStepWidth();
      if(delta > 0){
        // next
        advance();
      } else {
        // prev
        if(index === 0){
          // jump to last card
          const target = step * (originalCount - 1);
          projectsGrid.scrollTo({left: target, behavior: 'smooth'});
          index = originalCount - 1;
        } else {
          index--;
          projectsGrid.scrollBy({left: -step, behavior: 'smooth'});
        }
      }
      // resume autoplay after a full interval of inactivity
      resumeTimer = setTimeout(start, AUTO_MS);
    }

    function start(){
      stop();
      timer = setInterval(advance, AUTO_MS);
    }

    function stop(){
      if(timer) clearInterval(timer);
      timer = null;
    }

    // Pause on hover (desktop) and while focusing
    projectsGrid.addEventListener('mouseenter', stop);
    projectsGrid.addEventListener('mouseleave', start);
    projectsGrid.addEventListener('focusin', stop);
    projectsGrid.addEventListener('focusout', start);

    // Wire prev/next buttons if present
    const wrap = projectsGrid.closest('.carousel-wrap');
    if(wrap){
      const prevBtn = wrap.querySelector('.carousel-btn.prev');
      const nextBtn = wrap.querySelector('.carousel-btn.next');
      prevBtn && prevBtn.addEventListener('click', ()=> manualMove(-1));
      nextBtn && nextBtn.addEventListener('click', ()=> manualMove(1));
      // also allow keyboard left/right when buttons are focused
      [prevBtn, nextBtn].forEach(btn => {
        if(!btn) return;
        btn.addEventListener('keydown', (e)=>{
          if(e.key === 'ArrowLeft') { e.preventDefault(); manualMove(-1); }
          if(e.key === 'ArrowRight') { e.preventDefault(); manualMove(1); }
        });
      });
    }

    // Start autoplay
    start();
    // Recompute on resize to keep step size correct
    window.addEventListener('resize', ()=>{
      // small debounce: restart autoplay so step width is recalculated
      if(timer) {
        stop();
        // give layout a moment to settle
        setTimeout(start, 150);
      }
    });
  })();
});
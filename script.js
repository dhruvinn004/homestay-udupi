const track = document.querySelector('#galleryTrack');
const progress = document.querySelector('.progress-fill');

function updateProgress() {
  if (!track || !progress) return;
  const maxScroll = track.scrollWidth - track.clientWidth;
  progress.style.width = `${maxScroll <= 0 ? 100 : 22 + 78 * (track.scrollLeft / maxScroll)}%`;
}

document.querySelector('.gallery-btn.next')?.addEventListener('click', () => {
  track?.scrollBy({ left: track.clientWidth * 0.72, behavior: 'smooth' });
});

document.querySelector('.gallery-btn.prev')?.addEventListener('click', () => {
  track?.scrollBy({ left: -track.clientWidth * 0.72, behavior: 'smooth' });
});

track?.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

const menuToggle = document.querySelector('.mobile-toggle');
const navigation = document.querySelector('.main-nav');

menuToggle?.addEventListener('click', () => {
  const open = navigation?.classList.toggle('open') ?? false;
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  menuToggle.textContent = open ? '×' : '☰';
});

navigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  navigation.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Open navigation');
  if (menuToggle) menuToggle.textContent = '☰';
}));

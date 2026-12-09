const imageSource = value => /^(assets\/|https?:\/\/|data:image\/(?:png|jpeg|webp);base64,)/i.test(String(value || '')) ? value : '';

export function notebookMarkup() {
  return `<section class="photo-notebook" aria-label="Photo album"><div class="notebook-book" tabindex="0" aria-label="Photo album. Use left and right arrow keys to turn pages."><div class="notebook-spread" id="notebook-spread"></div></div><div class="notebook-controls"><button type="button" id="notebook-prev" class="notebook-button">Previous page</button><span id="notebook-count" role="status" aria-live="polite"></span><button type="button" id="notebook-next" class="notebook-button">Turn the page</button></div></section>`;
}

export function setupNotebook(data, esc) {
  const book = data.notebook || {title:'Photo album',pages:[]};
  const pages = book.pages || [];
  const total = pages.length + 1;
  const spread = document.querySelector('#notebook-spread');
  const frame = spread.closest('.notebook-book');
  let page = 0, busy = false;
  function render() {
    if (page === 0) {
      spread.innerHTML = `<div class="notebook-leaf notebook-cover"><h1>${esc(book.title)}</h1></div>`;
    } else {
      const entry = pages[page-1];
      const src = imageSource(entry.photo);
      const caption = [entry.title, entry.date, entry.caption].filter(Boolean).map(esc).join('<br>');
      spread.innerHTML = `<figure class="album-opening">
        <div class="notebook-leaf album-photo">
        ${src ? `<div class="album-print"><img src="${esc(src)}" alt="${esc(entry.alt || entry.title || 'Album photograph')}" decoding="async"></div>` : ''}
        </div>
        <figcaption class="notebook-leaf album-caption"><span>${caption}</span></figcaption>
      </figure>`;
      spread.querySelector('img')?.addEventListener('error', event => {const note=document.createElement('p');note.className='notebook-empty';note.textContent='This photograph is unavailable.';event.target.replaceWith(note);});
    }
    document.querySelector('#notebook-count').textContent = page === 0 ? 'Cover' : `Photo ${page} of ${pages.length}`;
    document.querySelector('#notebook-prev').disabled = page === 0;
    document.querySelector('#notebook-next').disabled = page === total - 1;
  }
  function turn(direction) {
    if (busy || page + direction < 0 || page + direction >= total) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {page+=direction;render();return;}
    busy=true;
    frame.classList.add(direction>0?'turn-forward':'turn-back');
    setTimeout(()=>{if(!spread.isConnected)return;page+=direction;render();frame.classList.remove('turn-forward','turn-back');busy=false;},220);
  }
  document.querySelector('#notebook-prev').onclick=()=>turn(-1);
  document.querySelector('#notebook-next').onclick=()=>turn(1);
  frame.addEventListener('keydown',event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();turn(event.key==='ArrowRight'?1:-1);}});
  let startX;
  frame.addEventListener('touchstart',event=>{startX=event.touches[0].clientX;},{passive:true});
  frame.addEventListener('touchend',event=>{const distance=event.changedTouches[0].clientX-startX;if(Math.abs(distance)>65)turn(distance<0?1:-1);startX=undefined;},{passive:true});
  render();
}

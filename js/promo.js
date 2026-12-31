/* Greeting pop-up: opens once per visit, stops by itself after the end date (Dhaka time). */
(function(){
  var END = Date.parse('2027-01-07T00:00:00+06:00'), KEY = 'opus-new-year-2027', IMG = '/assets/promo/new-year-2027-';
  if(Date.now() >= END || !window.HTMLDialogElement) return;
  try { if(sessionStorage.getItem(KEY)) return; } catch(e){}
  var im = new Image();
  im.alt = 'Happy New Year 2027 from Opus Communications. Let your ideas take flight.';
  im.width = im.height = 1254; im.sizes = '(max-width:700px) 92vw, 640px';
  im.onload = function(){ setTimeout(open, 500); };
  function open(){
    if(document.querySelector('dialog[open]')) return;
    var d = document.createElement('dialog'); d.className = 'promo'; d.setAttribute('aria-label', 'New Year greeting');
    var x = document.createElement('button'); x.type = 'button'; x.className = 'promo-x'; x.setAttribute('aria-label', 'Close');
    x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    d.append(im, x); document.body.appendChild(d); d.showModal();
    if(window.lenis) lenis.stop();
    try { sessionStorage.setItem(KEY, '1'); } catch(e){}
    var going = false;
    function close(){ if(going) return; going = true; d.classList.add('out'); setTimeout(function(){ d.close(); }, 260); }
    x.onclick = close;
    d.onclick = function(e){ if(e.target === d) close(); };
    d.addEventListener('cancel', function(e){ e.preventDefault(); close(); });
    d.addEventListener('close', function(){ d.remove(); if(window.lenis) lenis.start(); });
  }
  function load(){ im.srcset = IMG + '720.webp 720w, ' + IMG + '1254.webp 1254w'; im.src = IMG + '720.webp'; }
  if(document.readyState === 'complete') load(); else addEventListener('load', load);
})();

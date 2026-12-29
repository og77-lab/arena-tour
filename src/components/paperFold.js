/* ═══ paperFold ═══ Folding a newspaper, properly. The page on screen is cut into strips hinged to each other, so the
   sheet bends as it turns instead of squashing: bottom half up over the top (its back page comes round), right half over
   the left (the masthead ends up outside), one last press, and it's tossed away. Played backwards it opens the paper.
   Plain DOM and one clock: everything is a function of the time t, so forwards and backwards are the same drawing. */

var F1 = 0.62, G2 = 0.66, F2 = 1.12, T3 = 1.2, END = 1.62, STRIPS = 6, FLAPS = 4;
export var FOLD_MS = END * 1000;

function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
function el(parent, css, html) { var d = document.createElement("div"); d.style.cssText = css; if (html) d.innerHTML = html; if (parent) parent.appendChild(d); return d; }

var PAPER = "background:#f1e7cf;", ABS = "position:absolute;", D3 = "transform-style:preserve-3d;", HIDE = "backface-visibility:hidden;-webkit-backface-visibility:hidden;";
var SER = "font-family:'PT Serif',Georgia,serif;color:#2a211b;", BLACK = "font-family:'UnifrakturCook','Playfair Display',Georgia,serif;";

/* The back page: small columns of print, drawn rather than written */
function backPage(w, h) {
  var lines = "repeating-linear-gradient(180deg,rgba(42,33,27,0.34) 0 1.5px,transparent 1.5px 6px)", s = "";
  for (var c = 0; c < 3; c++) s += "<div style=\"" + ABS + "left:" + (5 + c * 31) + "%;width:28%;top:" + (c === 1 ? 46 : 20) + "%;bottom:6%;background:" + lines + "\"></div>";
  s += "<div style=\"" + ABS + "left:36%;width:28%;top:20%;height:22%;border:1.5px solid #2a211b;box-sizing:border-box;background:radial-gradient(rgba(42,33,27,0.4) 1px,transparent 1.4px) 0 0/4px 4px\"></div>";
  return "<div style=\"" + ABS + "inset:0;width:" + w + "px;height:" + h + "px;" + PAPER + SER + "\"><div style=\"" + ABS + "left:5%;right:5%;top:5%;padding-bottom:5px;border-bottom:3px double #2a211b;text-align:center;font-weight:700;font-size:20px\">Small Ads &amp; Notices</div>" + s + "</div>";
}
/* What ends up on the outside of the folded paper */
function cover(w, h, title) {
  var d = el(null, "");
  d.textContent = title || "";
  return "<div style=\"" + ABS + "inset:0;width:" + w + "px;height:" + h + "px;box-sizing:border-box;padding:16px 12px;overflow:hidden;" + PAPER + SER + "text-align:center\"><div style=\"" + BLACK + "font-weight:700;font-size:" + Math.round(w * 0.2) + "px;line-height:0.95\">The Daily Cluck</div>" +
    "<div style=\"border-top:3px double #2a211b;margin:9px 0;\"></div><div style=\"font-family:'Playfair Display',Georgia,serif;font-weight:900;font-size:" + Math.round(w * 0.115) + "px;line-height:1.08\">" + d.innerHTML + "</div>" +
    "<div style=\"margin-top:12px;height:200px;background:repeating-linear-gradient(180deg,rgba(42,33,27,0.34) 0 1.5px,transparent 1.5px 6px)\"></div></div>";
}

/* the part of the page between y and y+h, as a picture made of the page itself */
function slice(article, y, h, w) {
  var box = el(null, ABS + "left:0;top:0;width:" + w + "px;height:" + h + "px;overflow:hidden;" + PAPER);
  var page = article.cloneNode(false);
  page.style.cssText += ";position:absolute;left:0;top:" + (-y) + "px;margin:0;width:" + w + "px;max-width:none;height:" + article.offsetHeight + "px;box-sizing:border-box;transform:none;opacity:1;box-shadow:none;visibility:visible";
  Array.prototype.forEach.call(article.children, function (c) {
    if (c.offsetTop + c.offsetHeight < y - 20 || c.offsetTop > y + h + 20) return;
    var k = c.cloneNode(true); k.style.position = "absolute"; k.style.left = c.offsetLeft + "px"; k.style.top = c.offsetTop + "px"; k.style.width = c.offsetWidth + "px"; k.style.boxSizing = "border-box"; k.style.margin = "0";
    page.appendChild(k);
  });
  Array.prototype.forEach.call(page.querySelectorAll("img"), function (i) { i.loading = "eager"; i.decoding = "sync"; });
  box.appendChild(page); return box;
}

/* article: the page; scroller: the fixed box it scrolls in; o: { open, title, done }. Returns a function that ends it now
   (with true: just clear it off the screen, without done) */
export function runFold(article, scroller, o) {
  var top0 = article.offsetTop - scroller.scrollTop, y0 = Math.max(0, -top0), top = Math.max(0, top0);
  var W = article.offsetWidth, H = Math.min(scroller.clientHeight, top0 + article.offsetHeight) - top, h = H / 2, sh = h / STRIPS, hw = W / 2, fw = hw / FLAPS;
  var host = el(document.body, "position:fixed;inset:0;z-index:970;overflow:hidden;perspective:1500px;perspective-origin:50% 46%;cursor:pointer");
  var rig = el(host, ABS + D3 + "left:" + article.offsetLeft + "px;top:" + top + "px;width:" + W + "px;height:" + H + "px;will-change:transform");
  var shadow = el(rig, ABS + "left:0;top:0;width:" + W + "px;height:" + H + "px;background:rgba(20,10,0,0.5);filter:blur(16px);transform:translate3d(0,14px,-6px)");

  /* fold one: the top half lies still, the bottom half is a chain of strips hung from the crease */
  var A = el(rig, ABS + D3 + "inset:0"), still = slice(article, y0, h, W); A.appendChild(still);
  var cast = el(still, ABS + "inset:0;background:linear-gradient(180deg,rgba(30,18,6,0) 10%,rgba(30,18,6,0.55));opacity:0"), strips = [], at = A;
  for (var i = 0; i < STRIPS; i++) {
    var s = el(at, ABS + D3 + "left:0;top:" + (i ? sh : h) + "px;width:" + W + "px;height:" + sh + "px;transform-origin:50% 0");
    var f = slice(article, y0 + h + i * sh, sh + 0.7, W); f.style.cssText += HIDE; s.appendChild(f);
    var fs = el(f, ABS + "inset:0;background:#24140a;opacity:0");
    var b = el(s, ABS + HIDE + "left:0;top:0;width:" + W + "px;height:" + (sh + 0.7) + "px;overflow:hidden;transform:rotateX(180deg);" + PAPER), bi = el(b, ABS + "left:0;top:" + (-(h - (i + 1) * sh)) + "px;width:" + W + "px;height:" + h + "px", backPage(W, h));
    var bs = el(b, ABS + "inset:0;background:#24140a;opacity:0");
    strips.push({ e: s, f: fs, b: bs }); at = s; void bi;
  }

  /* fold two: what lies on top now is the back page; its right half swings over */
  var B = el(rig, ABS + D3 + "left:0;top:0;width:" + W + "px;height:" + h + "px;display:none");
  var left = el(B, ABS + "left:0;top:0;width:" + hw + "px;height:" + h + "px;overflow:hidden", backPage(W, h));
  var cast2 = el(left, ABS + "inset:0;background:linear-gradient(90deg,rgba(30,18,6,0) 10%,rgba(30,18,6,0.55));opacity:0"), flaps = []; at = B;
  for (i = 0; i < FLAPS; i++) {
    var p = el(at, ABS + D3 + "left:" + (i ? fw : hw) + "px;top:0;width:" + fw + "px;height:" + h + "px;transform-origin:0 50%");
    var pf = el(p, ABS + HIDE + "left:0;top:0;width:" + (fw + 0.7) + "px;height:" + h + "px;overflow:hidden"); el(pf, ABS + "left:" + (-(hw + i * fw)) + "px;top:0;width:" + W + "px;height:" + h + "px", backPage(W, h));
    var pfs = el(pf, ABS + "inset:0;background:#24140a;opacity:0");
    var pb = el(p, ABS + HIDE + "left:0;top:0;width:" + (fw + 0.7) + "px;height:" + h + "px;overflow:hidden;transform:rotateY(180deg)"); el(pb, ABS + "left:" + (-(hw - (i + 1) * fw)) + "px;top:0;width:" + hw + "px;height:" + h + "px", cover(hw, h, o.title));
    var pbs = el(pb, ABS + "inset:0;background:#24140a;opacity:0");
    flaps.push({ e: p, f: pfs, b: pbs }); at = p;
  }

  /* a chain turned by a in all, the free edge leading: the crease only closes at the end, and that's the bend */
  function chain(parts, axis, sign, t, max) {
    var k = ease(t), curl = Math.sin(Math.PI * k) * 74, all = k * max, hinge = Math.max(0, all - curl), step = (all - hinge) / (parts.length - 1), sum = 0;
    parts.forEach(function (q, n) {
      var a = n ? step : hinge; sum += a;
      q.e.style.transform = axis + "(" + (sign * a).toFixed(2) + "deg)";
      var lit = Math.sin(sum * Math.PI / 180);
      q.f.style.opacity = (0.5 * lit).toFixed(3); q.b.style.opacity = (0.1 + 0.34 * lit - 0.1 * clamp((sum - 150) / 30)).toFixed(3);
    });
  }
  function draw(t) {
    var a = clamp(t / F1), b = clamp((t - G2) / (F2 - G2)), c = clamp((t - T3) / (END - T3)), one = t < F1 + 0.02;
    A.style.display = one ? "" : "none"; B.style.display = one ? "none" : "";
    if (one) { chain(strips, "rotateX", 1, a, 179.6); cast.style.opacity = Math.sin(Math.PI * clamp(a * 1.1)).toFixed(3); }
    else { chain(flaps, "rotateY", -1, b, 179.4); cast2.style.opacity = Math.sin(Math.PI * clamp(b * 1.1)).toFixed(3); }
    var ea = ease(a), eb = ease(b), wide = 1 - 0.5 * clamp((eb - 0.4) / 0.6), tall = 1 - 0.5 * clamp((ea - 0.4) / 0.6);
    shadow.style.width = W * wide + "px"; shadow.style.height = H * tall + "px";
    /* pressed flat at each landing, then up and away */
    var press = 1 - 0.022 * Math.sin(Math.PI * clamp((t - F1 + 0.05) / 0.16)) - 0.03 * Math.sin(Math.PI * clamp((t - F2 + 0.05) / 0.16)), lift = Math.sin(Math.PI * Math.min(1, c * 2.2)) * 0.5, go = c * c * c;
    rig.style.transformOrigin = "50% " + (h / 2) + "px";
    rig.style.transform = "translate3d(" + (eb * W / 4 + go * W * 0.35).toFixed(1) + "px," + (ea * H / 4 - lift * 46 + go * (scroller.clientHeight * 1.1)).toFixed(1) + "px,0) rotateX(" + (10 * Math.sin(Math.PI * clamp(t / F2))).toFixed(2) + "deg) rotateZ(" + (-1.5 * ea - 3 * eb + go * 38).toFixed(2) + "deg) scale(" + (press - 0.06 * ea + lift * 0.08).toFixed(4) + ")";
  }

  var start = null, over = false, raf = 0, speed = o.open ? 1.35 : 1;
  function finish(quiet) { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(net); host.remove(); if (o.done && quiet !== true) o.done(); }
  function tick(now) {
    if (over) return; if (start == null) start = now;
    var t = (now - start) / 1000 * speed; if (t >= END) { finish(); return; }
    draw(o.open ? END - t : t); raf = requestAnimationFrame(tick);
  }
  var net = setTimeout(finish, FOLD_MS / speed + 900); /* if the screen sleeps halfway */
  host.onclick = function (e) { e.stopPropagation(); finish(); };
  draw(o.open ? END : 0); raf = requestAnimationFrame(tick);
  return finish;
}

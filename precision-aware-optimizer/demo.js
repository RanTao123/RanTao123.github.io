'use strict';

(() => {
  function init() {
    const get = id => document.getElementById(id);
    const controls = get('controls');
    const prev = get('prev'), next = get('next'), reset = get('reset');
    const stepView = get('step-count'), directView = get('naive');
    const masterView = get('master'), copyView = get('copy'), note = get('explanation');
    if (![controls, prev, next, reset, stepView, directView, masterView, copyView, note].every(Boolean)) return;

    // All weights in the example are in [1, 2), where the BF16 spacing
    // is 1/128. Chosen updates never hit a rounding midpoint.
    const roundBF16 = value => Math.round(value * 128) / 128;
    const delta = 0.0015;
    const limit = 8;
    let step = 0;
    const descriptions = [
      '两种写法从 1 出发。1 和下一个 BF16 值 1.0078125 之间有一段间隔，一次增加 0.0015 还不足以让模型权重跳到下一格。',
      '直接写回 BF16 会把约 1.0015 舍入到 1。FP32 主权重保留了这一步，模型的 BF16 副本暂时仍显示 1。',
      '主权重已经累计到约 1.0030，仍低于中点 1.00390625。副本写回 1，下一次更新仍从主权重继续。',
      '第三次更新后，主权重约为 1.0045，首次越过中点。BF16 副本变为 1.0078125。直接写回的一路每次都从 1 重新起算，仍停在 1。',
      '主权重继续增加到约 1.0060，最接近的 BF16 值仍为 1.0078125。',
      '主权重约为 1.0075，和 BF16 副本 1.0078125 已很接近。',
      '主权重约为 1.0090，已经越过 1.0078125，还没到下一段的中点 1.01171875，副本保持上一格。',
      '主权重约为 1.0105，副本仍写回 1.0078125。下一步会越过中点 1.01171875。',
      '八步之后，主权重约为 1.0120，BF16 副本第二次跳格，变为 1.015625。直接写回 BF16 的一路丢掉了八次小更新，仍停在 1。'
    ];

    const ruler = document.createElement('div');
    ruler.className = 'value-ruler';
    ruler.setAttribute('aria-hidden', 'true');
    const dots = [['直接存 BF16', '#926544'], ['FP32 主权重', '#315f8b'], ['BF16 副本', '#277567']].map(([label, color]) => {
      const name = document.createElement('span'), track = document.createElement('span'), dot = document.createElement('i');
      name.className = 'ruler-label'; name.textContent = label;
      track.className = 'ruler-track'; dot.className = 'ruler-dot';
      dot.style.setProperty('--dot', color);
      track.append(dot); ruler.append(name, track);
      return dot;
    });
    const scale = document.createElement('div');
    scale.className = 'ruler-axis';
    for (const position of [1, 1.0078125, 1.015625]) {
      const tick = document.createElement('span');
      tick.textContent = String(position);
      scale.append(tick);
    }
    ruler.append(scale);
    note.before(ruler);

    note.setAttribute('aria-live','polite');
    note.setAttribute('aria-atomic','true');
    function show(s) {
      step = Math.max(0, Math.min(limit, s));
      let direct = 1, master = 1;
      for (let i = 0; i < step; i++) {
        direct = roundBF16(Math.fround(direct + delta));
        master = Math.fround(master + delta);
      }
      const copy = roundBF16(master);
      const values = [direct, master, copy];
      stepView.textContent = String(step);
      [directView, masterView, copyView].forEach((node, i) => {
        node.textContent = i === 1 ? values[i].toFixed(4) : String(values[i]);
        dots[i].style.setProperty('--at', ((values[i] - 1) * 100 / 0.015625) + '%');
      });
      note.textContent = descriptions[step];
      prev.disabled = reset.disabled = step === 0;
      next.disabled = step === limit;
    }
    prev.addEventListener('click', () => show(step - 1));
    next.addEventListener('click', () => show(step + 1));
    reset.addEventListener('click', () => show(0));
    show(0);
    controls.hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();

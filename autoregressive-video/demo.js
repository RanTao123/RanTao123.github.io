const lab = document.querySelector('#block-demo');
const modes = lab.querySelectorAll('[data-mode]');
const blocks = lab.querySelectorAll('.state');
const veils = lab.querySelectorAll('.veils i');
const back = lab.querySelector('[data-action="back"]');
const next = lab.querySelector('[data-action="next"]');
const jump = lab.querySelector('[data-action="jump"]');
const stepsPerBlock = 3;
let mode = 'causal';
let step = 3;

function updateDemo() {
  const wholeClip = mode === 'joint';
  const limit = stepsPerBlock * (wholeClip ? 1 : blocks.length);
  const ready = wholeClip ? (step === limit ? blocks.length : 0) : Math.floor(step / stepsPerBlock);
  for (const [index, block] of blocks.entries()) {
    const depth = wholeClip ? step : Math.max(0, Math.min(stepsPerBlock, step - index * stepsPerBlock));
    const done = depth === stepsPerBlock;
    const status = done ? 'ready' : depth ? 'active' : 'pending';
    block.dataset.status = status;
    veils[index].style.opacity = String(1 - depth / stepsPerBlock);
    block.querySelector('span').textContent = done ? '已定稿' : depth ? '去噪 ' + depth + ' / 3' : '等待去噪';
  }
  for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  back.disabled = step === 0;
  next.disabled = step === limit;
  jump.textContent = step === limit ? '从头看' : '看完整三块';
  lab.querySelector('.step-count').textContent = step + ' / ' + limit;
  let note;
  if (step === 0) note = wholeClip ? '三块一起从噪声出发。' : '从路牌左侧的第一块开始。';
  else if (step === limit) note = '三块均已定稿，整段可以解码。';
  else if (wholeClip) note = '三块都在变化，开头也要等到最后一轮才定稿。';
  else if (ready) note = '前 ' + ready + ' 块可以交给解码器。下一块读取已定稿的历史继续生成。';
  else note = '第一块还在去噪，后面的两块尚未开始。';
  lab.querySelector('.explanation').textContent = '已定稿 ' + ready + ' / ' + blocks.length + ' 块。' + note;
}

for (const button of modes) {
  button.addEventListener('click', () => {
    if (mode === button.dataset.mode) return;
    mode = button.dataset.mode;
    step = 0;
    updateDemo();
  });
}
back.addEventListener('click', () => { step -= 1; updateDemo(); });
next.addEventListener('click', () => { step += 1; updateDemo(); });
jump.addEventListener('click', () => {
  const limit = stepsPerBlock * (mode === 'joint' ? 1 : blocks.length);
  step = step === limit ? 0 : limit;
  updateDemo();
});
for (const group of lab.querySelectorAll('.controls')) group.hidden = false;
updateDemo();

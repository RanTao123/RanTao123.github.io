'use strict';

const modes = {
  concat: ['专家 5', '新模型重新选择专家，重建 B 的 KV。', '专家 2', '拼接的记录为 B 保留了更新前的专家编号。', '只在训练时拼接，D 的前文就对不上。采样时 B 走了专家 5，训练时 B 走了专家 2。'],
  force: ['专家 2 · 重算', '引擎按旧编号分发，用新权重为 B 重建 KV。', '专家 2', '训练时也在这一层把 B 交给专家 2。', 'C 和 D 的前文在这一层都走专家 2。专家参数可以变化，所以新算出的 KV 未必等于旧 KV。'],
  keep: ['旧 KV · 直接读', '继续用旧模型经专家 2 留下的缓存，B 不再前向。', '专家 2', '训练端回放当初生成这份缓存时用的专家编号。', '两段的专家编号都能对齐。采 D 用的是旧模型留下的 KV，续写部分已经在用新权重。']
};
const switcher = document.getElementById('switcher');
const fields = ['resume-title', 'resume-body', 'train-title', 'train-body', 'verdict'].map(id => document.getElementById(id));
function render(value) {
  if (!Object.hasOwn(modes, value)) return;
  fields.forEach((node, index) => { node.textContent = modes[value][index]; });
  document.getElementById('comparison').dataset.mode = value;
}
switcher.addEventListener('change', e => render(e.target.value));
render(switcher.querySelector(':checked').value);
switcher.hidden = false;

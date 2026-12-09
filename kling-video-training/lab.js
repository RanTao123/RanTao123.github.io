(() => {
  const lab = document.getElementById('sync-lab');
  if (!lab) return;

  const scenarios = {
    skew: {
      // Each stage lists the compute times on A and B, then their exposed transfer times.
      stages: [{compute: [9, 3], transfer: [0, 0]}, {compute: [3, 9], transfer: [0, 0]}],
      explanation: '第一段 A 算 9 ms，B 算 3 ms 后等 A。第二段 B 算 9 ms，A 算 3 ms 后等 B。'
    },
    even: {
      stages: [{compute: [6, 6], transfer: [0, 0]}, {compute: [6, 6], transfer: [0, 0]}],
      explanation: '每段两张卡都算 6 ms，同时到达同步点。'
    },
    transfer: {
      stages: [{compute: [6, 6], transfer: [8, 0]}, {compute: [6, 6], transfer: [0, 0]}],
      explanation: '第一段两张卡都算 6 ms，随后 A 还需 8 ms 跨机传输，B 等 8 ms。第二段两张卡都算 6 ms。'
    }
  };
  const select = lab.querySelector('#sync-mode');
  const tracks = lab.querySelectorAll('.sync-track');
  const timeRange = 20;

  function appendSegment(track, role, duration) {
    if (!duration) return;
    const segment = document.createElement('span');
    segment.className = 'sync-segment sync-' + role;
    segment.style.width = (duration / timeRange * 100) + '%';
    segment.textContent = String(duration);
    track.appendChild(segment);
  }

  function draw() {
    const {stages, explanation} = scenarios[select.value];
    tracks.forEach(track => track.replaceChildren());
    const durations = stages.map(({compute, transfer}) => {
      const elapsed = compute.map((time, rank) => time + transfer[rank]);
      const end = Math.max(...elapsed);
      tracks.forEach((track, rank) => {
        appendSegment(track, 'compute', compute[rank]);
        appendSegment(track, 'transfer', transfer[rank]);
        appendSegment(track, 'wait', end - elapsed[rank]);
      });
      return end;
    });
    lab.style.setProperty('--sync-boundary', (durations[0] / timeRange * 100) + '%');
    const total = durations[0] + durations[1];
    lab.querySelector('.sync-summary').textContent = explanation + '整步耗时 ' + durations[0] + ' + ' + durations[1] + ' = ' + total + ' ms。';
  }

  select.addEventListener('change', draw);
  draw();
  lab.querySelector('.sync-controls').hidden = false;
  lab.querySelector('.sync-plot').hidden = false;
})();

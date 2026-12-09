(() => {
  const lab = document.getElementById('window-lab');
  if (!lab) return;

  const totalSelect = lab.querySelector('#lab-total');
  const windowSelect = lab.querySelector('#lab-window');
  const mibPerBatch = 8;
  const axisMaxMiB = 8 * 1024;

  function memorySize(mib) {
    return mib < 1024 ? mib + ' MiB' : (mib / 1024) + ' GiB';
  }

  function update() {
    const total = Number(totalSelect.value);
    const windowSize = Number(windowSelect.value);
    const windows = Math.ceil(total / windowSize);
    const perWindow = Math.min(total, windowSize);
    const wholeMiB = total * mibPerBatch;
    const windowMiB = perWindow * mibPerBatch;
    lab.querySelector('#lab-whole-size').textContent = total + ' 份 × 8 MiB = ' + memorySize(wholeMiB);
    lab.querySelector('#lab-window-size').textContent = perWindow + ' 份 × 8 MiB = ' + memorySize(windowMiB);
    lab.querySelector('.lab-whole').style.width = (100 * wholeMiB / axisMaxMiB) + '%';
    lab.querySelector('.lab-bounded').style.width = (100 * windowMiB / axisMaxMiB) + '%';
    lab.querySelector('#lab-outcome').textContent = windows === 1
      ? total + ' 个微批正好装满一个窗口，两条队列的峰值相同。'
      : total + ' 个微批分 ' + windows + ' 个窗口跑。每窗结束就清空队列，下一窗复用这 ' + memorySize(windowMiB) + '。';
  }

  totalSelect.addEventListener('change', update);
  windowSelect.addEventListener('change', update);
  update();
  lab.querySelector('.lab-controls').hidden = false;
})();

import { calculateUtilization } from './utilization-math.js';

const lab = document.getElementById('creditLab');
if (lab) {
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const controls = ['labBalance', 'labLimit', 'labAdded'].map(id => document.getElementById(id));
  const render = () => {
    if (controls.some(control => !control)) return;
    const values = controls.map(control => Number(control.value));
    controls.forEach(control => {
      const output = document.getElementById(control.id + 'Value');
      if (output) output.textContent = money.format(Number(control.value));
    });
    const result = calculateUtilization(...values);
    const current = document.getElementById('labCurrent');
    const projected = document.getElementById('labProjected');
    if (!current || !projected) return;
    current.textContent = result ? result.current.toFixed(1) + '%' : '—';
    projected.textContent = result ? result.projected.toFixed(1) + '%' : '—';
    for (const [id, value] of [['labCurrentMeter', result?.current], ['labProjectedMeter', result?.projected]]) {
      const meter = document.getElementById(id);
      if (meter) meter.value = Math.min(100, value ?? 0);
    }
  };
  controls.forEach(control => control?.addEventListener('input', render));
  render();
}

const checklist = document.getElementById('buyerChecklist');
if (checklist) {
  const inputs = [...checklist.querySelectorAll('input[type="checkbox"]')];
  const progress = document.getElementById('buyerProgress');
  const render = () => {
    const completed = inputs.filter(input => input.checked).length;
    if (progress) progress.textContent = `${completed} of ${inputs.length} reviewed`;
  };
  inputs.forEach(input => input.addEventListener('change', render));
  render();
}
// TRIMP Load Calculator
// Implements Banister TRIMP, Edwards TRIMP, and session-RPE (Foster) load models,
// plus rolling 7-day (acute) / 28-day (chronic) Acute:Chronic Workload Ratio (ACWR).
//
// References:
//  Banister EW et al. (1975) - exponential HR-weighted TRIMP
//  Edwards S (1993) - HR-zone-weighted summed TRIMP
//  Foster C et al. (2001) J Strength Cond Res - session-RPE method
//  Gabbett TJ (2016) Br J Sports Med - ACWR "sweet spot" 0.8-1.3, high risk > 1.5

const EDWARDS_ZONE_WEIGHTS = [1, 2, 3, 4, 5]; // zones 50-60% .. 90-100% HRmax

function banisterTrimp(durationMin, avgHR, hrRest, hrMax, sex) {
  const hrr = (avgHR - hrRest) / (hrMax - hrRest);
  const y = sex === 'female' ? 1.67 : 1.92;
  return durationMin * hrr * 0.64 * Math.exp(y * hrr);
}

function edwardsTrimp(zoneMinutes) {
  return zoneMinutes.reduce((sum, mins, i) => sum + mins * EDWARDS_ZONE_WEIGHTS[i], 0);
}

function sessionRpeTrimp(durationMin, rpe) {
  return durationMin * rpe;
}

function parseLog(raw, method) {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(',').map((p) => p.trim());
      const [date, duration, ...rest] = parts;
      return { date, duration: Number(duration), rest };
    });
}

function computeLoads(entries, method, hrRest, hrMax, sex) {
  return entries.map((e) => {
    let load;
    if (method === 'banister') {
      load = banisterTrimp(e.duration, Number(e.rest[0]), hrRest, hrMax, sex);
    } else if (method === 'edwards') {
      const zones = (e.rest[0] || '').split(';').map(Number);
      load = edwardsTrimp(zones);
    } else {
      load = sessionRpeTrimp(e.duration, Number(e.rest[0]));
    }
    return { date: e.date, load: Math.round(load * 10) / 10 };
  });
}

function rollingAverage(values, windowSize, index) {
  const start = Math.max(0, index - windowSize + 1);
  const slice = values.slice(start, index + 1);
  return slice.reduce((a, b) => a + b, 0) / slice.length;
}

function classifyAcwr(acwr) {
  if (acwr === null || Number.isNaN(acwr)) return { label: '—', cls: '' };
  if (acwr >= 0.8 && acwr <= 1.3) return { label: 'sweet spot', cls: 'zone-sweet' };
  if (acwr > 1.5) return { label: 'high risk', cls: 'zone-danger' };
  return { label: 'caution', cls: 'zone-caution' };
}

function render(results) {
  const tbody = document.querySelector('#resultsTable tbody');
  tbody.innerHTML = '';
  const loads = results.map((r) => r.load);

  let totalLoad = 0;
  results.forEach((r, i) => {
    const acute = rollingAverage(loads, 7, i);
    const chronic = i >= 6 ? rollingAverage(loads, 28, i) : null;
    const acwr = chronic ? acute / chronic : null;
    const zone = classifyAcwr(acwr);
    totalLoad += r.load;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${r.date}</td>
      <td>${r.load}</td>
      <td>${acute.toFixed(1)}</td>
      <td>${chronic ? chronic.toFixed(1) : '—'}</td>
      <td>${acwr ? acwr.toFixed(2) : '—'}</td>
      <td class="${zone.cls}">${zone.label}</td>
    `;
    tbody.appendChild(tr);
  });

  const last = results[results.length - 1];
  const lastLoads = loads;
  const lastAcute = rollingAverage(lastLoads, 7, results.length - 1);
  const lastChronic = results.length >= 7 ? rollingAverage(lastLoads, 28, results.length - 1) : null;
  const lastAcwr = lastChronic ? lastAcute / lastChronic : null;
  const zone = classifyAcwr(lastAcwr);

  document.getElementById('summary').innerHTML = `
    <div class="stat"><span>Total load</span><strong>${Math.round(totalLoad)}</strong></div>
    <div class="stat"><span>Sessions</span><strong>${results.length}</strong></div>
    <div class="stat"><span>Current ACWR</span><strong class="${zone.cls}">${lastAcwr ? lastAcwr.toFixed(2) : '—'}</strong></div>
    <div class="stat"><span>Risk zone</span><strong class="${zone.cls}">${zone.label}</strong></div>
  `;
}

document.getElementById('calcBtn').addEventListener('click', () => {
  const method = document.querySelector('input[name="method"]:checked').value;
  const hrRest = Number(document.getElementById('hrRest').value);
  const hrMax = Number(document.getElementById('hrMax').value);
  const sex = document.getElementById('sex').value;
  const raw = document.getElementById('log').value;

  const entries = parseLog(raw, method);
  const results = computeLoads(entries, method, hrRest, hrMax, sex);
  render(results);
});

// Run once on load with the default example data
document.getElementById('calcBtn').click();

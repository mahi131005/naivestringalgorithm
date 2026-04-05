 let animationSpeed = 800;
    let isRunning = false;
    let stopFlag = false;

    function setSpeed(ms) {
      animationSpeed = ms;
      document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
      const map = { 800: 'btn-slow', 400: 'btn-med', 150: 'btn-fast' };
      document.getElementById(map[ms])?.classList.add('active');
    }

    function sleep(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    }

    function buildDisplay(text, pattern) {
      // Index labels
      const indexLabels = document.getElementById('indexLabels');
      indexLabels.innerHTML = '';
      for (let i = 0; i < text.length; i++) {
        const lbl = document.createElement('div');
        lbl.className = 'char-box index-label';
        lbl.textContent = i;
        indexLabels.appendChild(lbl);
      }

      // Text boxes
      const textDisplay = document.getElementById('textDisplay');
      textDisplay.innerHTML = '';
      for (let i = 0; i < text.length; i++) {
        const box = document.createElement('div');
        box.className = 'char-box';
        box.id = `t-${i}`;
        box.textContent = text[i];
        textDisplay.appendChild(box);
      }

      // Pattern boxes
      const patternDisplay = document.getElementById('patternDisplay');
      patternDisplay.innerHTML = '';
      for (let i = 0; i < pattern.length; i++) {
        const box = document.createElement('div');
        box.className = 'pattern-box';
        box.id = `p-${i}`;
        box.textContent = pattern[i];
        patternDisplay.appendChild(box);
      }
    }

    function resetDisplay(text) {
      for (let i = 0; i < text.length; i++) {
        const box = document.getElementById(`t-${i}`);
        if (box) box.className = 'char-box';
      }
    }

    function resetPatternDisplay(pattern) {
      for (let i = 0; i < pattern.length; i++) {
        const box = document.getElementById(`p-${i}`);
        if (box) box.className = 'pattern-box';
      }
    }

    function setTextClass(i, cls) {
      const box = document.getElementById(`t-${i}`);
      if (box) box.className = `char-box ${cls}`;
    }

    function setPatternClass(i, cls) {
      const box = document.getElementById(`p-${i}`);
      if (box) box.className = `pattern-box ${cls}`;
    }

    function updateStep(html) {
      document.getElementById('stepInfo').innerHTML = `<p class="text-sm text-slate-200">${html}</p>`;
    }

    function addLog(message, type = 'info') {
      const container = document.getElementById('logContainer');
      if (container.querySelector('.italic')) container.innerHTML = '';

      const colors = {
        info: 'text-slate-300',
        match: 'text-green-400',
        mismatch: 'text-red-400',
        found: 'text-indigo-400 font-bold',
        done: 'text-yellow-400 font-bold'
      };

      const icons = {
        info: '🔄',
        match: '✅',
        mismatch: '❌',
        found: '🎯',
        done: '🏁'
      };

      const entry = document.createElement('div');
      entry.className = `log-entry text-xs ${colors[type]} py-0.5`;
      entry.textContent = `${icons[type]} ${message}`;
      container.prepend(entry);
    }

    function updateStats(comp, matches, mismatches) {
      document.getElementById('compCount').textContent = comp;
      document.getElementById('matchCount').textContent = matches;
      document.getElementById('mismatchCount').textContent = mismatches;
    }

    async function startSimulation() {
      if (isRunning) return;

      const text = document.getElementById('textInput').value.trim().toUpperCase();
      const pattern = document.getElementById('patternInput').value.trim().toUpperCase();

      if (!text || !pattern) {
        alert('Please enter both text and pattern!');
        return;
      }

      if (pattern.length > text.length) {
        alert('Pattern cannot be longer than the text!');
        return;
      }

      isRunning = true;
      stopFlag = false;
      document.getElementById('startBtn').disabled = true;
      document.getElementById('startBtn').classList.add('opacity-50');

      // Reset log and stats
      document.getElementById('logContainer').innerHTML = '<p class="text-slate-500 italic text-sm">Log will appear here...</p>';
      updateStats(0, 0, 0);

      buildDisplay(text, pattern);

      let comparisons = 0;
      let matchesFound = 0;
      let mismatches = 0;
      const foundPositions = [];

      const n = text.length;
      const m = pattern.length;

      addLog(`Starting search | Text length: ${n}, Pattern length: ${m}`, 'info');
      await sleep(animationSpeed);

      for (let i = 0; i <= n - m && !stopFlag; i++) {
        resetDisplay(text);
        resetPatternDisplay(pattern);
        
        // Highlight previously found positions
        for (const pos of foundPositions) {
          for (let k = 0; k < m; k++) setTextClass(pos + k, 'found');
        }

        updateStep(`<span class="text-yellow-300 font-bold">Shifting pattern</span> — Aligning pattern at text index <span class="text-indigo-300 font-bold">i = ${i}</span>`);
        addLog(`Shift i=${i}: Aligning pattern at position ${i}`, 'info');
        await sleep(animationSpeed);

        let j = 0;
        let matched = true;

        for (; j < m && !stopFlag; j++) {
          const ti = i + j;

          // Highlight current
          setTextClass(ti, 'comparing');
          setPatternClass(j, 'active');

          updateStep(
            `Comparing <span class="text-yellow-300 font-bold">Text[${ti}] = '${text[ti]}'</span> with <span class="text-indigo-300 font-bold">Pattern[${j}] = '${pattern[j]}'</span>`
          );

          await sleep(animationSpeed);
          comparisons++;

          if (text[ti] === pattern[j]) {
            setTextClass(ti, 'match');
            setPatternClass(j, 'match');
            addLog(`Text[${ti}]='${text[ti]}' == Pattern[${j}]='${pattern[j]}' → Match`, 'match');
            updateStep(
              `<span class="text-green-400 font-bold">✅ Match!</span> Text[${ti}] = '${text[ti]}' == Pattern[${j}] = '${pattern[j]}'`
            );
          } else {
            setTextClass(ti, 'mismatch');
            setPatternClass(j, 'mismatch');
            mismatches++;
            matched = false;
            addLog(`Text[${ti}]='${text[ti]}' != Pattern[${j}]='${pattern[j]}' → Mismatch`, 'mismatch');
            updateStep(
              `<span class="text-red-400 font-bold">❌ Mismatch!</span> Text[${ti}] = '${text[ti]}' != Pattern[${j}] = '${pattern[j]}' — Shifting...`
            );
            updateStats(comparisons, matchesFound, mismatches);
            await sleep(animationSpeed);
            break;
          }

          updateStats(comparisons, matchesFound, mismatches);
          await sleep(animationSpeed);
        }

        if (matched && j === m) {
          matchesFound++;
          foundPositions.push(i);

          for (let k = 0; k < m; k++) {
            setTextClass(i + k, 'found');
            setPatternClass(k, 'found');
          }

          addLog(`🎯 Pattern FOUND at index ${i}`, 'found');
          updateStep(
            `<span class="text-indigo-300 font-bold text-base">🎯 Pattern Found!</span> Pattern matches at index <span class="text-indigo-400 font-bold">${i}</span> to ${i + m - 1}`
          );
          updateStats(comparisons, matchesFound, mismatches);
          await sleep(animationSpeed * 1.5);
        }
      }

      if (!stopFlag) {
        if (matchesFound === 0) {
          updateStep(`<span class="text-red-400 font-bold">🏁 Done!</span> Pattern not found in the text.`);
          addLog(`Search complete. Pattern NOT found.`, 'done');
        } else {
          updateStep(`<span class="text-yellow-300 font-bold text-base">🏁 Search Complete!</span> Pattern found <span class="text-green-400 font-bold">${matchesFound}</span> time(s) at positions: <span class="text-indigo-300 font-bold">[${foundPositions.join(', ')}]</span>`);
          addLog(`Search complete. Found ${matchesFound} match(es) at: [${foundPositions.join(', ')}]`, 'done');
        }
      }

      isRunning = false;
      document.getElementById('startBtn').disabled = false;
      document.getElementById('startBtn').classList.remove('opacity-50');
    }

    function resetSimulation() {
      stopFlag = true;
      isRunning = false;
      document.getElementById('startBtn').disabled = false;
      document.getElementById('startBtn').classList.remove('opacity-50');

      document.getElementById('textDisplay').innerHTML = '';
      document.getElementById('patternDisplay').innerHTML = '';
      document.getElementById('indexLabels').innerHTML = '';
      document.getElementById('stepInfo').innerHTML = `<p class="text-slate-400 text-sm italic">Press <span class="text-indigo-400 font-bold">Start</span> to begin the simulation...</p>`;
      document.getElementById('logContainer').innerHTML = '<p class="text-slate-500 italic text-sm">Log will appear here...</p>';
      updateStats(0, 0, 0);
    }
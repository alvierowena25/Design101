/* =========================================
   DESIGN101 - LAYOUT & GRID PLAYGROUND
   ========================================= */
document.addEventListener('DOMContentLoaded', () => {
  const byId = (id) => document.getElementById(id);

  const layoutCanvas = byId('layoutCanvas');
  const toggleGuidesBtn = byId('toggleGuidesBtn');
  const colCountSelect = byId('colCountSelect');
  const gapSlider = byId('gapSlider');
  const gapVal = byId('gapVal');
  const padControl = byId('padControl');
  const alignControl = byId('alignControl');
  const resetGrid = byId('resetGrid');

  toggleGuidesBtn?.addEventListener('click', () => {
    layoutCanvas?.classList.toggle('show-guides');
    window.Design101?.pipSay?.('Toggled grid guides!');
  });

  colCountSelect?.addEventListener('change', () => {
    if (layoutCanvas) {
      layoutCanvas.style.gridTemplateColumns = `repeat(${colCountSelect.value}, 1fr)`;
    }
  });

  gapSlider?.addEventListener('input', () => {
    if (gapVal) {
      gapVal.textContent = gapSlider.value;
    }
    if (layoutCanvas) {
      layoutCanvas.style.gap = `${gapSlider.value}px`;
    }
  });

  padControl?.addEventListener('input', (e) => {
    if (layoutCanvas) {
      layoutCanvas.style.padding = `${e.target.value}px`;
    }
  });

  alignControl?.addEventListener('change', (e) => {
    const justifyMap = {
      left: 'flex-start',
      center: 'center',
      right: 'flex-end'
    };
    layoutCanvas?.querySelectorAll('.grid-item').forEach((item) => {
      item.style.textAlign = e.target.value;
      item.style.justifyContent = justifyMap[e.target.value] || 'center';
    });
  });

  resetGrid?.addEventListener('click', () => {
    if (colCountSelect) colCountSelect.value = '3';
    if (gapSlider) gapSlider.value = '16';
    if (padControl) padControl.value = '16';
    if (alignControl) alignControl.value = 'center';

    [colCountSelect, gapSlider, padControl, alignControl].forEach((ctrl) => {
      if (!ctrl) return;
      ctrl.dispatchEvent(new Event(ctrl.type === 'range' ? 'input' : 'change'));
    });

    layoutCanvas?.classList.add('show-guides');
  });

  /* =========================================
     DEVICE RESPONSIVE PREVIEW
     ========================================= */
  const deviceConfigs = {
    desktop: { cols: 3, maxWidth: '100%' },
    tablet: { cols: 2, maxWidth: '480px' },
    mobile: { cols: 1, maxWidth: '260px' }
  };

  document.querySelectorAll('[data-device]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const device = btn.dataset.device;
      const cfg = deviceConfigs[device];
      if (!cfg) return;

      const preview = byId('devicePreview');
      const grid = byId('deviceGrid');
      const note = byId('deviceNote');

      if (preview) preview.style.maxWidth = cfg.maxWidth;
      if (grid) grid.style.gridTemplateColumns = `repeat(${cfg.cols}, minmax(0, 1fr))`;
      if (note) note.textContent = `${device}: ${cfg.cols} column(s).`;
    });
  });

  /* =========================================
     POSTER FIX CHECKLIST
     ========================================= */
  const fixes = [...document.querySelectorAll('[data-fix]')];
  const fixPoster = byId('fixPoster');
  const fixScore = byId('fixScore');
  const resetFix = byId('resetFix');

  function updateFix() {
    fixes.forEach((checkbox) => {
      fixPoster?.classList.toggle(checkbox.dataset.fix, checkbox.checked);
    });

    const appliedCount = fixes.filter((checkbox) => checkbox.checked).length;
    if (fixScore) {
      fixScore.textContent =
        appliedCount === fixes.length && fixes.length > 0
          ? 'Excellent! All improvements applied.'
          : `${appliedCount} of ${fixes.length} improvements applied.`;
    }
  }

  fixes.forEach((checkbox) => checkbox.addEventListener('change', updateFix));
  resetFix?.addEventListener('click', () => {
    fixes.forEach((checkbox) => {
      checkbox.checked = false;
    });
    updateFix();
  });

  if (fixes.length > 0) {
    updateFix();
  }
});

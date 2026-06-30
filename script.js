(function () {
  var TIMEOUT_MS = 5000;
  var SPINNER_COLOR = '#414bf9';
  var startTime = Date.now();

  function injectSpinner(wrapper) {
    if (!document.getElementById('zi-spin-style')) {
      var s = document.createElement('style');
      s.id = 'zi-spin-style';
      s.textContent = '@keyframes zi-spin { to { transform: rotate(360deg); } }';
      document.head.appendChild(s);
    }
    wrapper.style.position = 'relative';
    wrapper.style.overflow = 'hidden';

    var overlay = document.createElement('div');
    overlay.id = 'zi-form-overlay';
    overlay.setAttribute('style',
      'position:absolute !important;' +
      'top:0 !important; left:0 !important; right:0 !important; bottom:0 !important;' +
      'display:flex !important; flex-direction:column !important;' +
      'align-items:center !important; justify-content:center !important;' +
      'background:rgba(255,255,255,0.95) !important;' +
      'z-index:99999 !important;' +
      'border-radius:8px !important;' +
      'gap:12px !important;' +
      'opacity:1 !important;' +
      'visibility:visible !important;'
    );
    overlay.innerHTML =
      '<div style="width:40px;height:40px;border:3px solid #e0e0e0;border-top-color:' + SPINNER_COLOR + ';border-radius:50%;animation:zi-spin 0.75s linear infinite"></div>' +
      '<span style="font-size:13px;color:#888;font-family:sans-serif">Loading form...</span>';

    wrapper.appendChild(overlay);
  }

  function removeSpinner(wrapper) {
    var overlay = wrapper.querySelector('#zi-form-overlay');
    if (overlay) {
      overlay.style.transition = 'opacity 0.3s ease';
      overlay.style.opacity = '0';
      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 300);
    }
    wrapper.style.setProperty('opacity', '1', 'important');
  }

  function waitForZIMapped(formEl, wrapper) {
    var start = Date.now();
    function check() {
      if (formEl.hasAttribute('data-zi-mapped-form')) {
        removeSpinner(wrapper);
        return;
      }
      if (Date.now() - start >= TIMEOUT_MS) {
        removeSpinner(wrapper);
        return;
      }
      setTimeout(check, 100);
    }
    check();
  }

  function init() {
    if (typeof window.MktoForms2 === 'undefined') {
      if (Date.now() - startTime < TIMEOUT_MS) setTimeout(init, 100);
      return;
    }
    window.MktoForms2.whenRendered(function (form) {
      var formEl = form.getFormElem()[0];
      var wrapper = formEl.closest('.marketoform_wrapper');
      if (!wrapper) return;

      // Skip entirely if the form contains a <select> element
      if (wrapper.querySelector('select')) return;

      wrapper.style.setProperty('opacity', '0', 'important');
      injectSpinner(wrapper);
      waitForZIMapped(formEl, wrapper);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

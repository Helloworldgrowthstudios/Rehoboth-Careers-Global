document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Toggle
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Hero Curiosity Company Spotlight Rotation (respects prefers-reduced-motion)
  const rotatingCompany = document.getElementById('rotatingCompany');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (rotatingCompany && !prefersReducedMotion) {
    const phrases = [
      'Google, KPMG, Deloitte, Moniepoint...',
      'Google, Microsoft, or Apple...',
      'KPMG, Deloitte, or Moniepoint...'
    ];
    let idx = 0;

    setInterval(() => {
      idx = (idx + 1) % phrases.length;
      rotatingCompany.classList.add('fading');
      setTimeout(() => {
        rotatingCompany.textContent = phrases[idx];
        rotatingCompany.classList.remove('fading');
      }, 240);
    }, 3600);
  }

  // 3. SIWES / IT Career Launchpad Track Switcher
  const TRACK_DETAILS = {
    siwes: {
      label: 'Track Focus: SIWES & Industrial Training',
      title: 'Make Your SIWES Placement Count',
      description:
        'Move beyond random placements. We help university and polytechnic students identify structured organizations, prepare application packages early, and document real impact during their IT period.'
    },
    tech: {
      label: 'Track Focus: Global & Local Tech Internships',
      title: 'Target Top Tech & Consulting Teams',
      description:
        'Aiming for Google, KPMG, Deloitte, Moniepoint, Microsoft, or high-growth startups? Sharpen your CV, build recruiter-ready LinkedIn visibility, and prepare for technical and behavioural interviews.'
    },
    graduate: {
      label: 'Track Focus: Early Career & Graduate Roles',
      title: 'Turn Internship Momentum Into Full-Time Offers',
      description:
        'Bridge the gap between campus and full-time employment with clear guidance, portfolio positioning, and structured career path planning.'
    }
  };

  const trackTabs = document.querySelectorAll('.track-tab');
  const trackPanel = document.getElementById('trackPanel');

  if (trackTabs.length && trackPanel) {
    trackTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.track;
        const data = TRACK_DETAILS[key];
        if (!data) return;

        trackTabs.forEach((item) => {
          const active = item === tab;
          item.classList.toggle('active', active);
          item.setAttribute('aria-selected', String(active));
        });

        const labelEl = trackPanel.querySelector('.track-label');
        const titleEl = trackPanel.querySelector('h3');
        const descEl = trackPanel.querySelector('p');

        if (labelEl) labelEl.textContent = data.label;
        if (titleEl) titleEl.textContent = data.title;
        if (descEl) descEl.textContent = data.description;
      });
    });
  }

  // 4. Interactive Internship Application Checklist
  const STORAGE_KEY = 'rcg_checklist_v1';
  const checkInputs = Array.from(document.querySelectorAll('.check-input'));
  const progressPercent = document.getElementById('progressPercent');
  const progressFill = document.getElementById('progressFill');
  const readinessMessage = document.getElementById('readinessMessage');
  const resetChecklistBtn = document.getElementById('resetChecklistBtn');
  const downloadChecklistBtn = document.getElementById('downloadChecklistBtn');

  function loadChecklistState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveChecklistState(states) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(states));
    } catch {
      // Ignore storage errors in private browsing modes
    }
  }

  function updateChecklistUI() {
    const total = checkInputs.length;
    if (!total) return;

    const states = checkInputs.map((input) => {
      const row = input.closest('.check-row');
      if (row) {
        row.classList.toggle('checked', input.checked);
      }
      return input.checked;
    });

    const completed = states.filter(Boolean).length;
    const pct = Math.round((completed / total) * 100);

    if (progressPercent) progressPercent.textContent = `${pct}% Ready`;
    if (progressFill) progressFill.style.width = `${pct}%`;

    if (readinessMessage) {
      if (completed === 0) {
        readinessMessage.textContent =
          'Tick each step as you prepare, or open/download the checklist to keep offline.';
      } else if (completed < total) {
        readinessMessage.textContent =
          `Great progress — ${completed} of ${total} steps completed. Keep going!`;
      } else {
        readinessMessage.textContent =
          '100% Ready! You are prepared to apply with confidence.';
      }
    }

    saveChecklistState(states);
  }

  if (checkInputs.length) {
    const savedStates = loadChecklistState();
    checkInputs.forEach((input, idx) => {
      if (typeof savedStates[idx] === 'boolean') {
        input.checked = savedStates[idx];
      }
      input.addEventListener('change', updateChecklistUI);
    });
    updateChecklistUI();
  }

  if (resetChecklistBtn) {
    resetChecklistBtn.addEventListener('click', () => {
      checkInputs.forEach((input) => {
        input.checked = false;
      });
      updateChecklistUI();
    });
  }

  if (downloadChecklistBtn) {
    downloadChecklistBtn.addEventListener('click', () => {
      const checklistText = [
        'REHOBOTH CAREERS GLOBAL — FREE INTERNSHIP APPLICATION CHECKLIST',
        'Tagline: Making Room for Career Possibilities.',
        '================================================================',
        '',
        '[ ] 1. PREPARE A STANDOUT CV',
        '    - Keep it clean, 1 page (for students/early career), ATS-friendly',
        '    - Lead bullets with action verbs and measurable results',
        '    - Highlight academic, SIWES, volunteer, or personal projects',
        '',
        '[ ] 2. WRITE A STRONG COVER LETTER',
        '    - Tailor each letter to the target company (e.g., Google, KPMG, Deloitte, Moniepoint)',
        '    - Connect your skills and coursework to the exact role requirements',
        '    - Keep it concise: Hook, Evidence, Alignment, Strong Close',
        '',
        '[ ] 3. OPTIMISE YOUR LINKEDIN PROFILE',
        '    - Clear headline stating your target role/track (e.g., CS Student | Aspiring Software Intern)',
        '    - Compelling About section and featured links to GitHub/portfolio/projects',
        '    - Custom LinkedIn URL and consistent skills matching your CV',
        '',
        '[ ] 4. GATHER SIWES / APPLICATION DOCUMENTS',
        '    - Official SIWES / Industrial Training letter (where applicable)',
        '    - Academic summary / transcript and portfolio links ready in PDF/cloud',
        '',
        '[ ] 5. APPLY WITH CONFIDENCE',
        '    - Apply early before deadlines close',
        '    - Track every submission, deadline, and recruiter contact',
        '    - Prepare 3-5 STAR stories for behavioral interviews',
        '',
        'Your Time Starts Now. — Rehoboth Careers Global'
      ].join('\n');

      const blob = new Blob([checklistText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Rehoboth-Careers-Global-Internship-Checklist.txt';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

  // 5. Flyer Lightbox Modal
  const flyerLightbox = document.getElementById('flyerLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');

  function closeLightbox() {
    if (!flyerLightbox) return;
    flyerLightbox.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.flyer-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!flyerLightbox || !lightboxImg || !lightboxCaption) return;
      lightboxImg.src = trigger.dataset.flyer || '';
      lightboxImg.alt = trigger.dataset.caption || 'Program highlight';
      lightboxCaption.textContent = trigger.dataset.caption || '';
      flyerLightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (lightboxClose) lightboxClose.focus();
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && flyerLightbox && !flyerLightbox.hidden) {
      closeLightbox();
    }
  });

  // 6. FAQ Accordion
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const answer = trigger.nextElementSibling;
      if (!answer) return;
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!expanded));
      answer.hidden = expanded;
    });
  });

  // 7. Multi-Channel Intake Form (Server API -> Google Sheets/Form + Email + WhatsApp fallback)
  const intakeForm = document.getElementById('intakeForm');
  const formFeedback = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitBtn');
  const config = window.RCG_CONFIG || {};

  function buildWhatsAppUrl(payload) {
    const cleanNum = String(config.whatsappNumber || '').replace(/\D/g, '');
    if (!cleanNum) return '';
    const msg = [
      `Hello Rehoboth Careers Global!`,
      `Name: ${payload.fullName}`,
      `Email: ${payload.email}`,
      `Track: ${payload.track}`,
      payload.targetCompanies ? `Target Companies/Role: ${payload.targetCompanies}` : ''
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${cleanNum}?text=${encodeURIComponent(msg)}`;
  }

  function buildMailtoUrl(payload) {
    const to = String(config.contactEmail || '').trim();
    if (!to) return '';
    const subject = `Career Guidance Request: ${payload.fullName} (${payload.track})`;
    const body = [
      `Name: ${payload.fullName}`,
      `Email: ${payload.email}`,
      `WhatsApp/Phone: ${payload.whatsapp || 'Not provided'}`,
      `Track: ${payload.track}`,
      `Target Companies/Role: ${payload.targetCompanies || 'Not specified'}`
    ].join('\n');
    return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  if (intakeForm && formFeedback) {
    intakeForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const payload = {
        fullName: intakeForm.fullName.value.trim(),
        email: intakeForm.email.value.trim(),
        whatsapp: intakeForm.whatsapp ? intakeForm.whatsapp.value.trim() : '',
        track: intakeForm.track.value,
        targetCompanies: intakeForm.targetCompanies.value.trim()
      };

      formFeedback.hidden = false;
      formFeedback.className = 'form-feedback';
      formFeedback.textContent = '';

      if (!payload.fullName || !payload.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
        formFeedback.classList.add('error');
        formFeedback.textContent = 'Please enter your full name and a valid email address.';
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }

      let apiResult = null;
      try {
        const response = await fetch('/api/submit-inquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          apiResult = await response.json();
        }
      } catch {
        // Offline or static local preview fallback handled cleanly below
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Start My Career Journey';
        }
      }

      formFeedback.classList.add('success');

      const channels = (apiResult && apiResult.channels) || {};
      const sentTargets = [];
      if (channels.googleSheets === 'sent' || channels.googleForm === 'sent') {
        sentTargets.push('Google Sheet');
      }
      if (channels.email === 'sent') {
        sentTargets.push('Email');
      }

      const summaryP = document.createElement('p');
      if (sentTargets.length > 0) {
        summaryP.textContent = `Thank you, ${payload.fullName}! Your "${payload.track}" request was delivered via ${sentTargets.join(' & ')}.`;
      } else {
        summaryP.textContent = `Thank you, ${payload.fullName}! Your "${payload.track}" details are validated and ready. Complete your direct follow-up below or use the FREE Checklist above.`;
      }
      formFeedback.appendChild(summaryP);

      const waUrl = buildWhatsAppUrl(payload);
      const mailUrl = buildMailtoUrl(payload);
      const gFormUrl = String(config.googleFormUrl || '').trim();

      if (waUrl || mailUrl || gFormUrl) {
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'feedback-actions';

        if (waUrl) {
          const waLink = document.createElement('a');
          waLink.href = waUrl;
          waLink.target = '_blank';
          waLink.rel = 'noopener noreferrer';
          waLink.className = 'feedback-chip';
          waLink.textContent = 'Continue on WhatsApp';
          actionsDiv.appendChild(waLink);
        }

        if (mailUrl) {
          const mailLink = document.createElement('a');
          mailLink.href = mailUrl;
          mailLink.className = 'feedback-chip secondary';
          mailLink.textContent = 'Send via Email App';
          actionsDiv.appendChild(mailLink);
        }

        if (gFormUrl) {
          const gfLink = document.createElement('a');
          gfLink.href = gFormUrl;
          gfLink.target = '_blank';
          gfLink.rel = 'noopener noreferrer';
          gfLink.className = 'feedback-chip secondary';
          gfLink.textContent = 'Open Google Form';
          actionsDiv.appendChild(gfLink);
        }

        formFeedback.appendChild(actionsDiv);
      }

      intakeForm.reset();
    });
  }

  // 8. Current Year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});

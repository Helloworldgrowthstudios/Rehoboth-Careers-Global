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

  // 7. SIWES / Internship Registration Form (File uploads + ₦50,000 Fee + WhatsApp Group + Multi-Channel API)
  const intakeForm = document.getElementById('intakeForm');
  const formFeedback = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitBtn');
  const config = window.RCG_CONFIG || {};
  const feeLabel = String(config.programFeeLabel || '₦50,000').trim();
  const MAX_FILE_BYTES = 1.5 * 1024 * 1024; // 1.5 MB per file (safe for serverless upload limit)

  // Keep fee labels synced with config.js
  ['programFeeDisplay', 'feeAckAmount', 'formNoteFee'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = feeLabel;
  });
  const formFeePill = document.getElementById('formFeePill');
  if (formFeePill) formFeePill.textContent = `Fee: ${feeLabel}`;

  // Show payment details automatically once configured in config.js
  const paymentInfoBox = document.getElementById('paymentInfoBox');
  if (paymentInfoBox) {
    const hasBank =
      Boolean(config.paymentBankName && config.paymentAccountNumber) ||
      Boolean(config.paymentLinkUrl);

    if (hasBank) {
      paymentInfoBox.hidden = false;
      if (config.paymentBankName && config.paymentAccountNumber) {
        const bankLine = document.createElement('div');
        bankLine.textContent = `Bank: ${config.paymentBankName}`;
        const accNumLine = document.createElement('div');
        const strongNum = document.createElement('strong');
        strongNum.textContent = config.paymentAccountNumber;
        accNumLine.append('Account Number: ', strongNum);
        paymentInfoBox.appendChild(bankLine);
        paymentInfoBox.appendChild(accNumLine);
        if (config.paymentAccountName) {
          const accNameLine = document.createElement('div');
          accNameLine.textContent = `Account Name: ${config.paymentAccountName}`;
          paymentInfoBox.appendChild(accNameLine);
        }
      }
      if (config.paymentLinkUrl) {
        const payLink = document.createElement('a');
        payLink.href = config.paymentLinkUrl;
        payLink.target = '_blank';
        payLink.rel = 'noopener noreferrer';
        payLink.className = 'fee-pay-btn';
        payLink.textContent = `Pay ${feeLabel} Online`;
        paymentInfoBox.appendChild(payLink);
      }
    } else {
      paymentInfoBox.hidden = false;
      const pendingNote = document.createElement('div');
      pendingNote.textContent = `Payment instructions for ${feeLabel} will be shared in the WhatsApp group after you submit your details.`;
      paymentInfoBox.appendChild(pendingNote);
    }
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const commaIdx = result.indexOf(',');
        const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
        resolve({
          name: file.name,
          type: file.type || 'application/octet-stream',
          size: file.size,
          contentBase64: base64
        });
      };
      reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
      reader.readAsDataURL(file);
    });
  }

  function setupFilePicker(inputId, dropId, previewId, allowedExts, labelText) {
    const input = document.getElementById(inputId);
    const drop = document.getElementById(dropId);
    const preview = document.getElementById(previewId);
    if (!input || !drop || !preview) return { clear: () => {} };

    function renderPreview() {
      const file = input.files && input.files[0];
      preview.innerHTML = '';

      if (!file) {
        preview.hidden = true;
        drop.classList.remove('has-file');
        return;
      }

      const ext = file.name.includes('.')
        ? `.${file.name.split('.').pop().toLowerCase()}`
        : '';

      if (!allowedExts.includes(ext)) {
        input.value = '';
        preview.hidden = true;
        drop.classList.remove('has-file');
        if (formFeedback) {
          formFeedback.hidden = false;
          formFeedback.className = 'form-feedback error';
          formFeedback.textContent = `${labelText}: please upload a ${allowedExts.join(', ').toUpperCase()} file.`;
        }
        return;
      }

      if (file.size > MAX_FILE_BYTES) {
        input.value = '';
        preview.hidden = true;
        drop.classList.remove('has-file');
        if (formFeedback) {
          formFeedback.hidden = false;
          formFeedback.className = 'form-feedback error';
          formFeedback.textContent = `${labelText} is too large (${formatBytes(file.size)}). Please keep each file under 1.5 MB.`;
        }
        return;
      }

      drop.classList.add('has-file');
      preview.hidden = false;

      const nameSpan = document.createElement('span');
      nameSpan.className = 'file-preview-name';
      nameSpan.textContent = `${file.name} (${formatBytes(file.size)})`;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'file-remove-btn';
      removeBtn.textContent = 'Remove';
      removeBtn.addEventListener('click', () => {
        input.value = '';
        renderPreview();
      });

      preview.appendChild(nameSpan);
      preview.appendChild(removeBtn);
    }

    input.addEventListener('change', () => {
      if (formFeedback && formFeedback.classList.contains('error')) {
        formFeedback.hidden = true;
      }
      renderPreview();
    });

    return {
      clear: () => {
        input.value = '';
        renderPreview();
      }
    };
  }

  const siwesPicker = setupFilePicker(
    'siwesLetter',
    'siwesLetterDrop',
    'siwesLetterPreview',
    ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'],
    'SIWES / Letter document'
  );
  const cvPicker = setupFilePicker(
    'cvFile',
    'cvFileDrop',
    'cvFilePreview',
    ['.pdf', '.doc', '.docx'],
    'CV document'
  );

  function buildWhatsAppUrl(payload) {
    const cleanNum = String(config.whatsappNumber || '').replace(/\D/g, '');
    if (!cleanNum) return '';
    const msg = [
      'Hello Rehoboth Careers Global! I just registered for SIWES / Internship Placement.',
      `Name: ${payload.fullName}`,
      `Matric No.: ${payload.matricNumber}`,
      `Department: ${payload.department}`,
      payload.institutionLevel ? `School & Level: ${payload.institutionLevel}` : '',
      `Email: ${payload.email}`,
      `Phone/WhatsApp: ${payload.whatsapp}`,
      `Program: ${payload.track}`,
      `Preferred Company: ${payload.targetCompanies}`,
      payload.additionalDetails ? `Details: ${payload.additionalDetails}` : '',
      `Fee Acknowledged: ${feeLabel}`,
      `Documents Ready: ${payload.siwesLetterName || 'SIWES letter'}, ${payload.cvFileName || 'CV'}`
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${cleanNum}?text=${encodeURIComponent(msg)}`;
  }

  function buildMailtoUrl(payload) {
    const to = String(config.contactEmail || '').trim();
    if (!to) return '';
    const subject = `SIWES Registration: ${payload.fullName} (${payload.matricNumber})`;
    const body = [
      `Full Name: ${payload.fullName}`,
      `Matric Number: ${payload.matricNumber}`,
      `Department: ${payload.department}`,
      `School & Level: ${payload.institutionLevel || 'Not provided'}`,
      `Email: ${payload.email}`,
      `WhatsApp/Phone: ${payload.whatsapp}`,
      `Program: ${payload.track}`,
      `Preferred Company: ${payload.targetCompanies}`,
      `Additional Details: ${payload.additionalDetails || 'None'}`,
      `Program Fee Acknowledged: ${feeLabel}`,
      `Attached Files (attach manually if sending via email app): ${payload.siwesLetterName}, ${payload.cvFileName}`
    ].join('\n');
    return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function showFormError(message) {
    formFeedback.hidden = false;
    formFeedback.className = 'form-feedback error';
    formFeedback.textContent = message;
  }

  if (intakeForm && formFeedback) {
    intakeForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const siwesInput = document.getElementById('siwesLetter');
      const cvInput = document.getElementById('cvFile');
      const feeCheckbox = document.getElementById('feeAcknowledged');

      const siwesFile = siwesInput && siwesInput.files ? siwesInput.files[0] : null;
      const cvFileObj = cvInput && cvInput.files ? cvInput.files[0] : null;

      const payload = {
        fullName: intakeForm.fullName.value.trim(),
        matricNumber: intakeForm.matricNumber.value.trim(),
        department: intakeForm.department.value.trim(),
        institutionLevel: intakeForm.institutionLevel ? intakeForm.institutionLevel.value.trim() : '',
        email: intakeForm.email.value.trim(),
        whatsapp: intakeForm.whatsapp ? intakeForm.whatsapp.value.trim() : '',
        track: intakeForm.track.value,
        targetCompanies: intakeForm.targetCompanies.value.trim(),
        additionalDetails: intakeForm.additionalDetails ? intakeForm.additionalDetails.value.trim() : '',
        feeLabel,
        feeAcknowledged: Boolean(feeCheckbox && feeCheckbox.checked),
        siwesLetterName: siwesFile ? siwesFile.name : '',
        cvFileName: cvFileObj ? cvFileObj.name : ''
      };

      formFeedback.hidden = false;
      formFeedback.className = 'form-feedback';
      formFeedback.textContent = '';

      if (!payload.fullName) {
        return showFormError('Please enter your full name.');
      }
      if (!payload.matricNumber) {
        return showFormError('Please enter your matric number.');
      }
      if (!payload.department) {
        return showFormError('Please enter your department or course of study.');
      }
      if (!payload.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
        return showFormError('Please enter a valid email address.');
      }
      if (!payload.whatsapp || payload.whatsapp.replace(/\D/g, '').length < 7) {
        return showFormError('Please enter a valid WhatsApp or phone number.');
      }
      if (!payload.targetCompanies) {
        return showFormError('Please tell us the company you would love to intern at.');
      }
      if (!siwesFile) {
        return showFormError('Please upload your SIWES / introduction letter document.');
      }
      if (!cvFileObj) {
        return showFormError('Please upload a copy of your CV.');
      }
      if (!payload.feeAcknowledged) {
        return showFormError(`Please tick the box to confirm you understand the ${feeLabel} program fee.`);
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting registration...';
      }

      let apiResult = null;
      try {
        const [encodedSiwes, encodedCv] = await Promise.all([
          readFileAsBase64(siwesFile),
          readFileAsBase64(cvFileObj)
        ]);

        const response = await fetch('/api/submit-inquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            siwesLetter: encodedSiwes,
            cvFile: encodedCv
          })
        });
        if (response.ok) {
          apiResult = await response.json();
        }
      } catch {
        // Offline or static local preview fallback handled cleanly below
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Application & See Next Steps';
        }
      }

      formFeedback.classList.add('success');

      const channels = (apiResult && apiResult.channels) || {};
      const refId = apiResult && apiResult.registrationId ? ` (Ref #${apiResult.registrationId})` : '';
      const savedToDb = channels.neon === 'sent';
      const sentEmail = channels.email === 'sent';
      const dbFailed = channels.neon === 'failed';

      if (dbFailed) {
        formFeedback.classList.remove('success');
        formFeedback.classList.add('error');
        formFeedback.textContent =
          'We could not save your registration right now. Please try again in a moment or send your details on WhatsApp.';
        return;
      }

      const summaryP = document.createElement('p');
      const strongIntro = document.createElement('strong');
      strongIntro.textContent = `Registration received for ${payload.fullName}${refId}! `;
      summaryP.appendChild(strongIntro);

      if (savedToDb && sentEmail) {
        summaryP.append('Your details and documents have been saved securely and emailed to our team.');
      } else if (savedToDb) {
        summaryP.append('Your details and documents have been saved securely for our team.');
      } else if (sentEmail) {
        summaryP.append('Your details and documents were emailed to our team.');
      } else {
        summaryP.append(
          'Your details and documents are checked and ready. Complete the WhatsApp group step below to finish onboarding.'
        );
      }
      formFeedback.appendChild(summaryP);

      const summaryList = document.createElement('ul');
      summaryList.className = 'feedback-summary-list';
      [
        `Matric No.: ${payload.matricNumber} | Dept: ${payload.department}`,
        `Preferred Company: ${payload.targetCompanies}`,
        `Documents: ${payload.siwesLetterName} & ${payload.cvFileName}`,
        `Program Fee: ${feeLabel} (acknowledged)`
      ].forEach((line) => {
        const li = document.createElement('li');
        li.textContent = line;
        summaryList.appendChild(li);
      });
      formFeedback.appendChild(summaryList);

      const nextStepsHeading = document.createElement('p');
      nextStepsHeading.style.marginTop = '10px';
      nextStepsHeading.style.fontWeight = '700';
      nextStepsHeading.textContent = 'Your Progress & What Happens Next:';
      formFeedback.appendChild(nextStepsHeading);

      const stepsList = document.createElement('ol');
      stepsList.className = 'feedback-steps';
      [
        { badge: '✓', done: true, text: 'Application & documents submitted.' },
        { badge: '2', done: false, text: `Make your ${feeLabel} payment using the instructions provided.` },
        { badge: '3', done: false, text: 'Join the WhatsApp group for confirmation and onboarding updates.' },
        { badge: '4', done: false, text: 'Get paired with a personal advisor to walk with you one-on-one.' },
        { badge: '5', done: false, text: 'Your profile and documents are reviewed for placement consideration.' }
      ].forEach((step) => {
        const li = document.createElement('li');
        const badge = document.createElement('span');
        badge.className = step.done ? 'feedback-step-badge done' : 'feedback-step-badge';
        badge.textContent = step.badge;
        const text = document.createElement('span');
        text.textContent = step.text;
        li.appendChild(badge);
        li.appendChild(text);
        stepsList.appendChild(li);
      });
      formFeedback.appendChild(stepsList);

      const waGroupUrl = String(config.whatsappGroupUrl || '').trim();
      const waUrl = buildWhatsAppUrl(payload);
      const mailUrl = buildMailtoUrl(payload);

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'feedback-actions';

      if (waGroupUrl) {
        const groupLink = document.createElement('a');
        groupLink.href = waGroupUrl;
        groupLink.target = '_blank';
        groupLink.rel = 'noopener noreferrer';
        groupLink.className = 'feedback-chip whatsapp-group';
        groupLink.textContent = 'Join the WhatsApp Group →';
        actionsDiv.appendChild(groupLink);
      }

      if (waUrl) {
        const waLink = document.createElement('a');
        waLink.href = waUrl;
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        waLink.className = 'feedback-chip';
        waLink.textContent = 'Send Details on WhatsApp';
        actionsDiv.appendChild(waLink);
      }

      if (mailUrl) {
        const mailLink = document.createElement('a');
        mailLink.href = mailUrl;
        mailLink.className = 'feedback-chip secondary';
        mailLink.textContent = 'Send via Email App';
        actionsDiv.appendChild(mailLink);
      }

      if (actionsDiv.children.length > 0) {
        formFeedback.appendChild(actionsDiv);
      }

      if (!waGroupUrl) {
        const groupNote = document.createElement('p');
        groupNote.style.marginTop = '8px';
        groupNote.style.fontSize = '0.82rem';
        groupNote.textContent =
          'Next step: Once the WhatsApp group invite link is added, the green "Join the WhatsApp Group" button will appear right here automatically.';
        formFeedback.appendChild(groupNote);
      }

      intakeForm.reset();
      siwesPicker.clear();
      cvPicker.clear();
    });
  }

  // 8. Current Year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});

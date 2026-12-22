(() => {
  const bankDetails = {
    confirmed: true,
    accountHolder: 'Nova Tempora, Bern',
    bank: 'PostFinance',
    iban: 'CH87 0900 0000 2102 9574 4',
    bic: 'POFICHBEXXX',
    currency: 'CHF',
    paymentReference: { de: 'Freiwilliger Förderbeitrag', en: 'Voluntary contribution' },
    qrImage: ''
  };

  const copyLabels = {
    de: { copy: 'IBAN kopieren', copied: 'Kopiert!', error: 'Bitte manuell kopieren.' },
    en: { copy: 'Copy IBAN', copied: 'Copied!', error: 'Please copy manually.' }
  };

  const language = document.documentElement.lang.startsWith('en') ? 'en' : 'de';
  const iban = bankDetails.iban.replace(/\s/g, '').toUpperCase();
  const fields = {
    accountHolder: bankDetails.accountHolder.trim(),
    bank: bankDetails.bank.trim(),
    iban: iban.match(/.{1,4}/g)?.join(' '),
    bic: bankDetails.bic.trim().toUpperCase(),
    currency: bankDetails.currency.trim().toUpperCase(),
    paymentReference: bankDetails.paymentReference[language].trim()
  };

  if (
    !bankDetails.confirmed ||
    !/^CH\d{2}[A-Z0-9]{17}$/.test(iban) ||
    !/^[A-Z0-9]{8}([A-Z0-9]{3})?$/.test(fields.bic) ||
    fields.currency !== 'CHF' ||
    !Object.values(fields).every(Boolean)
  ) return;

  const copyIban = async () => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(fields.iban);
      return;
    }

    const input = document.createElement('textarea');
    input.value = fields.iban;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.append(input);
    input.select();
    const copied = document.execCommand('copy');
    input.remove();
    if (!copied) throw new Error('Clipboard copy failed');
  };

  const imagesDirectory = new URL('images/', document.currentScript.src);
  for (const card of document.querySelectorAll('[data-support-bank]')) {
    for (const [field, value] of Object.entries(fields)) {
      card.querySelector(`[data-bank-field="${field}"]`).textContent = value;
    }
    card.querySelector('[data-bank-pending]').hidden = true;
    card.querySelector('[data-bank-details]').hidden = false;

    const copyButton = card.querySelector('[data-copy-iban]');
    const copyLabel = copyButton.querySelector('[data-copy-label]');
    const copyStatus = card.querySelector('[data-copy-status]');
    copyButton.setAttribute('aria-label', copyLabels[language].copy);
    copyButton.addEventListener('click', async () => {
      try {
        await copyIban();
        copyLabel.textContent = copyLabels[language].copied;
        copyStatus.textContent = copyLabels[language].copied;
        copyButton.classList.add('is-copied');
      } catch {
        copyStatus.textContent = copyLabels[language].error;
      }

      window.setTimeout(() => {
        copyLabel.textContent = copyLabels[language].copy;
        copyStatus.textContent = '';
        copyButton.classList.remove('is-copied');
      }, 2200);
    });

    if (!bankDetails.qrImage) continue;
    const qrUrl = new URL(bankDetails.qrImage, document.currentScript.src);
    if (qrUrl.origin !== imagesDirectory.origin || !qrUrl.pathname.startsWith(imagesDirectory.pathname)) continue;

    const qrSlot = card.querySelector('[data-bank-qr]');
    const image = document.createElement('img');
    image.alt = qrSlot.dataset.imageAlt;
    image.addEventListener('load', () => { qrSlot.hidden = false; });
    image.src = qrUrl.href;
    qrSlot.append(image);
  }
})();

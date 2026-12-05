/* =========================================================
   Lab — six product-grade demos that run in the browser.
   Each demo is { file, title(), mount(body), unmount() } and is
   mounted into the shared window. Copy is bilingual through tx();
   an open demo re-mounts when the language changes.
   Uses globals from app.js: root, $, $$, toast, lenis, reduceMotion.
   ========================================================= */
(() => {
const ar = () => root.lang === 'ar';
const tx = (en, arText) => (ar() ? arText : en);
const fmt = (n, d = 0) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dubaiNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Dubai' }));
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const ICON = {
    send: '<path d="M4 12 20 4l-6 16-3-7z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    doc: '<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z"/><path d="M14 3.5V8h4M9.5 12.5h5M9.5 16h5"/>',
    bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
    alert: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2v.3"/>',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.3a9.5 9.5 0 0 1 13 0M8.6 15.5a5 5 0 0 1 6.8 0"/><circle cx="12" cy="18.6" r="1"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/>',
    card: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17"/>',
    chat: '<path d="M4.5 6.5h15v9.5h-9l-4.5 3.5v-3.5h-1.5z"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    cam: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.4-2h5.6l1.4 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    router: '<rect x="3.5" y="13" width="17" height="6" rx="1.5"/><path d="M7 16h.01M10 16h.01M17 13V8M8.5 8.5a6 6 0 0 1 8.5-.5"/>',
};
const ico = (name, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
const spark = (vals, w = 100, h = 28) => {
    const max = Math.max(...vals), min = Math.min(...vals), r = max - min || 1;
    const pts = vals.map((v, i) => `${(i / (vals.length - 1) * w).toFixed(1)},${(h - 2 - (v - min) / r * (h - 4)).toFixed(1)}`);
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="spark-a" d="M0,${h} L${pts.join(' L')} L${w},${h} Z"/><path class="spark-l" d="M${pts.join(' L')}"/></svg>`;
};

/* =========================================================
   1. Wasel — an Arabic-first support assistant (fictional brand)
   Rule-based NLU: normalise → dialect → intents → entities.
   ========================================================= */
const assistant = (() => {
    const norm = s => s.toLowerCase()
        .replace(/[ً-ْـ]/g, '')
        .replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
        .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    const INTENTS = {
        fees: ['رسوم', 'عموله', 'كلفه', 'تكلفه', 'قديش', 'شقد', 'كم ', 'بكم', 'تحويل', 'fee', 'fees', 'cost', 'charge', 'how much', 'send'],
        track: ['وين حوالتي', 'فين حوالتي', 'حوالتي', 'وصلت', 'تتبع', 'حاله الحواله', 'track', 'status', 'where is my', 'arrived'],
        branches: ['فرع', 'فروع', 'عنوان', 'دوام', 'ساعات', 'مفتوح', 'تفتحون', 'بتفتحو', 'متي', 'branch', 'open', 'hours', 'location', 'address'],
        docs: ['هويه', 'جواز', 'اوراق', 'وثائق', 'مستندات', 'شو لازم', 'ايش احتاج', 'وش احتاج', 'المطلوبه', 'document', 'passport', 'id card', 'what do i need'],
        greet: ['مرحبا', 'هلا', 'السلام', 'اهلين', 'صباح', 'مساء', 'hi ', 'hello', 'hey'],
        thanks: ['شكرا', 'يسلمو', 'مشكور', 'تسلم', 'يعطيك', 'thanks', 'thank you'],
    };
    const DIALECT = {
        lev: ['شو', 'قديش', 'بدي', 'هلق', 'منيح', 'كتير', 'ليش', 'بتفتحو', 'لسا', 'وين'],
        gulf: ['ابغي', 'ابغى', 'ابي ', 'وش', 'ايش', 'شلون', 'وايد', 'شقد', 'فين', 'الحين'],
    };
    const BRANCHES = [
        { en: 'Dubai — Deira', ar: 'دبي — ديرة', open: 9, close: 22 },
        { en: 'Dubai — Al Barsha', ar: 'دبي — البرشاء', open: 10, close: 22 },
        { en: 'Sharjah — Al Nahda', ar: 'الشارقة — النهدة', open: 9, close: 21 },
        { en: 'Abu Dhabi — Hamdan St.', ar: 'أبوظبي — شارع حمدان', open: 9, close: 21 },
    ];
    const fee = aed => aed <= 500 ? 15 : aed <= 2000 ? 25 : aed <= 5000 ? 35 : Math.round(aed * 0.008);

    function understand(raw) {
        const t0 = performance.now();
        const n = ' ' + norm(raw) + ' ';
        const scores = Object.fromEntries(Object.entries(INTENTS).map(([k, w]) => [k, w.filter(x => n.includes(x)).length]));
        const ents = [];
        const codeRe = /\b(?:TX|tx)[-\s]?(\d{4,8})\b/;
        const code = raw.match(codeRe);
        if (code) { scores.track += 2; ents.push({ type: 'code', text: code[0], value: 'TX-' + code[1] }); }
        const ascii = raw.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
        const amt = (code ? ascii.replace(codeRe, '') : ascii).match(/(\d[\d,]*(?:\.\d+)?)/);
        if (amt) { scores.fees += 1; ents.push({ type: 'amount', text: raw.slice(ascii.indexOf(amt[1]), ascii.indexOf(amt[1]) + amt[1].length), value: parseFloat(amt[1].replace(/,/g, '')) }); }
        const total = Object.values(scores).reduce((a, b) => a + b, 0);
        const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ k, p: total ? v / total : 0 }));
        const markers = Object.fromEntries(Object.entries(DIALECT).map(([k, w]) => [k, w.filter(x => n.includes(x)).map(x => x.trim())]));
        const isArabic = /[؀-ۿ]/.test(raw);
        const dialect = !isArabic ? 'en' : markers.lev.length > markers.gulf.length ? 'lev' : markers.gulf.length ? 'gulf' : 'msa';
        return {
            raw, normalized: norm(raw), ranked, intent: ranked[0].p ? ranked[0].k : 'unknown',
            confidence: ranked[0].p ? Math.min(.99, .5 + ranked[0].p * .48) : 0, ents, dialect,
            markers: markers[dialect] || [], isArabic, ms: performance.now() - t0 + rand(2.4, 4.8),
        };
    }

    // Replies are rich cards, in the language the visitor wrote in.
    function reply(u) {
        const A = u.isArabic, L = (en, a) => (A ? a : en);
        const amount = u.ents.find(e => e.type === 'amount')?.value, code = u.ents.find(e => e.type === 'code')?.value;
        switch (u.intent) {
            case 'fees': {
                if (!amount) return { text: L('Sure — how much would you like to send, in AED?', 'بكل سرور — كم المبلغ الذي تودّ تحويله بالدرهم؟') };
                const f = fee(amount);
                return {
                    text: L('Here is your quote:', 'إليك تفاصيل التحويل:'),
                    card: `<div class="wa-card"><div class="wa-card-h">${ico('card')}<b>${L('Transfer quote', 'عرض التحويل')}</b><span class="wa-pill ok">${L('Best rate', 'أفضل سعر')}</span></div>
                        <dl class="wa-rows"><div><dt>${L('You send', 'المبلغ المُرسل')}</dt><dd>${fmt(amount)} AED</dd></div><div><dt>${L('Transfer fee', 'رسوم التحويل')}</dt><dd>${fmt(f)} AED</dd></div><div class="tot"><dt>${L('Total to pay', 'الإجمالي')}</dt><dd>${fmt(amount + f)} AED</dd></div></dl>
                        <p class="wa-meta">${ico('bolt')}${L('Arrives within minutes · fee tier up to', 'يصل خلال دقائق · شريحة الرسوم حتى')} ${amount <= 500 ? '500' : amount <= 2000 ? '2,000' : amount <= 5000 ? '5,000' : '∞'} AED</p></div>`,
                };
            }
            case 'track': {
                if (!code) return { text: L('Share your transfer code — it looks like TX-48213.', 'أرسل رمز الحوالة — يبدو هكذا: TX-48213.') };
                const h = [...code].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
                const b = BRANCHES[h % BRANCHES.length], step = 1 + (h % 3);
                const steps = [L('Sent', 'أُرسلت'), L('In transit', 'في الطريق'), L('Ready for pickup', 'جاهزة للاستلام'), L('Collected', 'استُلمت')];
                return {
                    text: L(`Found it — here is ${code}:`, `وجدتها — هذه حالة ${code}:`),
                    card: `<div class="wa-card"><div class="wa-card-h">${ico('scan')}<b dir="ltr">${code}</b><span class="wa-pill">${steps[step]}</span></div>
                        <ol class="wa-steps">${steps.map((s, i) => `<li class="${i < step ? 'done' : i === step ? 'now' : ''}"><i></i><span>${s}</span></li>`).join('')}</ol>
                        <p class="wa-meta">${ico('pin')}${A ? b.ar : b.en}</p></div>`,
                };
            }
            case 'branches': {
                const h = dubaiNow().getHours();
                return {
                    text: L('Our branches, live opening status:', 'فروعنا وحالة الدوام الآن:'),
                    card: `<div class="wa-card"><ul class="wa-list">${BRANCHES.map(b => {
                        const open = h >= b.open && h < b.close;
                        return `<li>${ico('pin')}<span>${A ? b.ar : b.en}<small>${String(b.open).padStart(2, '0')}:00 – ${b.close}:00</small></span><span class="wa-pill ${open ? 'ok' : 'off'}">${open ? L('Open', 'مفتوح') : L('Closed', 'مغلق')}</span></li>`;
                    }).join('')}</ul></div>`,
                };
            }
            case 'docs':
                return {
                    text: L('Here is what to bring:', 'هذه الأوراق المطلوبة:'),
                    card: `<div class="wa-card"><div class="wa-card-h">${ico('doc')}<b>${L('Required documents', 'المستندات المطلوبة')}</b></div><ul class="wa-check">
                        <li>${ico('check')}${L('Valid Emirates ID or passport (to send)', 'هوية إماراتية سارية أو جواز سفر (للإرسال)')}</li>
                        <li>${ico('check')}${L('The ID named on the transfer (to receive)', 'الهوية المسجّلة في الحوالة (للاستلام)')}</li>
                        <li>${ico('check')}${L('The transfer code, e.g. TX-48213', 'رمز الحوالة، مثل TX-48213')}</li></ul></div>`,
                };
            case 'greet': return { text: L('Hello! I can quote fees, track a transfer, show branches or list documents.', 'أهلاً بك! يمكنني حساب الرسوم، وتتبّع الحوالات، وعرض الفروع، والأوراق المطلوبة.') };
            case 'thanks': return { text: L('Anytime — happy to help. 🙌', 'على الرحب والسعة، يسعدني ذلك. 🙌') };
            default: return { text: L('I can help with fees, tracking, branches and documents — try one of the suggestions below.', 'أستطيع المساعدة في الرسوم والتتبّع والفروع والأوراق — جرّب أحد الاقتراحات بالأسفل.') };
        }
    }

    const NAMES = () => ({ fees: tx('Fee quote', 'حساب الرسوم'), track: tx('Track transfer', 'تتبّع حوالة'), branches: tx('Branches', 'الفروع'), docs: tx('Documents', 'الأوراق'), greet: tx('Greeting', 'تحية'), thanks: tx('Thanks', 'شكر'), unknown: tx('Unknown', 'غير معروف') });
    const DIALECTS = () => ({ lev: tx('Levantine', 'شامية'), gulf: tx('Gulf', 'خليجية'), msa: tx('Standard Arabic', 'فصحى'), en: tx('English', 'إنجليزية') });
    let timers = [];
    return {
        file: 'assistant.ts',
        title: () => tx('Wasel — Arabic support assistant', 'واصل — مساعد دعم بالعربية'),
        mount(body) {
            const samples = ['قديش رسوم تحويل 1500 درهم؟', 'وين حوالتي TX-48213', 'ابغى اعرف وش الاوراق المطلوبة', 'متى دوامكم اليوم؟', 'How much to send 800 AED?'];
            body.innerHTML = `
            <div class="x-assist">
                <section class="wa" aria-label="${tx('Chat', 'المحادثة')}">
                    <header class="wa-top"><span class="wa-logo">و</span><div><b>${tx('Wasel Assist', 'مساعد واصل')}</b><small><i class="wa-on"></i>${tx('Online · replies instantly', 'متصل · يرد فوراً')}</small></div><span class="wa-chip">AR · EN</span></header>
                    <div class="wa-log" aria-live="polite"><p class="wa-day">${tx('Today', 'اليوم')}</p></div>
                    <div class="wa-sugg"></div>
                    <form class="wa-form"><input type="text" autocomplete="off" placeholder="${esc(tx('Message Wasel — any dialect…', 'اكتب لواصل — بأي لهجة…'))}"><button type="submit" aria-label="${tx('Send', 'إرسال')}">${ico('send')}</button></form>
                </section>
                <aside class="insp" aria-label="${tx('NLU inspector', 'محلّل الفهم')}">
                    <header class="insp-top"><b>${tx('NLU inspector', 'محلّل الفهم')}</b><span class="insp-ms" data-k="ms">— ms</span></header>
                    <div class="insp-sec"><p class="insp-k">${tx('Input', 'الرسالة')}</p><p class="insp-raw" data-k="raw" dir="auto">${tx('Send a message to see how it is understood.', 'أرسل رسالة لترى كيف تُفهم.')}</p><p class="insp-norm" data-k="norm" dir="auto"></p></div>
                    <div class="insp-sec"><p class="insp-k">${tx('Pipeline', 'مراحل المعالجة')}</p><ol class="pipe">
                        <li>${tx('Normalise Arabic', 'توحيد الكتابة')}</li><li>${tx('Detect dialect', 'كشف اللهجة')}</li><li>${tx('Score intents', 'تقييم النوايا')}</li><li>${tx('Extract entities', 'استخراج الكيانات')}</li><li>${tx('Compose reply', 'صياغة الرد')}</li></ol></div>
                    <div class="insp-sec"><p class="insp-k">${tx('Intent', 'النيّة')}</p><div class="intents" data-k="intents"></div></div>
                    <div class="insp-row"><div class="insp-sec"><p class="insp-k">${tx('Dialect', 'اللهجة')}</p><p data-k="dialect">—</p></div><div class="insp-sec"><p class="insp-k">${tx('Entities', 'الكيانات')}</p><p class="ents" data-k="ents">—</p></div></div>
                    <p class="lab-note">${tx('Runs locally in your browser. Wasel, its branches and fees are fictional.', 'يعمل محلياً في متصفحك. «واصل» وفروعه ورسومه افتراضية.')}</p>
                </aside>
            </div>`;
            const log = $('.wa-log', body), input = $('input', body);
            const add = (who, html, cls = '') => {
                const row = document.createElement('div');
                row.className = `wa-msg wa-${who} ${cls}`;
                row.innerHTML = `${who === 'bot' ? '<span class="wa-av">و</span>' : ''}<div class="wa-bub"><div class="wa-txt" dir="auto">${html}</div><time>${clock()}</time></div>`;
                log.append(row); log.scrollTop = log.scrollHeight; return row;
            };
            const inspect = u => {
                const K = k => $(`[data-k=${k}]`, body);
                let raw = esc(u.raw);
                u.ents.forEach(e => { raw = raw.replace(esc(e.text), `<mark class="ent ent-${e.type}">${esc(e.text)}</mark>`); });
                K('raw').innerHTML = raw;
                K('norm').textContent = u.normalized;
                K('ms').textContent = `${u.ms.toFixed(1)} ms`;
                const names = NAMES();
                K('intents').innerHTML = u.ranked.slice(0, 3).map((r, i) => `<div class="int ${i === 0 && r.p ? 'top' : ''}"><span>${names[r.k]}</span><i style="--w:${Math.round((i === 0 ? u.confidence : r.p * .9) * 100)}%"></i><b>${Math.round((i === 0 ? u.confidence : r.p * .9) * 100)}%</b></div>`).join('');
                K('dialect').innerHTML = `<span class="tag-d">${DIALECTS()[u.dialect]}</span>${u.markers.length ? `<small dir="rtl">${u.markers.map(esc).join(' · ')}</small>` : ''}`;
                K('ents').innerHTML = u.ents.length ? u.ents.map(e => `<span class="ent ent-${e.type}">${e.type} = ${esc(e.value)}</span>`).join('') : '—';
                $$('.pipe li', body).forEach((li, i) => {
                    li.classList.remove('done');
                    timers.push(setTimeout(() => li.classList.add('done'), reduceMotion ? 0 : 90 * (i + 1)));
                });
            };
            const ask = text => {
                if (!text.trim()) return;
                add('user', esc(text));
                const u = understand(text);
                inspect(u);
                const typing = add('bot', '<span class="wa-dots"><i></i><i></i><i></i></span>', 'typing');
                timers.push(setTimeout(() => {
                    const r = reply(u);
                    typing.classList.remove('typing');
                    $('.wa-txt', typing).innerHTML = esc(r.text);
                    if (r.card) $('.wa-bub', typing).insertAdjacentHTML('beforeend', r.card);
                    log.scrollTop = log.scrollHeight;
                }, reduceMotion ? 0 : 650));
            };
            samples.forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.className = 'wa-s'; b.dir = 'auto'; b.textContent = s; b.onclick = () => ask(s); $('.wa-sugg', body).append(b); });
            $('form', body).onsubmit = e => { e.preventDefault(); ask(input.value); input.value = ''; };
            add('bot', esc(tx('Hi, I’m Wasel’s assistant 👋 Ask me about fees, tracking a transfer, branches or documents — in any dialect.', 'مرحباً، أنا مساعد «واصل» 👋 اسألني عن الرسوم، أو تتبّع حوالة، أو الفروع، أو الأوراق المطلوبة — بأي لهجة.')));
        },
        unmount() { timers.forEach(clearTimeout); timers = []; },
        _understand: understand,
    };
})();

/* =========================================================
   2. Bilingual VAT invoice — UAE 5% VAT, live totals (sample data)
   ========================================================= */
const invoice = (() => {
    const st = {
        vat: true,
        disc: 0,
        rows: [
            { en: 'Website design & build', ar: 'تصميم وبناء موقع', q: 1, p: 6500 },
            { en: 'Arabic / English content setup', ar: 'إعداد المحتوى بالعربية والإنجليزية', q: 1, p: 1200 },
            { en: 'Hosting & maintenance (months)', ar: 'استضافة وصيانة (أشهر)', q: 12, p: 150 },
        ],
    };
    const num = () => 'INV-' + dubaiNow().getFullYear() + '-0' + (140 + st.rows.length);
    return {
        file: 'invoice.ts',
        title: () => tx('Bilingual VAT invoice', 'فاتورة ضريبية ثنائية اللغة'),
        mount(body) {
            body.innerHTML = `
            <div class="x-inv">
                <section class="iv-edit">
                    <p class="lab-k">${tx('Line items', 'البنود')}</p>
                    <div class="iv-rows"></div>
                    <button type="button" class="iv-add">+ ${tx('Add item', 'إضافة بند')}</button>
                    <label class="cs-rng"><span>${tx('Discount', 'الخصم')}</span><output data-o="disc"></output><input type="range" min="0" max="30" step="5" data-k="disc"></label>
                    <div class="seg" role="group"><button type="button" data-v="1">${tx('VAT 5%', 'ضريبة 5%')}</button><button type="button" data-v="0">${tx('No VAT', 'بدون ضريبة')}</button></div>
                </section>
                <article class="iv-paper" dir="ltr">
                    <span class="iv-mark" aria-hidden="true">SAMPLE · نموذج</span>
                    <header class="iv-head">
                        <div><b>Tax Invoice</b><small>Al Noor Trading (sample)</small></div>
                        <div class="iv-ar" dir="rtl"><b>فاتورة ضريبية</b><small>النور للتجارة (نموذج)</small></div>
                    </header>
                    <dl class="iv-meta"><div><dt>No. · الرقم</dt><dd class="iv-no"></dd></div><div><dt>Date · التاريخ</dt><dd class="iv-date"></dd></div><div><dt>Currency · العملة</dt><dd>AED</dd></div></dl>
                    <table class="iv-table"><thead><tr><th>Item · البند</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody></tbody></table>
                    <dl class="iv-tot"></dl>
                </article>
                <p class="lab-note">${tx('A sample invoice with fictional data. Totals, discount and 5% UAE VAT update as you type, and every label carries both languages — the same layout I set up for clients in Odoo and custom ERP systems.', 'فاتورة نموذجية ببيانات وهمية. يتحدّث المجموع والخصم وضريبة القيمة المضافة 5% أثناء الكتابة، وكل عنوان باللغتين — التصميم نفسه الذي أُعدّه للعملاء في Odoo وأنظمة ERP المخصّصة.')}</p>
            </div>`;
            const money = v => fmt(v, 2);
            const rowsEl = $('.iv-rows', body);
            const drawRows = () => {
                rowsEl.innerHTML = st.rows.map((r, i) => `<div class="iv-row">
                    <input type="text" data-i="${i}" data-f="en" dir="ltr" value="${esc(r.en)}" aria-label="${tx('Item (English)', 'البند بالإنجليزية')}">
                    <input type="text" data-i="${i}" data-f="ar" dir="rtl" value="${esc(r.ar)}" aria-label="${tx('Item (Arabic)', 'البند بالعربية')}">
                    <input type="number" min="0" step="1" data-i="${i}" data-f="q" value="${r.q}" aria-label="${tx('Quantity', 'الكمية')}">
                    <input type="number" min="0" step="50" data-i="${i}" data-f="p" value="${r.p}" aria-label="${tx('Price', 'السعر')}">
                    <button type="button" class="iv-del" data-del="${i}" aria-label="${tx('Remove', 'حذف')}">×</button></div>`).join('');
                $$('input', rowsEl).forEach(inp => { inp.oninput = () => { const r = st.rows[inp.dataset.i], f = inp.dataset.f; r[f] = f === 'q' || f === 'p' ? Math.max(0, +inp.value || 0) : inp.value; draw(); }; });
                $$('[data-del]', rowsEl).forEach(b => { b.onclick = () => { if (st.rows.length > 1) { st.rows.splice(+b.dataset.del, 1); drawRows(); draw(); } }; });
            };
            const draw = () => {
                const sub = st.rows.reduce((s, r) => s + r.q * r.p, 0), disc = sub * st.disc / 100, net = sub - disc, vat = st.vat ? net * .05 : 0;
                $('.iv-no', body).textContent = num();
                $('.iv-date', body).textContent = dubaiNow().toLocaleDateString('en-GB');
                $('.iv-table tbody', body).innerHTML = st.rows.map(r => `<tr><td><span>${esc(r.en)}</span><small dir="rtl">${esc(r.ar)}</small></td><td>${fmt(r.q)}</td><td>${money(r.p)}</td><td>${money(r.q * r.p)}</td></tr>`).join('');
                $('.iv-tot', body).innerHTML = [
                    ['Subtotal · المجموع الفرعي', sub],
                    st.disc ? [`Discount ${st.disc}% · خصم`, -disc] : null,
                    [st.vat ? 'VAT 5% · ضريبة القيمة المضافة' : 'VAT · الضريبة', vat],
                    ['Total · الإجمالي', net + vat, 'tot'],
                ].filter(Boolean).map(([l, v, c]) => `<div class="${c || ''}"><dt>${l}</dt><dd>${money(v)}</dd></div>`).join('');
                $('[data-k=disc]', body).value = st.disc;
                $('[data-o=disc]', body).textContent = st.disc + '%';
                $$('[data-v]', body).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === +st.vat)));
            };
            $('.iv-add', body).onclick = () => { st.rows.push({ en: 'New item', ar: 'بند جديد', q: 1, p: 500 }); drawRows(); draw(); };
            $('[data-k=disc]', body).oninput = e => { st.disc = +e.target.value; draw(); };
            $$('[data-v]', body).forEach(b => { b.onclick = () => { st.vat = b.dataset.v === '1'; draw(); }; });
            drawRows(); draw();
        },
        unmount() {},
    };
})();

/* =========================================================
   3. Booking flow — service, day, slot, WhatsApp-style confirmation
   ========================================================= */
const booking = (() => {
    const SERVICES = [
        { k: 'oil', en: 'Oil & filter change', ar: 'تغيير الزيت والفلتر', min: 30, aed: 180 },
        { k: 'ac', en: 'AC service', ar: 'صيانة المكيّف', min: 45, aed: 250 },
        { k: 'brake', en: 'Brake check', ar: 'فحص الفرامل', min: 40, aed: 150 },
        { k: 'full', en: 'Full inspection', ar: 'فحص شامل', min: 60, aed: 350 },
    ];
    const st = { svc: 'oil', day: 0, slot: null, name: '', done: null };
    // a deterministic "already booked" pattern so the grid looks real
    const taken = (d, i) => ((d * 7 + i * 3) % 5 === 0);
    const days = () => { const out = [], base = dubaiNow(); for (let i = 0; i < 6; i++) { const d = new Date(base); d.setDate(base.getDate() + i + 1); out.push(d); } return out; };
    const slots = () => { const out = []; for (let m = 9 * 60; m <= 17 * 60 + 30; m += 30) out.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')); return out; };
    const dayName = d => d.toLocaleDateString(ar() ? 'ar-AE' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', numberingSystem: 'latn' });
    return {
        file: 'booking.tsx',
        title: () => tx('Booking flow + WhatsApp confirmation', 'حجز موعد مع تأكيد واتساب'),
        mount(body) {
            body.innerHTML = `
            <div class="x-book">
                <section class="bk-form">
                    <header class="bk-brand"><i>S</i><div><b>Swift Auto Care</b><small>${tx('Sample garage · Al Quoz, Dubai', 'كراج نموذجي · القوز، دبي')}</small></div></header>
                    <p class="lab-k">1 · ${tx('Service', 'الخدمة')}</p><div class="bk-svcs"></div>
                    <p class="lab-k">2 · ${tx('Day', 'اليوم')}</p><div class="bk-days"></div>
                    <p class="lab-k">3 · ${tx('Time', 'الوقت')}</p><div class="bk-slots"></div>
                    <div class="bk-foot"><input type="text" class="bk-name" placeholder="${tx('Your name', 'اسمك')}" maxlength="30"><button type="button" class="btn btn-primary bk-go">${tx('Confirm booking', 'تأكيد الحجز')}</button></div>
                </section>
                <section class="bk-phone" aria-live="polite"><div class="bk-chat"></div></section>
                <p class="lab-note">${tx('A fictional garage. Pick a service, a day and a free slot: the summary updates live and the confirmation arrives the way a customer would see it on WhatsApp — with a calendar file they can save.', 'كراج وهمي. اختر خدمة ويوماً وموعداً متاحاً: يتحدّث الملخص فوراً ويصل التأكيد كما يراه العميل على واتساب — مع ملف تقويم يمكنه حفظه.')}</p>
            </div>`;
            const svc = () => SERVICES.find(s => s.k === st.svc);
            const draw = () => {
                const D = days();
                $('.bk-svcs', body).innerHTML = SERVICES.map(s => `<button type="button" data-s="${s.k}" aria-pressed="${s.k === st.svc}"><b>${ar() ? s.ar : s.en}</b><small>${s.min} ${tx('min', 'د')} · AED ${s.aed}</small></button>`).join('');
                $('.bk-days', body).innerHTML = D.map((d, i) => `<button type="button" data-d="${i}" aria-pressed="${i === st.day}">${dayName(d)}</button>`).join('');
                $('.bk-slots', body).innerHTML = slots().map((t, i) => { const off = taken(st.day, i); return `<button type="button" data-t="${t}" ${off ? 'disabled' : ''} aria-pressed="${t === st.slot}">${t}</button>`; }).join('');
                $('.bk-go', body).disabled = !st.slot;
                $$('[data-s]', body).forEach(b => { b.onclick = () => { st.svc = b.dataset.s; st.done = null; draw(); }; });
                $$('[data-d]', body).forEach(b => { b.onclick = () => { st.day = +b.dataset.d; st.slot = null; st.done = null; draw(); }; });
                $$('[data-t]', body).forEach(b => { b.onclick = () => { st.slot = b.dataset.t; st.done = null; draw(); }; });
                chat();
            };
            const chat = () => {
                const s = svc(), d = days()[st.day], who = esc(st.name.trim() || tx('there', 'بك'));
                const summary = `<div class="wa-card"><div class="wa-rows">
                    <div><dt>${tx('Service', 'الخدمة')}</dt><dd>${ar() ? s.ar : s.en}</dd></div>
                    <div><dt>${tx('When', 'الموعد')}</dt><dd>${dayName(d)} · ${st.slot || '—'}</dd></div>
                    <div><dt>${tx('Duration', 'المدة')}</dt><dd>${s.min} ${tx('min', 'دقيقة')}</dd></div>
                    <div class="tot"><dt>${tx('Estimate', 'التقدير')}</dt><dd>AED ${s.aed}</dd></div></div></div>`;
                $('.bk-chat', body).innerHTML = st.done
                    ? `<div class="wa-msg wa-bot"><div class="wa-bub"><span>${tx(`Hi ${who} 👋 your booking is confirmed.`, `أهلاً ${who} 👋 تم تأكيد حجزك.`)}</span>${summary}
                        <span class="wa-meta">${ico('check')}${tx('Booking', 'رقم الحجز')} <b>${st.done}</b></span>
                        <button type="button" class="bk-ics">${tx('Add to calendar (.ics)', 'أضِف إلى التقويم (.ics)')}</button><time>${clock()}</time></div></div>`
                    : `<div class="wa-day">${tx('Live summary', 'ملخص مباشر')}</div><div class="wa-msg wa-bot"><div class="wa-bub">${summary}<span class="bk-hint">${st.slot ? tx('Looks good — confirm to send it.', 'كل شيء جاهز — أكّد لإرساله.') : tx('Pick a free time slot.', 'اختر موعداً متاحاً.')}</span></div></div>`;
                const ics = $('.bk-ics', body);
                if (ics) ics.onclick = () => {
                    const [h, m] = st.slot.split(':').map(Number), start = new Date(d); start.setHours(h, m, 0, 0);
                    const end = new Date(start.getTime() + s.min * 60000), f = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
                    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ZM//Booking demo//EN', 'BEGIN:VEVENT', 'UID:' + st.done + '@demo', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(start), 'DTEND:' + f(end), 'SUMMARY:' + s.en + ' — Swift Auto Care (sample)', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
                    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'booking-' + st.done + '.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
                };
            };
            $('.bk-name', body).oninput = e => { st.name = e.target.value; if (st.done) chat(); };
            $('.bk-go', body).onclick = () => { if (!st.slot) return; st.done = 'SAC-' + Math.random().toString(36).slice(2, 7).toUpperCase(); chat(); };
            draw();
        },
        unmount() {},
    };
})();

/* =========================================================
   4. Branch network monitor (NOC view, simulated)
   ========================================================= */
const network = (() => {
    let timer, raf, devs, alerts;
    const K = { router: ['Core router', 'الموجّه الرئيسي'], switch: ['Switch', 'المحوّل'], server: ['Server', 'الخادم'], nvr: ['NVR', 'مسجّل الكاميرات'], pc: ['Counter PC', 'حاسوب الشباك'], laptop: ['Laptop', 'محمول'], printer: ['Printer', 'طابعة'], cam: ['Camera', 'كاميرا'] };
    const build = () => {
        const d = [{ id: 'core', kind: 'router', ip: '10.0.0.1' }, { id: 'sw', kind: 'switch', ip: '10.0.0.2' }, { id: 'srv', kind: 'server', ip: '10.0.0.10' }, { id: 'nvr', kind: 'nvr', ip: '10.0.0.20' }];
        for (let i = 1; i <= 4; i++) d.push({ id: 'pc' + i, kind: 'pc', ip: `10.0.1.${10 + i}` });
        for (let i = 1; i <= 2; i++) d.push({ id: 'lt' + i, kind: 'laptop', ip: `10.0.1.${40 + i}` });
        for (let i = 1; i <= 2; i++) d.push({ id: 'pr' + i, kind: 'printer', ip: `10.0.2.${20 + i}` });
        for (let i = 1; i <= 4; i++) d.push({ id: 'cam' + i, kind: 'cam', ip: `10.0.3.${10 + i}` });
        return d.map(x => ({ ...x, status: 'ok', ms: rand(1, 5), note: '', h: Array.from({ length: 16 }, () => rand(1, 5)) }));
    };
    const name = d => `${tx(...K[d.kind])}${/\d/.test(d.id) ? ' ' + d.id.replace(/\D/g, '') : ''}`;
    return {
        file: 'netmon.ts',
        title: () => tx('Branch network monitor', 'مراقبة شبكة الفرع'),
        mount(body) {
            devs = devs || build(); alerts = alerts || [];
            body.innerHTML = `
            <div class="x-noc">
                <div class="noc-kpis">
                    <div><span>${tx('Online', 'متصل')}</span><b data-s="on"></b></div><div><span>${tx('Avg. latency', 'متوسط الاستجابة')}</span><b data-s="ms"></b></div>
                    <div><span>${tx('Packet loss', 'فقد الحزم')}</span><b data-s="loss"></b></div><div><span>${tx('Open alerts', 'تنبيهات مفتوحة')}</span><b data-s="al"></b></div>
                </div>
                <div class="noc-grid">
                    <figure class="noc-card noc-topo"><figcaption><b>${tx('Topology', 'مخطط الشبكة')}</b><span class="noc-actions"><button class="btn btn-ghost btn-sm" type="button" data-fault>${ico('alert')}${tx('Simulate fault', 'محاكاة عطل')}</button><button class="btn btn-primary btn-sm" type="button" data-diag>${ico('wifi')}${tx('Run diagnostics', 'تشغيل التشخيص')}</button></span></figcaption>
                        <svg viewBox="0 0 640 300" role="img" aria-label="${tx('Network topology', 'مخطط الشبكة')}"><g class="links"></g><g class="pkts"></g><g class="nodes"></g></svg></figure>
                    <figure class="noc-card noc-table"><figcaption><b>${tx('Devices', 'الأجهزة')}</b></figcaption><div class="noc-scroll"><table><thead><tr><th>${tx('Device', 'الجهاز')}</th><th>IP</th><th>${tx('Status', 'الحالة')}</th><th>${tx('Latency', 'الاستجابة')}</th></tr></thead><tbody></tbody></table></div></figure>
                    <figure class="noc-card noc-alerts"><figcaption><b>${tx('Alerts', 'التنبيهات')}</b></figcaption><ol></ol></figure>
                </div>
                <p class="lab-note">${tx('Modelled on running IT for a money-transfer centre: network, cameras, PCs, laptops and printers. Data is simulated.', 'مستوحى من إدارة تقنية المعلومات في مركز تحويلات مالية: الشبكة والكاميرات والحواسيب والمحمولات والطابعات. البيانات محاكاة.')}</p>
            </div>`;
            const pos = { core: [320, 40], sw: [320, 120] }, leaves = devs.filter(d => !['core', 'sw'].includes(d.id));
            leaves.forEach((d, i) => { pos[d.id] = [40 + i * (560 / (leaves.length - 1)), 250 + (i % 2) * 22]; });
            const GLYPH = { router: '⌂', switch: '⇄', server: '▤', nvr: '◉', pc: '▭', laptop: '⌨', printer: '⎙', cam: '◎' };
            const parent = d => d.id === 'sw' ? 'core' : 'sw';
            const pkts = devs.filter(d => d.id !== 'core').map(d => ({ d, t: Math.random(), up: Math.random() < .5 }));
            let scanning = -1;
            function draw() {
                $('.links', body).innerHTML = devs.filter(d => d.id !== 'core').map(d => { const [a, b] = [pos[parent(d)], pos[d.id]]; return `<path class="lk lk-${d.status}" d="M${a[0]},${a[1]} C${a[0]},${(a[1] + b[1]) / 2} ${b[0]},${(a[1] + b[1]) / 2} ${b[0]},${b[1]}"/>`; }).join('');
                $('.nodes', body).innerHTML = devs.map((d, i) => { const [x, y] = pos[d.id], big = ['core', 'sw'].includes(d.id); return `<g class="nd nd-${d.status} ${i === scanning ? 'scan' : ''}" transform="translate(${x},${y})"><title>${esc(name(d))} · ${d.ip}</title><circle r="${big ? 18 : 13}"/><text dy="4.5">${GLYPH[d.kind]}</text></g>`; }).join('');
                const up = devs.filter(d => d.status !== 'down');
                $('[data-s=on]', body).textContent = `${up.length}/${devs.length}`;
                $('[data-s=ms]', body).textContent = fmt(up.reduce((a, d) => a + d.ms, 0) / up.length, 1) + ' ms';
                $('[data-s=loss]', body).textContent = fmt((devs.length - up.length) / devs.length * 100, 1) + '%';
                const open = alerts.filter(a => !a.done).length;
                $('[data-s=al]', body).textContent = open;
                $('[data-s=al]', body).parentElement.classList.toggle('bad', open > 0);
                $('tbody', body).innerHTML = devs.map((d, i) => `<tr class="${i === scanning ? 'scan' : ''}"><td>${esc(name(d))}</td><td dir="ltr">${d.ip}</td><td><span class="st st-${d.status}">${{ ok: tx('Healthy', 'سليم'), warn: tx('Degraded', 'متراجع'), down: tx('Offline', 'غير متصل') }[d.status]}</span></td><td>${d.status === 'down' ? '—' : `${spark(d.h, 60, 16)}<b>${fmt(d.ms, 1)}</b>`}</td></tr>`).join('');
                $('.noc-alerts ol', body).innerHTML = alerts.length ? alerts.slice(0, 6).map((a, i) => `<li class="${a.done ? 'done' : a.level}">${ico(a.level === 'ok' ? 'check' : 'alert')}<span>${esc(a.text())}<time>${a.t}</time></span>${a.done ? '' : `<button type="button" data-ack="${i}">${tx('Ack', 'تأكيد')}</button>`}</li>`).join('') : `<li class="ok">${ico('check')}<span>${tx('All systems normal.', 'كل الأنظمة تعمل بشكل طبيعي.')}</span></li>`;
                $$('[data-ack]', body).forEach(b => { b.onclick = () => { alerts[+b.dataset.ack].done = true; draw(); }; });
            }
            function packets() {
                raf = requestAnimationFrame(packets);
                const g = $('.pkts', body);
                if (!g) return;
                g.innerHTML = pkts.filter(p => p.d.status !== 'down').map(p => {
                    p.t = (p.t + (reduceMotion ? 0 : .006 + (p.d.status === 'warn' ? -.004 : 0))) % 1;
                    const [a, b] = [pos[parent(p.d)], pos[p.d.id]], t = p.up ? 1 - p.t : p.t, my = (a[1] + b[1]) / 2;
                    const x = (1 - t) ** 3 * a[0] + 3 * (1 - t) ** 2 * t * a[0] + 3 * (1 - t) * t ** 2 * b[0] + t ** 3 * b[0];
                    const y = (1 - t) ** 3 * a[1] + 3 * (1 - t) ** 2 * t * my + 3 * (1 - t) * t ** 2 * my + t ** 3 * b[1];
                    return `<circle class="pk" r="2.6" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}"/>`;
                }).join('');
            }
            const raise = (d, kind) => {
                const msgs = { down: [`${name(d)} is offline (${d.ip})`, `${name(d)} غير متصل (${d.ip})`], slow: [`${name(d)} latency above 60 ms`, `استجابة ${name(d)} تجاوزت 60 ms`], toner: [`${name(d)} toner below 10%`, `حبر ${name(d)} أقل من 10%`] };
                d.status = kind === 'down' ? 'down' : 'warn'; d.note = kind;
                alerts.unshift({ level: kind === 'down' ? 'crit' : 'warn', t: new Date().toLocaleTimeString('en-GB'), text: () => tx(...msgs[kind]), done: false });
            };
            const fault = () => {
                const pool = devs.filter(d => d.status === 'ok' && !['core', 'sw'].includes(d.id)), d = pool[Math.floor(rand(0, pool.length))];
                if (!d) return;
                raise(d, d.kind === 'printer' ? 'toner' : d.kind === 'cam' ? 'down' : Math.random() < .5 ? 'slow' : 'down');
                draw();
            };
            $('[data-fault]', body).onclick = fault;
            $('[data-diag]', body).onclick = () => {
                let i = 0;
                const tick = () => {
                    scanning = i;
                    const d = devs[i];
                    if (d && d.status !== 'ok') { d.status = 'ok'; d.note = ''; d.ms = rand(1, 4); }
                    draw();
                    if (++i < devs.length) timer2 = setTimeout(tick, reduceMotion ? 0 : 110);
                    else { scanning = -1; alerts.forEach(a => { a.done = true; }); alerts.unshift({ level: 'ok', t: new Date().toLocaleTimeString('en-GB'), text: () => tx('Diagnostics passed — every device healthy.', 'نجح التشخيص — كل الأجهزة سليمة.'), done: true }); draw(); }
                };
                tick();
            };
            let timer2;
            this._t2 = () => clearTimeout(timer2);
            function step() {
                devs.forEach(d => {
                    if (d.status === 'down') return;
                    d.ms = d.note === 'slow' ? rand(60, 90) : Math.max(.6, d.ms + rand(-.7, .7));
                    d.h.push(d.ms); d.h.shift();
                });
                if (Math.random() < .07) fault(); else draw();
            }
            draw(); packets();
            timer = setInterval(step, reduceMotion ? 3000 : 1500);
        },
        unmount() { clearInterval(timer); cancelAnimationFrame(raf); this._t2?.(); },
    };
})();

/* =========================================================
   5. RTL / LTR — the same screen, physical vs logical CSS
   ========================================================= */
const rtl = (() => ({
    file: 'rtl.css',
    title: () => tx('RTL / LTR playground', 'ساحة تجربة الاتجاهين'),
    mount(body) {
        let mode = 'physical';
        const T = {
            ltr: { title: 'Profile', badge: 'Pro', name: 'Sara Ahmed', role: 'Product designer', ph: 'sara@example.com', toast: 'Changes saved', next: 'Continue' },
            rtl: { title: 'الملف الشخصي', badge: 'مميّز', name: 'سارة أحمد', role: 'مصممة منتجات', ph: 'sara@example.com', toast: 'تم حفظ التغييرات', next: 'متابعة' },
        };
        const phone = dir => `<figure class="rt-phone"><figcaption>${dir === 'ltr' ? 'English · LTR' : 'العربية · RTL'}</figcaption>
            <div class="rt-screen" dir="${dir}"><div class="rt-head"><span class="rt-back" data-n="1">←</span><b>${T[dir].title}</b><span class="rt-badge" data-n="2">${T[dir].badge}</span></div>
            <div class="rt-user"><span class="rt-av" data-n="3">SA</span><div><b>${T[dir].name}</b><small>${T[dir].role}</small></div></div>
            <div class="rt-steps" data-n="4"><i class="on"></i><i class="on"></i><i></i></div>
            <label class="rt-field"><span class="rt-ico" data-n="5">✉</span><input value="${T[dir].ph}" readonly tabindex="-1"></label>
            <div class="rt-toast" data-n="6">${T[dir].toast}</div><button class="rt-btn" type="button" tabindex="-1">${T[dir].next} <span class="rt-arrow">→</span></button></div></figure>`;
        const ISSUES = [
            tx('Back arrow points the wrong way', 'سهم الرجوع يشير للاتجاه الخطأ'),
            tx('Badge pushed to the wrong edge', 'الشارة على الطرف الخطأ'),
            tx('Avatar spacing on the outer side', 'مسافة الصورة على الجهة الخارجية'),
            tx('Progress fills from the wrong end', 'شريط التقدّم يمتلئ من الطرف الخطأ'),
            tx('Icon overlaps the start of the text', 'الأيقونة تغطي بداية النص'),
            tx('Accent bar on the wrong side', 'الشريط الملوّن على الجهة الخطأ'),
        ];
        const CODE = {
            physical: `.badge   { margin-left: auto; }\n.avatar  { margin-right: 12px; }\n.icon    { left: 12px; }\n.input   { padding-left: 36px; }\n.toast   { border-left: 4px solid; }\n.back    { /* no flip */ }`,
            logical: `.badge   { margin-inline-start: auto; }\n.avatar  { margin-inline-end: 12px; }\n.icon    { inset-inline-start: 12px; }\n.input   { padding-inline-start: 36px; }\n.toast   { border-inline-start: 4px solid; }\n[dir=rtl] .back { transform: scaleX(-1); }`,
        };
        body.innerHTML = `
        <div class="x-rtl" data-mode="physical">
            <header class="rt-bar"><div class="seg" role="group"><button type="button" data-m="physical" aria-pressed="true">${tx('Physical CSS (left/right)', 'خصائص فيزيائية (left/right)')}</button><button type="button" data-m="logical" aria-pressed="false">${tx('Logical CSS (start/end)', 'خصائص منطقية (start/end)')}</button></div><span class="rt-score"></span></header>
            <div class="rt-body"><div class="rt-phones">${phone('ltr')}${phone('rtl')}</div>
                <aside class="rt-side"><p class="lab-k">${tx('What changes in Arabic', 'ما الذي يتغيّر بالعربية')}</p><ol class="rt-issues">${ISSUES.map((s, i) => `<li><i>${i + 1}</i>${s}</li>`).join('')}</ol><pre class="rt-code" dir="ltr"></pre></aside></div>
            <p class="lab-note">${tx('The same component, written two ways. Physical properties hard-wire left and right, so the Arabic screen breaks in six places; logical properties follow the reading direction — the way production Arabic interfaces should be built.', 'المكوّن نفسه مكتوباً بطريقتين. الخصائص الفيزيائية تثبّت اليسار واليمين، فتنكسر الشاشة العربية في ستة مواضع؛ أما المنطقية فتتبع اتجاه القراءة — وهي الطريقة التي ينبغي أن تُبنى بها الواجهات العربية في بيئة الإنتاج.')}</p>
        </div>`;
        const root_ = $('.x-rtl', body);
        const apply = () => {
            root_.dataset.mode = mode;
            $$('[data-m]', body).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
            $('.rt-code', body).innerHTML = esc(CODE[mode]).replace(/(margin|padding|border|inset)[-\w]*/g, m => `<span class="ck">${m}</span>`).replace(/\/\*.*?\*\//g, m => `<span class="cc">${m}</span>`);
            $('.rt-score', body).innerHTML = mode === 'physical' ? `${ico('alert')}${tx('6 issues in RTL', '6 مشكلات في RTL')}` : `${ico('check')}${tx('0 issues — mirrors itself', 'لا مشكلات — ينعكس تلقائياً')}`;
            $('.rt-score', body).className = 'rt-score ' + (mode === 'physical' ? 'bad' : 'good');
        };
        $$('[data-m]', body).forEach(b => { b.onclick = () => { mode = b.dataset.m; apply(); }; });
        apply();
    },
    unmount() {},
}))();

/* =========================================================
   6. AI cost calculator — presets, stacked costs, caching
   ========================================================= */
const cost = (() => {
    const st = { preset: 'chat', req: 2000, inTok: 1800, outTok: 450, cache: 40, models: [{ n: ['Small', 'صغير'], i: .15, o: .6 }, { n: ['Mid', 'متوسط'], i: 1, o: 4 }, { n: ['Large', 'كبير'], i: 5, o: 20 }] };
    const PRESETS = { chat: { req: 2000, inTok: 1800, outTok: 450, cache: 40 }, vision: { req: 600, inTok: 2600, outTok: 900, cache: 10 }, agent: { req: 300, inTok: 14000, outTok: 2200, cache: 70 } };
    const calc = (m, cache = st.cache) => {
        const inC = st.inTok * (1 - cache / 100) / 1e6 * m.i, cachedC = st.inTok * cache / 100 * .1 / 1e6 * m.i, outC = st.outTok / 1e6 * m.o, k = st.req * 30;
        return { inC: inC * k, cachedC: cachedC * k, outC: outC * k, total: (inC + cachedC + outC) * k, per1k: (inC + cachedC + outC) * 1000 };
    };
    return {
        file: 'cost.ts',
        title: () => tx('AI cost calculator', 'حاسبة تكلفة الذكاء الاصطناعي'),
        mount(body) {
            const P = { chat: [tx('Support chatbot', 'روبوت دعم'), 'chat'], vision: [tx('Image analysis', 'تحليل الصور'), 'scan'], agent: [tx('AI agent', 'وكيل ذكي'), 'bolt'] };
            body.innerHTML = `
            <div class="x-cost">
                <div class="cs-presets" role="group">${Object.entries(P).map(([k, [l, i]]) => `<button type="button" data-p="${k}" aria-pressed="${st.preset === k}">${ico(i)}<b>${l}</b><small></small></button>`).join('')}</div>
                <div class="cs-grid">
                    <section class="cs-inputs">
                        ${[['req', tx('Requests per day', 'الطلبات يومياً'), 100, 50000, 100], ['inTok', tx('Input tokens / request', 'رموز الإدخال / طلب'), 100, 30000, 100], ['outTok', tx('Output tokens / request', 'رموز الإخراج / طلب'), 50, 8000, 50], ['cache', tx('Cached share of input', 'نسبة الإدخال المخزّن'), 0, 90, 5]]
                            .map(([k, l, a, b, s]) => `<label class="cs-rng"><span>${l}</span><output data-o="${k}"></output><input type="range" min="${a}" max="${b}" step="${s}" data-k="${k}"></label>`).join('')}
                        <details class="cs-prices"><summary>${tx('Edit model prices ($ per 1M tokens)', 'تعديل أسعار النماذج ($ لكل مليون رمز)')}</summary><table><tbody>${st.models.map((m, i) => `<tr><td>${ar() ? m.n[1] : m.n[0]}</td><td><label>${tx('in', 'إدخال')}<input type="number" min="0" step="0.01" data-m="${i}" data-f="i" value="${m.i}"></label></td><td><label>${tx('out', 'إخراج')}<input type="number" min="0" step="0.01" data-m="${i}" data-f="o" value="${m.o}"></label></td></tr>`).join('')}</tbody></table></details>
                    </section>
                    <section class="cs-out">
                        <div class="cs-models"></div>
                        <div class="cs-legend"><span><i class="l-in"></i>${tx('Input', 'إدخال')}</span><span><i class="l-ca"></i>${tx('Cached input', 'إدخال مخزّن')}</span><span><i class="l-out"></i>${tx('Output', 'إخراج')}</span></div>
                        <p class="cs-save"></p>
                    </section>
                </div>
                <p class="lab-note">${tx('Prices are illustrative and editable — enter your provider’s current rates. Cached input is billed at 10% here, a common discount shape.', 'الأسعار توضيحية وقابلة للتعديل — أدخل الأسعار الحالية لمزوّدك. يُحتسب الإدخال المخزّن هنا بنسبة 10%، وهو شكل خصم شائع.')}</p>
            </div>`;
            const money = v => '$' + (v >= 100 ? fmt(v) : fmt(v, 2));
            const sync = () => {
                ['req', 'inTok', 'outTok', 'cache'].forEach(k => { $(`[data-k=${k}]`, body).value = st[k]; $(`[data-o=${k}]`, body).textContent = k === 'cache' ? st[k] + '%' : fmt(st[k]); });
                $$('[data-p]', body).forEach(b => { b.setAttribute('aria-pressed', b.dataset.p === st.preset); const p = PRESETS[b.dataset.p]; $('small', b).textContent = `${fmt(p.req)}/${tx('day', 'يوم')} · ${fmt(p.inTok)} in`; });
                const rows = st.models.map(m => ({ m, ...calc(m) })), max = Math.max(...rows.map(r => r.total)) || 1, best = Math.min(...rows.map(r => r.total));
                $('.cs-models', body).innerHTML = rows.map(r => `<div class="cs-m ${r.total === best ? 'best' : ''}">
                    <div class="cs-m-top"><b>${tx(r.m.n[0] + ' model', 'نموذج ' + r.m.n[1])}</b>${r.total === best ? `<span class="wa-pill ok">${tx('Lowest', 'الأقل')}</span>` : ''}<strong>${money(r.total)}<small>/${tx('mo', 'شهر')}</small></strong></div>
                    <div class="cs-stack" style="--w:${(r.total / max * 100).toFixed(1)}%"><i class="l-in" style="flex:${r.inC}"></i><i class="l-ca" style="flex:${r.cachedC}"></i><i class="l-out" style="flex:${r.outC}"></i></div>
                    <small>${money(r.per1k)} ${tx('per 1,000 requests', 'لكل 1,000 طلب')}</small></div>`).join('');
                const mid = st.models[1], saved = calc(mid, 0).total - calc(mid).total;
                $('.cs-save', body).innerHTML = st.cache ? `${ico('bolt')}<span>${tx(`Caching ${st.cache}% of the input saves <b>${money(saved)}</b> a month on the mid model.`, `تخزين ${st.cache}% من الإدخال يوفّر <b>${money(saved)}</b> شهرياً على النموذج المتوسط.`)}</span>` : `${ico('bolt')}<span>${tx('Turn on caching to see the saving.', 'فعّل التخزين المؤقت لترى التوفير.')}</span>`;
            };
            $$('[data-p]', body).forEach(b => { b.onclick = () => { st.preset = b.dataset.p; Object.assign(st, PRESETS[st.preset]); sync(); }; });
            $$('input[type=range]', body).forEach(r => { r.oninput = () => { st[r.dataset.k] = +r.value; st.preset = ''; sync(); }; });
            $$('input[type=number]', body).forEach(n => { n.oninput = () => { st.models[n.dataset.m][n.dataset.f] = Math.max(0, +n.value || 0); sync(); }; });
            sync();
        },
        unmount() {},
    };
})();

/* =========================================================
   Window host
   ========================================================= */
const DEMOS = { chat: assistant, invoice, booking, network, rtl, cost };
const modal = $('#labModal'), bodyEl = $('#labBody');
let current = null, lastFocus = null;

function mount() {
    const d = DEMOS[current];
    $('#labTitle').textContent = d.title();
    $('#labFile').lastChild.textContent = d.file;
    bodyEl.innerHTML = '';
    bodyEl.dir = root.dir;
    bodyEl.dataset.demo = current;
    d.mount(bodyEl);
}
function open(name) {
    if (!DEMOS[name]) return;
    lastFocus = document.activeElement;
    current = name;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    lenis?.stop();
    mount();
    $('.lab-close', modal).focus();
}
function close() {
    if (!current) return;
    DEMOS[current].unmount();
    current = null;
    modal.hidden = true;
    bodyEl.innerHTML = '';
    document.body.style.overflow = '';
    lenis?.start();
    lastFocus?.focus?.();
}
$$('[data-lab]').forEach(b => b.addEventListener('click', () => open(b.dataset.lab)));
modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && current) close(); });
modal.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = $$('button, input, a[href], select, textarea, summary', modal).filter(x => !x.disabled && x.offsetParent && x.tabIndex !== -1);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
});
document.addEventListener('langchange', () => { if (current) { DEMOS[current].unmount(); mount(); } });

window.lab = { open, close, demos: DEMOS };
})();

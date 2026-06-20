/**
 * HF BBCode Formatter — Content Script
 * Injects the split-view editor above the native HackForums reply/post box.
 */

(function () {
  'use strict';

  // ── Don't inject twice ────────────────────────────────────────────────────
  if (document.getElementById('hfbb-wrapper')) return;

  // ── Find the native HF editor ─────────────────────────────────────────────
  // HackForums uses MyBB — the textarea name is 'message'
  const nativeTextarea = document.querySelector('textarea[name="message"]');
  if (!nativeTextarea) return;

  const nativeWrap = nativeTextarea.closest('td, div, .editor') || nativeTextarea.parentElement;

  // ── Build the injected UI ─────────────────────────────────────────────────
  const wrapper = document.createElement('div');
  wrapper.id = 'hfbb-wrapper';
  wrapper.innerHTML = `
    <!-- HEADER -->
    <div id="hfbb-header">
      <div class="hfbb-logo">
        <div class="hfbb-logo-dot"></div>
        [HF] BBCode Formatter
      </div>
      <div class="hfbb-header-right"><button class="hfbb-theme-btn" id="hfbb-theme-btn" title="Toggle HF page theme">⬡ HackForums Theme</button><span class="hfbb-badge">live editor // ext</span></div>
    </div>

    <!-- SPLIT BODY -->
    <div id="hfbb-body">

      <!-- LEFT: EDITOR -->
      <div id="hfbb-editor-side">

        <!-- TOOLBAR ROW 1: formatting -->
        <div id="hfbb-toolbar-row1" class="hfbb-toolbar-row">
          <div class="hfbb-tb-group">
            <button class="hfbb-tb-btn hfbb-b-btn" data-action="wrap" data-tag="b" title="Bold (Ctrl+B)">B</button>
            <button class="hfbb-tb-btn hfbb-i-btn" data-action="wrap" data-tag="i" title="Italic (Ctrl+I)">I</button>
            <button class="hfbb-tb-btn hfbb-u-btn" data-action="wrap" data-tag="u" title="Underline (Ctrl+U)">U</button>
            <button class="hfbb-tb-btn hfbb-s-btn" data-action="wrap" data-tag="s" title="Strikethrough">S</button>
          </div>
          <div class="hfbb-tb-sep"></div>
          <div class="hfbb-tb-group">
            <select class="hfbb-tb-select" id="hfbb-size-select" title="Font size">
              <option value="">Size</option>
              <option value="8">Tiny (8)</option>
              <option value="10">Small (10)</option>
              <option value="12">12</option>
              <option value="14">Normal (14)</option>
              <option value="16">16</option>
              <option value="18">Large (18)</option>
              <option value="22">22</option>
              <option value="26">Huge (26)</option>
              <option value="36">Giant (36)</option>
            </select>
            <select class="hfbb-tb-select" id="hfbb-font-select" title="Font family">
              <option value="">Font</option>
              <option value="Arial">Arial</option>
              <option value="Courier New">Courier</option>
              <option value="Georgia">Georgia</option>
              <option value="Impact">Impact</option>
              <option value="Tahoma">Tahoma</option>
              <option value="Times New Roman">Times</option>
              <option value="Trebuchet MS">Trebuchet</option>
              <option value="Verdana">Verdana</option>
            </select>
          </div>
          <div class="hfbb-tb-sep"></div>
          <div class="hfbb-tb-group hfbb-color-row">
            <span class="hfbb-color-label">Color</span>
            <input type="color" id="hfbb-color-pick" value="#00c8ff" title="Pick text color" />
            <button class="hfbb-apply-btn" id="hfbb-color-apply">Apply</button>
          </div>
          <div class="hfbb-tb-sep"></div>
          <div class="hfbb-tb-group">
            <button class="hfbb-tb-btn" data-action="align" data-align="left"   title="Left align">L</button>
            <button class="hfbb-tb-btn" data-action="align" data-align="center" title="Centre align">C</button>
            <button class="hfbb-tb-btn" data-action="align" data-align="right"  title="Right align">R</button>
          </div>
        </div>
        <!-- TOOLBAR ROW 2: insert -->
        <div id="hfbb-toolbar-row2" class="hfbb-toolbar-row">
          <div class="hfbb-tb-group">
            <button class="hfbb-tb-btn" data-action="heading" data-level="1" title="Large heading">H1</button>
            <button class="hfbb-tb-btn" data-action="heading" data-level="2" title="Small heading">H2</button>
          </div>
          <div class="hfbb-tb-sep"></div>
          <div class="hfbb-tb-group">
            <button class="hfbb-tb-btn" data-action="wrap" data-tag="quote" title="Quote block">❝ Quote</button>
            <button class="hfbb-tb-btn" data-action="mention" title="Mention user">@ Mention</button>
            <button class="hfbb-tb-btn" data-action="wrap" data-tag="code" title="Code block">&lt;/&gt; Code</button>
            <button class="hfbb-tb-btn" data-action="spoiler" title="Add spoiler">▼ Spoiler</button>
          </div>
          <div class="hfbb-tb-sep"></div>
          <div class="hfbb-tb-group">
            <button class="hfbb-tb-btn" data-action="list" data-type="list"   title="Bullet list">• List</button>
            <button class="hfbb-tb-btn" data-action="list" data-type="list=1" title="Numbered list">1. List</button>
            <button class="hfbb-tb-btn" data-action="hr"   title="Horizontal rule">— HR</button>
          </div>
          <div class="hfbb-tb-sep"></div>
          <div class="hfbb-tb-group">
            <button class="hfbb-tb-btn" data-action="link"  title="Insert link">🔗 Link</button>
            <button class="hfbb-tb-btn" data-action="img"   title="Insert image">🖼 Img</button>
            <button class="hfbb-tb-btn" data-action="video" title="YouTube video">▶ Video</button>
          </div>
        </div>

        <!-- TEXTAREA -->
        <textarea id="hfbb-editor"
          spellcheck="true"
          placeholder="Start typing your post here...&#10;Select text then click a toolbar button to format it.&#10;Or pick a template below to get started quickly."></textarea>

        <!-- EDITOR FOOTER -->
        <div id="hfbb-editor-footer">
          <span class="hfbb-char-count" id="hfbb-char-count">0 characters · 0 words</span>
          <div class="hfbb-editor-actions">
            <button class="hfbb-sm-btn" id="hfbb-clear-btn">Clear</button>
            <button class="hfbb-sm-btn" id="hfbb-undo-btn">↩ Undo</button>
          </div>
        </div>

        <!-- COPY BAR -->
        <div id="hfbb-copy-bar">
          <button class="hfbb-copy-btn" id="hfbb-copy-btn">⎘ Copy BBCode</button>
          <button class="hfbb-copy-btn hfbb-paste-btn" id="hfbb-paste-btn">⇩ Send to HF Editor</button>
          <button class="hfbb-copy-btn" id="hfbb-back-btn">↩ Back to Formatter</button>
          <button class="hfbb-copy-btn hfbb-green-btn" id="hfbb-sig-btn">⎘ Copy for Sig</button>
        </div>

        <!-- TEMPLATE BAR -->
        <div id="hfbb-template-bar">
          <span class="hfbb-tmpl-label">Templates:</span>
          <button class="hfbb-tmpl-chip" data-tmpl="release">Release</button>
          <button class="hfbb-tmpl-chip" data-tmpl="tutorial">Tutorial</button>
          <button class="hfbb-tmpl-chip" data-tmpl="review">Review</button>
          <button class="hfbb-tmpl-chip" data-tmpl="question">Question</button>
          <button class="hfbb-tmpl-chip" data-tmpl="selling">Selling</button>
          <button class="hfbb-tmpl-chip" data-tmpl="intro">Intro</button>
          <button class="hfbb-tmpl-chip hfbb-tmpl-clear" data-tmpl="blank">Clear</button>
        </div>

      </div>

      <!-- RIGHT: LIVE PREVIEW -->
      <div id="hfbb-preview-side">
        <div id="hfbb-preview-header">
          <span>Live Preview</span>
          <div class="hfbb-preview-live">
            <div class="hfbb-live-dot"></div>
            <span>real-time</span>
          </div>
        </div>
        <div id="hfbb-preview-box">
          <span style="color:#4a5568;font-family:'Share Tech Mono',monospace;font-size:12px;">// preview renders here as you type...</span>
        </div>
      </div>

    </div>
  `;

  // ── Inject above the entire native table to escape table constraints ────────
  const nativeRow   = nativeTextarea.closest('tr');
  const nativeTable = nativeTextarea.closest('table');
  const insertTarget = nativeTable || nativeRow || nativeWrap;
  insertTarget.parentElement.insertBefore(wrapper, insertTarget);

  // ── Hide all native HF editor UI ────────────────────────────────────────────
  nativeTextarea.style.display = 'none';

  // Hide the whole native editor table (includes "Your Message:" label td)
  if (nativeTable) nativeTable.style.display = 'none';
  else if (nativeRow) nativeRow.style.display = 'none';

  // Also catch any stray MyBB toolbar/editor elements outside the table
  [
    '#quickreply_toolbar', '.editor_toolbar',
    '#cke_message', '.cke_editor_message',
    '.sceditor-container', '.sceditor-toolbar',
    '#message_toolbar', '.mce-container',
    '[id^="codebuttons"]', '.codebuttons', '#e_editor',
  ].forEach(sel => {
    document.querySelectorAll(sel).forEach(el => el.style.display = 'none');
  });

  // ── DOM refs ──────────────────────────────────────────────────────────────
  const editor     = document.getElementById('hfbb-editor');
  const preview    = document.getElementById('hfbb-preview-box');
  const charCount  = document.getElementById('hfbb-char-count');

  // ── Undo stack ───────────────────────────────────────────────────────────
  let undoStack = [];
  function saveUndo() {
    undoStack.push(editor.value);
    if (undoStack.length > 50) undoStack.shift();
  }
  function undoLast() {
    if (undoStack.length) { editor.value = undoStack.pop(); updateAll(); }
  }

  // ── Selection helpers ────────────────────────────────────────────────────
  function getSel() {
    return {
      start: editor.selectionStart,
      end:   editor.selectionEnd,
      text:  editor.value.slice(editor.selectionStart, editor.selectionEnd)
    };
  }

  function insertAtCursor(before, placeholder, after) {
    saveUndo();
    const { start, end, text } = getSel();
    const content = text || placeholder;
    editor.value = editor.value.slice(0, start) + before + content + after + editor.value.slice(end);
    const cs = start + before.length;
    const ce = cs + content.length;
    editor.setSelectionRange(text ? ce + after.length : cs, text ? ce + after.length : ce);
    editor.focus();
    updateAll();
  }

  function insertRaw(tag) {
    saveUndo();
    const { start } = getSel();
    editor.value = editor.value.slice(0, start) + tag + editor.value.slice(start);
    editor.setSelectionRange(start + tag.length, start + tag.length);
    editor.focus();
    updateAll();
  }

  function wrap(tag)          { insertAtCursor(`[${tag}]`, 'text', `[/${tag}]`); }
  function wrapAttr(tag, val) { if (val) insertAtCursor(`[${tag}=${val}]`, 'text', `[/${tag}]`); }

  // ── BBCode → HTML ─────────────────────────────────────────────────────────
  function sanitiseUrl(url) {
    const t = url.trim();
    if (/^javascript:/i.test(t) || /^data:/i.test(t) || /^vbscript:/i.test(t)) return '#';
    return t;
  }
  function sanitiseStyle(val) { return val.replace(/["';()]/g, ''); }
  function sanitiseAttr(val)  { return val.replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }

  function bbToHtml(bb) {
    return bb
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/\[b\]([\s\S]*?)\[\/b\]/gi,     '<b>$1</b>')
      .replace(/\[i\]([\s\S]*?)\[\/i\]/gi,     '<i>$1</i>')
      .replace(/\[u\]([\s\S]*?)\[\/u\]/gi,     '<u>$1</u>')
      .replace(/\[s\]([\s\S]*?)\[\/s\]/gi,     '<s>$1</s>')
      .replace(/\[highlight\]([\s\S]*?)\[\/highlight\]/gi, '<mark>$1</mark>')
      .replace(/\[color=([^\]]+)\]([\s\S]*?)\[\/color\]/gi, (m,c,t) => `<span style="color:${sanitiseStyle(c)}">${t}</span>`)
      .replace(/\[size=([^\]]+)\]([\s\S]*?)\[\/size\]/gi,   (m,s,t) => `<span style="font-size:${sanitiseStyle(s)}px;line-height:1.4">${t}</span>`)
      .replace(/\[font=([^\]]+)\]([\s\S]*?)\[\/font\]/gi,   (m,f,t) => `<span style="font-family:${sanitiseStyle(f)}">${t}</span>`)
      .replace(/\[align=center\]([\s\S]*?)\[\/align\]/gi,   '<div class="bb-center">$1</div>')
      .replace(/\[align=right\]([\s\S]*?)\[\/align\]/gi,    '<div class="bb-right">$1</div>')
      .replace(/\[align=left\]([\s\S]*?)\[\/align\]/gi,     '<div class="bb-left">$1</div>')
      .replace(/\[center\]([\s\S]*?)\[\/center\]/gi,        '<div class="bb-center">$1</div>')
      .replace(/\[url=([^\]]+)\]([\s\S]*?)\[\/url\]/gi,     (m,u,t) => `<a href="${sanitiseAttr(sanitiseUrl(u))}" target="_blank" rel="noopener noreferrer">${t}</a>`)
      .replace(/\[url\]([\s\S]*?)\[\/url\]/gi,              (m,u)   => `<a href="${sanitiseAttr(sanitiseUrl(u))}" target="_blank" rel="noopener noreferrer">${sanitiseAttr(u)}</a>`)
      .replace(/\[email\]([\s\S]*?)\[\/email\]/gi,          (m,e)   => `<a href="mailto:${sanitiseAttr(e)}">${sanitiseAttr(e)}</a>`)
      .replace(/\[img\]([\s\S]*?)\[\/img\]/gi,              (m,u)   => `<img class="bb-img" src="${sanitiseAttr(sanitiseUrl(u))}" alt="" onerror="this.style.display='none'" />`)
      .replace(/\[video=youtube\]([\s\S]*?)\[\/video\]/gi,  (m,url) => {
        const clean = url.trim();
        const match = clean.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
        const sid = sanitiseAttr(match ? match[1] : clean);
        return `<div class="bb-video"><iframe src="https://www.youtube.com/embed/${sid}" title="YouTube video" frameborder="0" allowfullscreen></iframe></div>`;
      })
      .replace(/\[quote=([^\]]+)\]([\s\S]*?)\[\/quote\]/gi, (m,u,t) => `<div class="bb-quote"><strong>@${sanitiseAttr(u)}@</strong>${t}</div>`)
      .replace(/\[quote\]([\s\S]*?)\[\/quote\]/gi,          '<div class="bb-quote">$1</div>')
      .replace(/\[code\]([\s\S]*?)\[\/code\]/gi,            '<code class="bb-code">$1</code>')
      .replace(/\[php\]([\s\S]*?)\[\/php\]/gi,              '<code class="bb-code">$1</code>')
      .replace(/\[hide\]([\s\S]*?)\[\/hide\]/gi,            (m,t) => spoilerHtml('Spoiler (Click to View)', t))
      .replace(/\[spoiler=([^\]]+)\]([\s\S]*?)\[\/spoiler\]/gi, (m,l,t) => spoilerHtml(sanitiseAttr(l), t))
      .replace(/\[spoiler\]([\s\S]*?)\[\/spoiler\]/gi,      (m,t) => spoilerHtml('Spoiler (Click to View)', t))
      .replace(/\[hr\]/gi, '<hr/>')
      .replace(/\[list=1\]([\s\S]*?)\[\/list\]/gi, (m,inner) => '<ol>' + inner.replace(/\[\*\](.*?)(?=\[\*\]|\[\/list\]|$)/gs, '<li>$1</li>') + '</ol>')
      .replace(/\[list\]([\s\S]*?)\[\/list\]/gi,   (m,inner) => '<ul>' + inner.replace(/\[\*\](.*?)(?=\[\*\]|\[\/list\]|$)/gs, '<li>$1</li>') + '</ul>')
      .replace(/\n/g, '<br>');
  }

  function spoilerHtml(label, body) {
    return `<div class="bb-spoiler"><div class="bb-spoiler-title" data-label="${label}">▶ ${label}</div><div class="bb-spoiler-body">${body}</div></div>`;
  }

  // Spoiler toggle — delegated since preview is re-rendered
  preview.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    const title = e.target.closest('.bb-spoiler-title');
    if (!title) return;
    const body  = title.nextElementSibling;
    const label = title.dataset.label || 'Spoiler';
    const open  = body.style.getPropertyValue('display') === 'block';
    open ? body.style.removeProperty('display') : body.style.setProperty('display', 'block', 'important');
    title.textContent   = (open ? '▶ ' : '▼ ') + label;
    title.dataset.label = label;
  });

  // ── Update preview + char count ───────────────────────────────────────────
  function updateAll() {
    const val = editor.value;

    // Snapshot which spoilers are currently open before re-render
    const openSpoilers = new Set();
    preview.querySelectorAll('.bb-spoiler-body').forEach((body, i) => {
      if (body.style.getPropertyValue('display') === 'block') openSpoilers.add(i);
    });

    preview.innerHTML = val.trim() ? bbToHtml(val) : '<span class="hfbb-preview-empty">// preview renders here as you type...</span>';

    // Restore open spoiler states after re-render
    if (openSpoilers.size) {
      preview.querySelectorAll('.bb-spoiler').forEach((spoiler, i) => {
        if (openSpoilers.has(i)) {
          const title = spoiler.querySelector('.bb-spoiler-title');
          const body  = spoiler.querySelector('.bb-spoiler-body');
          const label = title.dataset.label || 'Spoiler';
          body.style.setProperty('display', 'block', 'important');
          title.textContent   = '▼ ' + label;
          title.dataset.label = label;
        }
      });
    }

    const words = val.trim() ? val.trim().split(/\s+/).length : 0;
    const imgCount = (val.match(/\[img\]/gi) || []).length;
    const imgWarn  = imgCount > 0
      ? ` · <span style="color:${imgCount >= 15 ? '#ff4444' : imgCount >= 12 ? '#ffaa00' : '#6a9fb5'}">${imgCount}/15 img${imgCount >= 15 ? ' ⚠' : ''}</span>`
      : '';
    charCount.innerHTML = `${val.length.toLocaleString()} chars · ${words.toLocaleString()} words${imgWarn}`;

    // Keep native textarea in sync so HF's form submits correctly
    nativeTextarea.value = val;
  }

  // ── Keyboard shortcuts ────────────────────────────────────────────────────
  editor.addEventListener('keydown', function(e) {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'b') { e.preventDefault(); wrap('b'); }
      if (e.key === 'i') { e.preventDefault(); wrap('i'); }
      if (e.key === 'u') { e.preventDefault(); wrap('u'); }
      if (e.key === 's') { e.preventDefault(); wrap('s'); }
    }
  });

  editor.addEventListener('input', function() {
    chrome.storage.local.set({ hfbb_content: editor.value });
    updateAll();
  });

  // ── Toolbar button events ─────────────────────────────────────────────────
  function toolbarHandler(e) {
    e.preventDefault();
    e.stopPropagation();
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;

    if (action === 'wrap')    { wrap(btn.dataset.tag); }
    if (action === 'align')   { wrapAttr('align', btn.dataset.align); }
    if (action === 'hr')      {
      saveUndo();
      const { start } = getSel();
      editor.value = editor.value.slice(0, start) + '\n[hr]\n' + editor.value.slice(start);
      updateAll(); editor.focus();
    }
    if (action === 'heading') {
      const size = btn.dataset.level === '1' ? 22 : 17;
      insertAtCursor(`[size=${size}][b]`, 'Heading', `[/b][/size]`);
    }
    if (action === 'mention') {
      showModal('Mention username:', '', function(user) {
        if (user === null) return;
        insertRaw(`@${user || 'username'}@`);
      });
    }
    if (action === 'spoiler') {
      showModal('Spoiler label (leave blank for default):', '', function(title) {
        if (title === null) return;
        const open = title.trim() ? `[spoiler=${title.trim()}]\n` : `[spoiler]\n`;
        insertAtCursor(open, 'Hidden content here', '\n[/spoiler]');
      });
    }
    if (action === 'list') {
      saveUndo();
      const { start, end, text } = getSel();
      const lines = text ? text.split('\n').filter(l => l.trim()) : ['Item 1', 'Item 2', 'Item 3'];
      const items = lines.map(l => `[*]${l.trim()}`).join('\n');
      const tag = `[${btn.dataset.type}]\n${items}\n[/list]`;
      editor.value = editor.value.slice(0, start) + tag + editor.value.slice(end);
      updateAll(); editor.focus();
    }
    if (action === 'link') {
      showModal('URL:', 'https://', function(url) {
        if (!url) return;
        const sel = getSel().text;
        if (sel) { insertAtCursor(`[url=${url}]`, sel, '[/url]'); }
        else {
          showModal('Link label:', url, function(label) {
            insertAtCursor(`[url=${url}]`, label || url, '[/url]');
          });
        }
      });
    }
    if (action === 'img') {
      showModal('Image URL:', 'https://', function(url) {
        if (!url) return;
        insertRaw(`[img]${url}[/img]`);
      });
    }
    if (action === 'video') {
      showModal('YouTube URL:', 'https://www.youtube.com/watch?v=', function(url) {
        if (!url) return;
        insertRaw(`[video=youtube]${url}[/video]`);
      });
    }
  }
  document.getElementById('hfbb-toolbar-row1').addEventListener('click', toolbarHandler);
  document.getElementById('hfbb-toolbar-row2').addEventListener('click', toolbarHandler);

  // Size & font selects
  document.getElementById('hfbb-size-select').addEventListener('change', function() {
    if (this.value) { wrapAttr('size', this.value); }
    this.selectedIndex = 0;
  });

  document.getElementById('hfbb-font-select').addEventListener('change', function() {
    if (this.value) { wrapAttr('font', this.value); }
    this.selectedIndex = 0;
  });

  // Color
  document.getElementById('hfbb-color-apply').addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    wrapAttr('color', document.getElementById('hfbb-color-pick').value);
  });

  // Undo / Clear
  document.getElementById('hfbb-undo-btn').addEventListener('click', function(e) { e.preventDefault(); e.stopPropagation(); undoLast(); });
  document.getElementById('hfbb-clear-btn').addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!editor.value) return;
    showConfirm('Clear the editor? This cannot be undone.', function(yes) {
      if (!yes) return;
      saveUndo();
      editor.value = '';
      chrome.storage.local.remove('hfbb_content');
      updateAll();
      editor.focus();
    });
  });

  // Copy buttons
  document.getElementById('hfbb-copy-btn').addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(editor.value).then(() => toast('✓ BBCode copied to clipboard'));
  });

  document.getElementById('hfbb-sig-btn').addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(editor.value.replace(/\n/g, '').trim())
      .then(() => toast('✓ Signature BBCode copied'));
  });

  // "Send to HF Editor" — reveals the native HF editor with content pre-filled
  const pasteBtn = document.getElementById('hfbb-paste-btn');
  const backBtn  = document.getElementById('hfbb-back-btn');
  const flashTarget = nativeTable || nativeRow || nativeTextarea;

  function showNativeEditor() {
    // 1. Write BBCode into the native textarea (MyBB reads this on form submit)
    nativeTextarea.value = editor.value;
    nativeTextarea.dispatchEvent(new Event('input',  { bubbles: true }));
    nativeTextarea.dispatchEvent(new Event('change', { bubbles: true }));

    // 2. Reveal the native HF editor
    nativeTextarea.style.display = '';
    if (nativeTable) nativeTable.style.display = '';
    else if (nativeRow) nativeRow.style.display = '';

    // 3. Flash highlight via CSS class — self-removing, no setTimeout needed
    flashTarget.classList.add('hfbb-flash');
    flashTarget.addEventListener('animationend', () => flashTarget.classList.remove('hfbb-flash'), { once: true });

    // 4. Scroll smoothly to the native editor
    flashTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // 5. Swap buttons
    pasteBtn.style.display = 'none';
    backBtn.style.setProperty('display', 'inline-flex', 'important');

    toast('✓ HF editor ready — preview or post below!');
  }

  function hideNativeEditor() {
    // 1. Re-hide the native editor
    nativeTextarea.style.display = 'none';
    if (nativeTable) nativeTable.style.display = 'none';
    else if (nativeRow) nativeRow.style.display = 'none';

    // 2. Scroll back up to the formatter
    wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // 3. Swap buttons back
    pasteBtn.style.display = '';
    backBtn.style.setProperty('display', 'none', 'important');

    editor.focus();
    toast('↩ Back in formatter');
  }

  pasteBtn.addEventListener('click', function(e) { e.preventDefault(); e.stopPropagation(); showNativeEditor(); });
  backBtn.addEventListener('click',  function(e) { e.preventDefault(); e.stopPropagation(); hideNativeEditor(); });

  // ── Templates ─────────────────────────────────────────────────────────────
  const templates = {
    blank: '',
    release: `[size=24][b]Tool Name v1.0[/b][/size]\n[size=12][color=#a0a8b8]Category | Free / Premium | Platform[/color][/size]\n[hr]\n\n[size=16][b]Overview[/b][/size]\nBrief description of what the tool does and why it's useful.\n\n[hr]\n\n[size=16][b]Features[/b][/size]\n[list]\n[*]Feature one\n[*]Feature two\n[*]Feature three\n[/list]\n\n[hr]\n\n[size=16][b]Download[/b][/size]\n[url=https://your-link-here.com]Download Link[/url]\n\n[size=12][color=#a0a8b8]VirusTotal: [url=https://virustotal.com]Scan[/url][/color][/size]\n\n[hr]\n\n[size=16][b]Screenshots[/b][/size]\n[spoiler=Click to view screenshots]\n[img]https://i.imgur.com/your-screenshot.png[/img]\n[/spoiler]\n\n[hr]\n[size=12][color=#a0a8b8]Any issues? Reply below or PM me.[/color][/size]`,
    tutorial: `[size=24][b][TUT] How to — Title Here[/b][/size]\n[size=12][color=#a0a8b8]Difficulty: Beginner · Time: ~X minutes[/color][/size]\n[hr]\n\n[size=16][b]Introduction[/b][/size]\nExplain what this tutorial covers and who it's for.\n\n[hr]\n\n[size=16][b]Requirements[/b][/size]\n[list]\n[*]Requirement one\n[*]Requirement two\n[/list]\n\n[hr]\n\n[size=16][b]Step 1 — Getting started[/b][/size]\nDescription of step 1.\n\n[code]example command or code here[/code]\n\n[size=16][b]Step 2 — Next step[/b][/size]\nDescription of step 2.\n\n[hr]\n\n[size=16][b]Conclusion[/b][/size]\nWrap up and next steps.\n\n[size=12][color=#a0a8b8]Questions? Post below.[/color][/size]`,
    review: `[size=24][b]Review — Product/Service Name[/b][/size]\n[size=12][color=#a0a8b8]Reviewed by [b]YourName[/b] · Date[/color][/size]\n[hr]\n\n[size=16][b]Overview[/b][/size]\nBrief intro about what you're reviewing.\n\n[hr]\n\n[size=16][b]Pros[/b][/size]\n[list]\n[*][color=#00ff41]Pro one[/color]\n[*][color=#00ff41]Pro two[/color]\n[/list]\n\n[size=16][b]Cons[/b][/size]\n[list]\n[*][color=#ff3333]Con one[/color]\n[*][color=#ff3333]Con two[/color]\n[/list]\n\n[hr]\n\n[size=16][b]Verdict[/b][/size]\nYour overall verdict here.\n\n[size=20][b]Rating: 8/10[/b][/size]`,
    question: `[size=20][b]Question / Issue Title[/b][/size]\n[hr]\n\n[size=16][b]What I'm trying to do[/b][/size]\nExplain what you're trying to achieve.\n\n[size=16][b]What I've tried[/b][/size]\n[list]\n[*]Thing I tried\n[*]Another thing I tried\n[/list]\n\n[size=16][b]Error / Problem[/b][/size]\n[code]Paste your error message or code here[/code]\n\n[hr]\n[size=12][color=#a0a8b8]Any help appreciated. +rep for useful answers.[/color][/size]`,
    selling: `[size=24][b]Service / Product Name[/b][/size]\n[size=12][color=#ffaa00]SELLING | Category[/color][/size]\n[hr]\n\n[size=16][b]What I'm offering[/b][/size]\nDescription of your service or product.\n\n[hr]\n\n[size=16][b]Pricing[/b][/size]\n[list]\n[*]Basic — $X\n[*]Standard — $X\n[*]Premium — $X\n[/list]\n\n[hr]\n\n[size=16][b]Payment methods[/b][/size]\nBTC · ETH · PayPal · etc.\n\n[size=16][b]Delivery[/b][/size]\nEstimated delivery time.\n\n[hr]\n\n[size=16][b]Vouches[/b][/size]\n[spoiler=Click to view vouches]\nAdd vouches here.\n[/spoiler]\n\n[hr]\n[size=12][color=#a0a8b8]PM me to order. No refunds once delivered.[/color][/size]`,
    intro: `[size=22][b]Hey HF — I'm [YourName][/b][/size]\n[hr]\n\n[size=16][b]About me[/b][/size]\nBrief intro about yourself.\n\n[size=16][b]Interests[/b][/size]\n[list]\n[*]Interest one\n[*]Interest two\n[/list]\n\n[size=16][b]Why I joined[/b][/size]\nWhat brought you to HF.\n\n[hr]\n[size=12][color=#a0a8b8]Happy to be here. Feel free to hit me up.[/color][/size]`,
  };

  document.getElementById('hfbb-template-bar').addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    const chip = e.target.closest('[data-tmpl]');
    if (!chip) return;
    const name = chip.dataset.tmpl;
    if (name === 'blank') {
      if (!editor.value) return;
      showConfirm('Clear the editor?', function(yes) {
        if (!yes) return;
        saveUndo();
        editor.value = '';
        chrome.storage.local.remove('hfbb_content');
        updateAll();
        editor.focus();
        toast('Editor cleared');
      });
    } else {
      function doLoad() {
        saveUndo();
        editor.value = templates[name] || '';
        chrome.storage.local.set({ hfbb_content: editor.value });
        updateAll();
        editor.focus();
        toast('Template loaded');
      }
      if (editor.value) {
        showConfirm('Load template? This will replace your current content.', function(yes) {
          if (!yes) return;
          doLoad();
        });
      } else {
        doLoad();
      }
    }
  });

  // ── Modal helper ──────────────────────────────────────────────────────────
  function showModal(label, defaultVal, cb) {
    const overlay = document.createElement('div');
    overlay.className = 'hfbb-modal-overlay';

    overlay.innerHTML = `
      <div class="hfbb-modal-box">
        <div class="hfbb-modal-label">${label}</div>
        <input class="hfbb-modal-input" type="text" value="${defaultVal}" />
        <div class="hfbb-modal-btns">
          <button class="hfbb-modal-cancel">Cancel</button>
          <button class="hfbb-modal-ok">OK</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    const input  = overlay.querySelector('.hfbb-modal-input');
    const okBtn  = overlay.querySelector('.hfbb-modal-ok');
    const canBtn = overlay.querySelector('.hfbb-modal-cancel');

    input.focus(); input.select();

    function done(val) { document.body.removeChild(overlay); cb(val); }
    okBtn.addEventListener('click',  () => done(input.value));
    canBtn.addEventListener('click', () => done(null));
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter')  { e.preventDefault(); e.stopPropagation(); done(input.value); }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(null); }
    });
  }

  // showConfirm: confirm-style (no input, just Yes/Cancel)
  function showConfirm(label, cb) {
    const overlay = document.createElement('div');
    overlay.className = 'hfbb-modal-overlay';
    overlay.innerHTML = `
      <div class="hfbb-modal-box">
        <div class="hfbb-modal-label">${label}</div>
        <div class="hfbb-modal-btns">
          <button class="hfbb-modal-cancel">Cancel</button>
          <button class="hfbb-modal-ok">Yes, continue</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    const okBtn  = overlay.querySelector('.hfbb-modal-ok');
    const canBtn = overlay.querySelector('.hfbb-modal-cancel');
    okBtn.focus();
    function done(val) { document.body.removeChild(overlay); cb(val); }
    okBtn.addEventListener('click',  () => done(true));
    canBtn.addEventListener('click', () => done(false));
    overlay.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); } });
  }

  // ── Toast ─────────────────────────────────────────────────────────────────
  const toastEl = document.createElement('div');
  toastEl.id = 'hfbb-toast';
  document.body.appendChild(toastEl);

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('hfbb-show');
    setTimeout(() => toastEl.classList.remove('hfbb-show'), 2000);
  }

  // ── Restore saved content ─────────────────────────────────────────────────
  chrome.storage.local.get('hfbb_content', function(result) {
    if (result.hfbb_content) {
      editor.value = result.hfbb_content;
      updateAll();
    }
  });

  // ── Initial render ────────────────────────────────────────────────────────
  updateAll();


  // ── ResizeObserver: collapse preview panel when wrapper is too narrow ────────
  const previewSide = document.getElementById('hfbb-preview-side');
  const editorSide  = document.getElementById('hfbb-editor-side');
  const body        = document.getElementById('hfbb-body');

  function checkWidth(width) {
    if (width < 640) {
      if (previewSide) previewSide.style.setProperty('display', 'none', 'important');
      if (body)        body.style.setProperty('grid-template-columns', '1fr', 'important');
      if (editorSide)  editorSide.style.setProperty('border-right', 'none', 'important');
    } else {
      if (previewSide) previewSide.style.removeProperty('display');
      if (body)        body.style.removeProperty('grid-template-columns');
      if (editorSide)  editorSide.style.removeProperty('border-right');
    }
  }

  const ro = new ResizeObserver(entries => {
    for (const entry of entries) checkWidth(entry.contentRect.width);
  });
  ro.observe(wrapper);
  checkWidth(wrapper.getBoundingClientRect().width);

  // These CSS variables override the extension's default cyan theme
  // with HackForums' exact dark palette so it blends into the site
  const hfBlendCSS = `
    /* ── HF Blend: match HackForums' exact charcoal/green palette ── */

    #hfbb-wrapper {
      --surface:    #2e2e2e;
      --surface2:   #333333;
      --surface3:   #282828;
      --border:     #1a1a1a;
      --border2:    #444444;
      --accent:     #3cd837;
      --accent-dim: rgba(60,216,55,0.10);
      --green:      #3cd837;
      --green-dim:  rgba(60,216,55,0.08);
      --amber:      #ffaa00;
      --amber-dim:  rgba(255,170,0,0.10);
      --red:        #ff3333;
      --text:       #efefef;
      --muted:      #999999;
      --faint:      #3a3a3a;
    }

    #hfbb-header { background: #282828 !important; border-color: #1a1a1a !important; border-bottom-color: #444444 !important; }
    .hfbb-logo { color: #efefef !important; }
    .hfbb-logo-dot { background: #3cd837 !important; box-shadow: 0 0 6px #3cd837 !important; }
    .hfbb-badge { border-color: #444444 !important; color: #999999 !important; }
    #hfbb-theme-btn { border-color: #444444 !important; color: #999999 !important; }
    #hfbb-theme-btn:hover { border-color: #3cd837 !important; color: #3cd837 !important; background: rgba(60,216,55,0.10) !important; }
    #hfbb-theme-btn.hfbb-theme-active { border-color: #3cd837 !important; color: #3cd837 !important; background: rgba(60,216,55,0.12) !important; box-shadow: 0 0 8px rgba(60,216,55,0.25) !important; }

    .hfbb-toolbar-row { background: #333333 !important; border-bottom-color: #1a1a1a !important; }
    #hfbb-toolbar-row2 { background: #2a2a2a !important; }
    .hfbb-toolbar-row::-webkit-scrollbar { display: none !important; }
    .hfbb-tb-sep { background: #444444 !important; }

    .hfbb-tb-btn { color: #efefef !important; background: transparent !important; border-color: transparent !important; }
    .hfbb-tb-btn:hover { background: rgba(60,216,55,0.08) !important; border-color: #3cd837 !important; color: #3cd837 !important; }
    .hfbb-tb-btn:active { background: rgba(60,216,55,0.15) !important; border-color: #3cd837 !important; color: #3cd837 !important; }
    .hfbb-tb-select { background: #282828 !important; border-color: #444444 !important; color: #efefef !important; }
    .hfbb-tb-select:hover, .hfbb-tb-select:focus { border-color: #3cd837 !important; }
    .hfbb-apply-btn { color: #999999 !important; border-color: #444444 !important; background: transparent !important; }
    .hfbb-apply-btn:hover { border-color: #3cd837 !important; color: #3cd837 !important; background: rgba(60,216,55,0.08) !important; }

    #hfbb-editor { background: #2e2e2e !important; color: #efefef !important; border-bottom-color: #1a1a1a !important; }
    #hfbb-editor:focus { background: #282828 !important; }
    #hfbb-editor::placeholder { color: #666666 !important; }

    #hfbb-editor-footer { background: #333333 !important; border-bottom-color: #1a1a1a !important; }
    #hfbb-char-count { color: #999999 !important; }
    .hfbb-sm-btn { border-color: #444444 !important; color: #999999 !important; background: transparent !important; }
    .hfbb-sm-btn:hover { border-color: #3cd837 !important; color: #3cd837 !important; }

    #hfbb-copy-bar { background: #333333 !important; border-bottom-color: #1a1a1a !important; }
    .hfbb-copy-btn { border-color: #3cd837 !important; background: rgba(60,216,55,0.08) !important; color: #3cd837 !important; }
    .hfbb-copy-btn:hover { background: rgba(60,216,55,0.15) !important; }
    .hfbb-copy-btn.hfbb-paste-btn { border-color: #ffaa00 !important; background: rgba(255,170,0,0.08) !important; color: #ffaa00 !important; }
    .hfbb-copy-btn.hfbb-paste-btn:hover { background: rgba(255,170,0,0.15) !important; }
    .hfbb-copy-btn.hfbb-green-btn { border-color: #3cd837 !important; background: rgba(60,216,55,0.08) !important; color: #3cd837 !important; }
    .hfbb-copy-btn.hfbb-green-btn:hover { background: rgba(60,216,55,0.15) !important; }

    #hfbb-template-bar { background: #333333 !important; }
    .hfbb-tmpl-label { color: #999999 !important; }
    .hfbb-tmpl-chip { background: #282828 !important; border-color: #444444 !important; color: #999999 !important; }
    .hfbb-tmpl-chip:hover { border-color: #3cd837 !important; color: #3cd837 !important; background: rgba(60,216,55,0.08) !important; }

    #hfbb-preview-side { background: #282828 !important; }
    #hfbb-preview-header { background: #333333 !important; border-bottom-color: #1a1a1a !important; color: #999999 !important; }
    .hfbb-preview-live { color: #3cd837 !important; }
    .hfbb-live-dot { background: #3cd837 !important; box-shadow: 0 0 5px #3cd837 !important; }
    #hfbb-preview-box { color: #cccccc !important; }
    .hfbb-preview-empty { color: #666666 !important; }

    .hfbb-modal-box { background: #2e2e2e !important; border-top-color: #3cd837 !important; border-color: #1a1a1a !important; }
    .hfbb-modal-label { color: #efefef !important; }
    .hfbb-modal-input { background: #282828 !important; border-color: #444444 !important; color: #efefef !important; }
    .hfbb-modal-input:focus { border-color: #3cd837 !important; }
    .hfbb-modal-ok { border-color: #3cd837 !important; background: rgba(60,216,55,0.10) !important; color: #3cd837 !important; }
    .hfbb-modal-cancel { border-color: #444444 !important; color: #999999 !important; background: transparent !important; }

    #hfbb-toast { border-color: #3cd837 !important; color: #3cd837 !important; background: #2e2e2e !important; }
  `;

  const THEME_ID  = 'hfbb-hf-theme';
  const THEME_KEY = 'hfbb_theme_on';

  let themeActive = false;

  function applyTheme() {
    if (document.getElementById(THEME_ID)) return;
    const style = document.createElement('style');
    style.id = THEME_ID;
    style.textContent = hfBlendCSS;
    document.head.appendChild(style);
    themeActive = true;
    const btn = document.getElementById('hfbb-theme-btn');
    if (btn) btn.classList.add('hfbb-theme-active');
    chrome.storage.local.set({ [THEME_KEY]: true });
    toast('\u2713 HF theme applied');
  }

  function removeTheme() {
    const el = document.getElementById(THEME_ID);
    if (el) el.remove();
    themeActive = false;
    const btn = document.getElementById('hfbb-theme-btn');
    if (btn) btn.classList.remove('hfbb-theme-active');
    chrome.storage.local.set({ [THEME_KEY]: false });
    toast('Switched to default theme');
  }

  const themeBtn = document.getElementById('hfbb-theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      themeActive ? removeTheme() : applyTheme();
    });
  }

  chrome.storage.local.get(THEME_KEY, function(result) {
    if (result[THEME_KEY]) applyTheme();
  });


})();

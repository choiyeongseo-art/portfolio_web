(() => {
  'use strict';
  if (document.getElementById('dashboard-chatbot')) return;
  const KEY = 'dashboard-chatbot:v1';
  const script = document.currentScript;
  const dataUrl = new URL('../../data/chatbot.json', script.src);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const button = (label, action) => {
    const node = el('button', '', label); node.type = 'button';
    node.addEventListener('click', action); return node;
  };
  const launcher = button('', () => setOpen(panel.hidden));
  launcher.className = 'chat-launcher';
  launcher.setAttribute('aria-label', '챗봇 안내');
  const launcherIcon = el('img');
  launcherIcon.src = new URL('../images/common/naru-chat-robot.svg', script.src);
  launcherIcon.alt = '';
  launcherIcon.width = 48;
  launcherIcon.height = 48;
  launcher.append(launcherIcon);
  launcher.setAttribute('aria-controls', 'dashboard-chatbot');
  launcher.setAttribute('aria-expanded', 'false');
  const panel = el('section', 'chat-panel'); panel.id = 'dashboard-chatbot';
  panel.hidden = true; panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', '포트폴리오 안내 챗봇');
  const header = el('header', 'chat-header');
  const title = el('h2', '', '포트폴리오 안내');
  const close = button('닫기 ×', () => setOpen(false));
  header.append(title, close);
  const body = el('div', 'chat-body');
  const history = el('details', 'chat-history');
  history.hidden = true;
  const historyMessages = el('div', 'chat-history-messages');
  history.append(el('summary', '', '이전 대화'), historyMessages);
  const log = el('div', 'chat-log');
  log.hidden = true;
  log.setAttribute('role', 'log'); log.setAttribute('aria-label', '대화 내용'); log.setAttribute('aria-live', 'polite');
  const options = el('div', 'chat-options');
  options.setAttribute('aria-label', '안내 메뉴');
  const navigation = el('nav', 'chat-navigation');
  navigation.setAttribute('aria-label', '대화 관리');
  const inputForm = el('form', 'chat-input');
  const input = el('input'); input.type = 'text'; input.maxLength = 300;
  input.placeholder = '프로젝트로 이동할래';
  input.setAttribute('aria-label', '질문 입력');
  const send = el('button'); send.type = 'submit'; send.disabled = true;
  send.setAttribute('aria-label', '전송');
  send.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M22 2 9.5 14.5M22 2l-8 20-4.5-7.5L2 10l20-8Z"/></svg>';
  inputForm.append(input, send);
  body.append(history, log, options);
  panel.append(header, body, navigation, inputForm);
  document.body.append(launcher, panel);
  let data, state, refreshing = false, lastFetched = -Infinity;
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); }
    catch { /* The current conversation is still available in memory. */ }
  }
  function setOpen(open) {
    panel.hidden = !open; launcher.setAttribute('aria-expanded', String(open));
    if (state) { state.open = open; save(); }
    if (open) { input.focus({preventScroll:true}); } else launcher.focus();
    if (open && data) refreshData();
  }
  function fresh() { return {version:data.version, node:'home', messages:[], open:!panel.hidden}; }
  function restore() {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY));
      if (s?.version === data.version && Object.hasOwn(data.nodes,s.node) && typeof s.open === 'boolean' &&
          Array.isArray(s.messages) && s.messages.length <= 100 && s.messages.every(m => ['bot','user'].includes(m.role) && typeof m.text === 'string' && m.text.length <= 3000)) return s;
    } catch { /* Missing, corrupt or unavailable session: start at the menu. */ }
    return fresh();
  }
  function add(role, text) { state.messages.push({role,text}); state.messages = state.messages.slice(-100); }
  function visit(id, label) {
    if (!Object.hasOwn(data.nodes, id)) return;
    if (label) add('user', label);
    state.node = id;
    const answer = data.nodes[id].answer;
    if (id !== 'home' && answer) add('bot', answer);
    save(); render();
  }
  function render() {
    const messages = state.messages.filter(m => m.role !== 'bot' || m.text !== data.nodes.home.answer);
    log.hidden = !messages.length;
    const createMessage = m => el('p', 'chat-message chat-message--' + m.role, m.text);
    const recentCount = messages.at(-1)?.role === 'bot' && messages.at(-2)?.role === 'user' ? 2 : 1;
    const earlier = messages.slice(0, -recentCount);
    history.hidden = !earlier.length;
    history.open = false;
    historyMessages.replaceChildren(...earlier.map(createMessage));
    log.replaceChildren(...messages.slice(-recentCount).map(createMessage));
    options.replaceChildren();
    const node = data.nodes[state.node];
    const file = location.pathname.split('/').pop() || 'index.html';
    const query = new URLSearchParams(location.search);
    const projectGuide = 'site_' + query.get('collection') + '_' + query.get('project');
    const guide = file === 'project.html' && Object.hasOwn(data.nodes,projectGuide) ? projectGuide : data.pageGuides?.[file];
    if (guide && guide !== state.node && Object.hasOwn(data.nodes,guide)) {
      const context = button('현재 페이지 안내 ↗', () => visit(guide,'현재 페이지 안내'));
      context.className = 'chat-context'; options.append(context);
    }
    const choices = el('div', 'chat-choices');
    node.buttons.forEach(b => choices.append(button(b.label, () => visit(b.next, b.label))));
    options.append(choices);
    if (node.links?.length) {
      const links = el('div','chat-page-links');
      links.setAttribute('aria-label','관련 페이지');
      node.links.forEach(link => {
        const target = new URL(link.href, new URL('../../',script.src));
        if (target.origin !== location.origin || !/\.html$/.test(target.pathname)) return;
        const a=el('a','chat-page-link',link.label+' ↗');a.href=target.href;links.append(a);
      });
      options.append(links);
    }
    navigation.replaceChildren();
    navigation.append(button(data.controls.reset, () => {
      state = fresh(); input.value = ''; save(); render();
    }));
    body.scrollTop = 0;
  }
  const normalize = value => value.normalize('NFKC').toLocaleLowerCase('ko').replace(/[\s\p{P}\p{S}]/gu, '');
  inputForm.addEventListener('submit', event => {
    event.preventDefault();
    const question = input.value.trim(); if (!data || !question) return;
    input.value = '';
    // Longest matching phrase wins. Ties use the stable order in the JSON.
    const normalized = normalize(question);
    const matches = Object.entries(data.nodes).map(([id,n]) => ({id,score:Math.max(0,...n.keywords.map(k => normalized.includes(normalize(k)) ? normalize(k).length : 0))})).filter(m => m.score > 0).sort((a,b) => b.score-a.score);
    if (matches.length) visit(matches[0].id, question);
    else {
      add('user',question); state.node = 'home';
      add('bot',data.fallback); save(); render();
    }
  });
  panel.addEventListener('keydown', event => { if (event.key === 'Escape') { event.stopPropagation(); setOpen(false); } });
  async function refreshData() {
    if (refreshing || (data && performance.now() - lastFetched < 30000)) return;
    refreshing = true;
    try {
    const response = await fetch(dataUrl, {cache:'no-cache'});
    if (!response.ok) throw new Error();
    const json = await response.json();
    lastFetched = performance.now();
    // Refuse incomplete branching data so an edit cannot silently lead to a missing answer.
    if (!json.nodes?.home || !json.controls || !json.fallback) throw new Error();
    Object.values(json.nodes).forEach(n => {
      if (typeof n.answer !== 'string' || !Array.isArray(n.keywords) || !n.keywords.every(k => typeof k === 'string' && normalize(k)) ||
        !Array.isArray(n.buttons) || !n.buttons.every(b => typeof b.label === 'string' && Object.hasOwn(json.nodes,b.next))) throw new Error();
    });
    if (data?.version === json.version) return;
    const updated = !!data;
    data = json; title.textContent = data.title;
    state = updated ? fresh() : restore();
    panel.hidden = !state.open; launcher.setAttribute('aria-expanded', String(state.open));
    if (updated) save();
    send.disabled = false; render();
    } catch {
      if (!data) {
        log.hidden = false;
        log.textContent = '안내를 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.';
      }
    } finally {refreshing=false;}
  }
  refreshData();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshData();});
})();

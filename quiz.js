(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const letters = "ABCD";
  const bank = window.QUESTION_BANK?.questions || [];
  const chapters = [...new Set(bank.map(q => q.chapter))].sort();
  const ids = new Set(bank.map(q => q.id));
  if (chapters.length !== 4 || bank.length !== ids.size ||
      bank.some(q => !q.q || q.options?.length !== 4 || !q.options.every(Boolean) ||
        !/^[A-D](, [A-D])*$/.test(q.answer))) {
    $("bankInfo").textContent = "Dữ liệu câu hỏi bị thiếu hoặc không hợp lệ. Hãy tải lại trang.";
    return;
  }

  function el(tag, text = "", cls = "") {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    node.textContent = text;
    return node;
  }
  function shuffle(input) {
    const a = input.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Draw distinct prompts first. Bundle only clearly repeated wording.
  const variants = new Map();
  const norm = text => text.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^0-9a-z]+/g," ").trim();
  const questionWords = bank.map(q => norm(q.q).split(" "));
  for (let i=0; i<bank.length; i++) {
    const a=new Set(questionWords[i]);
    for (let j=i+1; j<bank.length; j++) {
      const b=new Set(questionWords[j]);
      const shared=[...a].filter(w => b.has(w)).length;
      if (shared/Math.min(a.size,b.size) >= .97) {
        variants.set(bank[j].id, bank[i].id);
        questionWords[j] = [bank[i].id];
      }
    }
  }
  function pick(pool, count) {
    const seen = new Set(), preferred = [], rest = [];
    for (const q of shuffle(pool)) {
      const key = variants.get(q.id) || norm(q.q);
      (seen.has(key) ? rest : preferred).push(q);
      seen.add(key);
    }
    return preferred.concat(rest).slice(0, count);
  }

  // A choice keeps its original key through shuffling. Never compare answer text.
  function prepare(q) {
    const keys = q.answer.split(", ");
    const options = q.options.map((text,i) => ({key:letters[i], text}));
    const refs = [q.q, ...q.options, q.explanation].join(" ");
    const fixed = /(^|[^\p{L}\d])[A-D](?![\p{L}\d])|tất cả|(?:cả|trên|dưới|đầu|cuối) (?:ba|[234]|đều)|(?:câu|ý|phương án|đáp án|lựa chọn) (?:trên|dưới|còn lại|khác)|đều (?:đúng|sai)/iu.test(refs);
    return {...q, keys, multi:keys.length > 1,
      options:$("mix").checked && !fixed ? shuffle(options) : options,
      selected:new Set(), checked:false};
  }
  function correct(q) {
    return q.selected.size === q.keys.length && q.keys.every(k => q.selected.has(k));
  }
  function describe(q, keys) {
    return q.options.flatMap((opt,i) => keys.has(opt.key) ? [letters[i]+". "+opt.text] : []).join(" / ");
  }
  let filtered = bank, byChapter = [];
  function kindMatch(q, kind) {
    return kind === "Đề thi/bài tập+Bổ sung từ đề"
      ? q.kind === "Đề thi/bài tập" || q.kind === "Bổ sung từ đề"
      : q.kind === kind;
  }
  function changeBank() {
    const kind = $("kind").value;
    filtered = kind ? bank.filter(q => kindMatch(q, kind)) : bank;
    byChapter = chapters.map(c => filtered.filter(q => q.chapter === c));
    [...$("chapters").children].forEach((btn,i) => {
      const n = byChapter[i].length;
      btn.querySelector("small").textContent = n+" câu";
      btn.setAttribute("aria-label", chapters[i]+", "+n+" câu");
      btn.disabled = n === 0;
    });
    if (!byChapter[chapter].length) chapter = byChapter.findIndex(a => a.length);
    setMode(mode);
  }
  let mode = "chapter", chapter = 0, feedback = "instant", session = [], current = 0;
  const pool = () => mode === "all" ? filtered : byChapter[chapter];
  let advanceTimer;
  function stopAdvance() {
    clearTimeout(advanceTimer);
    $("pauseAdvance").hidden = true;
  }
  function setAuto(value) {
    stopAdvance();
    $("autoDuring").checked = $("autoNext").checked = value;
    $("autoHint").hidden = !value;
    try { localStorage.setItem("cnmt.autoNext", String(value)); } catch {}
  }
  function scheduleAdvance() {
    stopAdvance();
    if (!$("autoDuring").checked || current >= session.length-1) return;
    const target = current+1;
    $("pauseAdvance").hidden = false;
    advanceTimer = setTimeout(() => go(target), feedback === "instant" ? 2000 : 450);
  }
  $("pauseAdvance").onclick = stopAdvance;
  $("autoNext").onchange = e => setAuto(e.target.checked);
  $("autoDuring").onchange = e => { setAuto(e.target.checked); updateOptions(session[current]); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopAdvance(); });
  try { setAuto(localStorage.getItem("cnmt.autoNext") !== "false"); } catch {}
  const limit = () => pool().length;
  const count = $("countInput");
  function press(selector, test) {
    document.querySelectorAll(selector).forEach(b => b.setAttribute("aria-pressed", String(test(b))));
  }
  function setCount(n) {
    count.max = limit();
    count.value = Math.max(1, Math.min(limit(), Math.trunc(n) || 1));
    $("limit").textContent = "Tối đa " + limit() + " câu";
    refreshCount();
  }
  function refreshCount() {
    $("minus").disabled = +count.value <= 1;
    $("plus").disabled = +count.value >= limit();
    press("[data-count]", b => (b.dataset.count === "max" ? limit() : +b.dataset.count) === +count.value);
  }
  function setMode(next) {
    mode = next;
    press("[data-mode]", b => b.dataset.mode === mode);
    [...$("chapters").children].forEach((btn,i) => {
      btn.setAttribute("aria-pressed", String(mode === "chapter" && chapter === i));
      btn.classList.toggle("included", mode === "all");
    });
    setCount(+count.value);
  }
  function setFeedback(next) {
    feedback = next;
    press("[data-feedback]", b => b.dataset.feedback === feedback);
  }
  function screen(id) {
    stopAdvance();
    for (const name of ["setupScreen","quizScreen","resultScreen"]) $(name).hidden = name !== id;
    window.scrollTo(0,0);
  }
  function start() {
    setCount(+count.value);
    session = pick(pool(),+count.value).map(prepare);
    current = 0;
    $("reviewList").replaceChildren();
    $("qnav").replaceChildren(...session.map((q,i) => {
      const b = el("button",i+1);
      b.title = "Câu "+(i+1)+" · "+q.id;
      b.onclick = () => go(i);
      return b;
    }));
    screen("quizScreen");
    render();
  }
  const reveal = q => feedback === "instant" && q.checked;
  function progress() {
    const answered = session.filter(q => q.selected.size).length;
    $("progressText").textContent = "Đã trả lời "+answered+"/"+session.length;
    $("progressBar").max = session.length;
    $("progressBar").value = answered;
    const nav = $("qnav");
    session.forEach((q,i) => {
      const b = nav.children[i];
      const state = reveal(q) ? (correct(q) ? "correct" : "wrong") : q.selected.size ? "answered" : "";
      b.className = state;
      b.setAttribute("aria-current", String(i === current));
      b.setAttribute("aria-label","Câu "+(i+1)+", "+({correct:"đúng",wrong:"sai",answered:"đã chọn"}[state] || "chưa chọn"));
    });
    const active = nav.children[current];
    const delta = active.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    if (delta < 0 || delta+active.offsetHeight > nav.clientHeight) nav.scrollTop += delta-4;
  }
  function solution(q, node) {
    node.append(el("p","Đáp án đúng — "+describe(q,new Set(q.keys))),
      el("p",q.explanation),el("small",q.source));
  }
  function updateOptions(q) {
    const show = reveal(q);
    [...$("optionsBox").children].forEach((label,i) => {
      const key = q.options[i].key;
      const selected = q.selected.has(key);
      label.querySelector("input").checked = selected;
      label.classList.toggle("selected", selected);
      label.classList.toggle("correct", show && q.keys.includes(key));
      label.classList.toggle("wrong", show && selected && !q.keys.includes(key));
    });
    const confirmMulti = $("autoDuring").checked && current < session.length-1;
    $("checkBtn").hidden = !q.multi || q.checked || (feedback === "end" && !confirmMulti);
    $("checkBtn").textContent = feedback === "instant" ? "Kiểm tra đáp án" : "Xác nhận lựa chọn";
    $("checkBtn").disabled = !q.selected.size;
    const box = $("feedbackBox");
    box.replaceChildren();
    if (show) {
      const ok = correct(q), note = el("div","","feedback "+(ok ? "correct" : "wrong"));
      note.append(el("strong",ok ? "Chính xác!" : "Chưa đúng."));
      solution(q,note);
      box.append(note);
    }
    progress();
  }
  function render() {
    stopAdvance();
    const q = session[current], last = current === session.length - 1;
    $("sessionInfo").textContent = "Câu "+(current+1)+" / "+session.length;
    $("qmeta").textContent = q.chapter+" · "+q.id+" · "+q.kind+(q.multi ? " · Chọn nhiều đáp án" : "");
    $("questionText").textContent = q.q;
    $("optionsBox").replaceChildren(...q.options.map(({key,text},i) => {
      const label = el("label","","opt");
      const input = el("input");
      input.type = q.multi ? "checkbox" : "radio";
      input.name = "answer";
      input.value = key;
      input.onchange = () => {
        stopAdvance();
        if (!q.multi) q.selected.clear();
        if (input.checked) q.selected.add(key);
        else q.selected.delete(key);
        q.checked = !q.multi;
        updateOptions(q);
        if (q.checked) scheduleAdvance();
      };
      label.append(el("b",letters[i]),el("span",text),input);
      return label;
    }));
    $("prevBtn").disabled = current === 0;
    $("nextBtn").hidden = last;
    $("submitBtn").classList.toggle("last",last);
    $("toggleFeedbackBtn").textContent = feedback === "instant" ? "Ẩn đáp án đến khi nộp" : "Xem đáp án ngay";
    updateOptions(q);
  }
  function go(i) {
    if (i < 0 || i >= session.length) return;
    current = i;
    render();
    $("questionText").focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function submit() {
    stopAdvance();
    const n = session.length;
    const skipped = session.filter(q=>!q.selected.size).length;
    if (skipped && !confirm("Còn "+skipped+" câu bỏ trống. Bạn muốn nộp bài?")) return;
    const score = session.filter(correct).length;
    $("scoreText").textContent = score+" / "+n+" ("+Math.round(100*score/n)+"%)";
    $("scoreDetail").textContent = score+" đúng · "+(n-score-skipped)+" sai · "+skipped+" bỏ trống";
    $("reviewList").replaceChildren(...session.map((q,i) => {
      const article = el("article","","review");
      const status = !q.selected.size ? "Bỏ trống" : correct(q) ? "Đúng" : "Sai";
      article.append(el("strong",(i+1)+". "+q.q),
        el("p",status+(q.selected.size ? " — Bạn chọn "+describe(q,q.selected) : ""),correct(q) ? "correct" : "wrong"));
      solution(q,article);
      article.append(el("small",q.chapter+" · "+q.id));
      return article;
    }));
    screen("resultScreen");
  }
  $("bankInfo").textContent = bank.length+" câu hỏi · "+chapters.length+" chương";
  chapters.forEach((c,i) => {
    const b = el("button","","chapter");
    b.append(el("span",String(i+1).padStart(2,"0"),"num"),el("span",c.split(": ")[1]),el("small"));
    b.onclick = () => { chapter = i; setMode("chapter"); };
    $("chapters").append(b);
  });
  for (const b of document.querySelectorAll("[data-mode]")) b.onclick = () => setMode(b.dataset.mode);
  for (const b of document.querySelectorAll("[data-feedback]")) b.onclick = () => setFeedback(b.dataset.feedback);
  for (const b of document.querySelectorAll("[data-count]")) b.onclick = () => setCount(b.dataset.count === "max" ? limit() : +b.dataset.count);
  count.oninput = refreshCount;
  count.onchange = () => setCount(+count.value);
  $("minus").onclick = () => setCount(+count.value-1);
  $("plus").onclick = () => setCount(+count.value+1);
  $("startBtn").onclick = $("retryBtn").onclick = start;
  $("prevBtn").onclick = () => go(current-1);
  $("nextBtn").onclick = () => go(current+1);
  $("submitBtn").onclick = submit;
  $("checkBtn").onclick = () => {
    session[current].checked = true;
    updateOptions(session[current]);
    scheduleAdvance();
  };
  $("toggleFeedbackBtn").onclick = () => {setFeedback(feedback === "instant" ? "end" : "instant");render();};
  $("restartBtn").onclick = () => {
    stopAdvance();
    if (!session.some(q => q.selected.size) || confirm("Quay lại thiết lập và bỏ bài đang làm?")) screen("setupScreen");
  };
  $("backSetupBtn").onclick = () => screen("setupScreen");
  for (const option of $("kind").options) {
    const n = option.value ? bank.filter(q => kindMatch(q, option.value)).length : bank.length;
    option.textContent += " ("+n+")";
    option.disabled = !n;
  }
  $("kind").onchange = changeBank;
  changeBank();
  $("startBtn").disabled = false;
})();

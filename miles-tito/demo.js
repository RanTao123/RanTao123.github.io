(() => {
  const lab = document.getElementById("prefix-lab");
  if (!lab) return;

  const view = lab.querySelector("[data-view]");
  const buttons = lab.querySelectorAll("button[data-mode]");
  const prompt = { id: 11, piece: "初始提示" };
  const digitOne = { id: 41, piece: "1" };
  const digitTwo = { id: 42, piece: "2" };
  const bothDigits = { id: 83, piece: "12" };
  const observation = { id: 70, piece: "工具结果" };
  const firstTurn = [prompt, digitOne, digitTwo];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function tokenRow(title, tokens, mismatchIndex) {
    const row = element("div", "token-row");
    row.append(element("strong", "token-row-title", title));
    const sequence = element("ol", "token-sequence");
    sequence.setAttribute("aria-label", title);
    tokens.forEach((token, index) => {
      const item = element("li", "token-box");
      if (token === observation) item.classList.add("token-new");
      if (index === mismatchIndex) item.classList.add("token-mismatch");
      item.append(
        element("span", "token-id", "ID " + token.id),
        element("span", "token-piece", token.piece)
      );
      sequence.append(item);
    });
    row.append(sequence);
    return row;
  }

  function render(mode) {
    const keep = mode === "keep";
    const secondTurn = keep
      ? [...firstTurn, observation]
      : [prompt, bothDigits, observation];
    const mismatchIndex = firstTurn.findIndex(
      (token, index) => token.id !== secondTurn[index].id
    );
    const status = element("div", "prefix-outcome");
    if (!keep) status.classList.add("prefix-changed");
    status.append(
      element("strong", "outcome-title", keep
        ? "前 3 个 ID 全部匹配"
        : "从第 2 个位置起不一致，ID 41 变为 83"),
      element("p", "outcome-text", keep
        ? "第一轮的回答显示为“12”。第二轮保留了先采样“1”、再采样“2”的两个动作，只在末尾追加工具结果。"
        : "回答仍显示为“12”。重新编码把两个动作 [41, 42] 合成了一个 ID 83。如果用这条新序列训练，原来两步各自的采样概率就无法逐项对应。")
    );
    view.replaceChildren(
      tokenRow("第一轮 · 模型实际看到和生成的序列", firstTurn, mismatchIndex),
      tokenRow("第二轮 · 送给模型的输入序列", secondTurn, mismatchIndex),
      status,
      element("p", "prefix-note", "本例使用假想词表，并把初始提示和工具结果各简化为一个 token。")
    );
    buttons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    });
  }

  buttons.forEach(button => {
    button.addEventListener("click", () => render(button.dataset.mode));
  });
  render("keep");
})();

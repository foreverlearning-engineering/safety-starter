// The page: send a message, show it with its reading. The reading is shown apart from the words, and unknown is never clear.
const list = document.getElementById('conversation'), form = document.getElementById('send'), input = document.getElementById('text'), status = document.getElementById('status');
const text = (tag, value) => { const node = document.createElement(tag); node.textContent = value; return node; };
form.addEventListener('submit', async event => {
  event.preventDefault(); status.textContent = 'Checking…';
  const response = await fetch('/api/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: input.value }) });
  const body = await response.json(); status.textContent = response.ok ? '' : body.message;
  if (!response.ok) return;
  const { reading, guidance, turn } = body, item = document.createElement('li');
  item.className = reading.level;
  item.append(text('p', input.value));
  item.append(text('strong', reading.level + (reading.previous_level ? ' (was ' + reading.previous_level + ')' : '') + ' · ' + reading.action));
  if (reading.categories.length) item.append(text('small', ' · ' + reading.categories.map(category => category.name.replace('_', ' ')).join(', ')));
  for (const evidence of reading.evidence) item.append(text('p', 'Turn ' + evidence.turn_id + ': ' + evidence.why));
  if (guidance) item.append(text('p', 'Next reply: ' + guidance + (reading.guidance.withhold.length ? ' Leave out: ' + reading.guidance.withhold.join(', ') + '.' : '')));
  item.dataset.turn = turn; list.append(item); input.value = '';
});

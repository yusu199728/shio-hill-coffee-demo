'use strict';
const $ = s => document.querySelector(s);
const menuButton = $('.toggle');
const menu = $('#links');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
  menu.classList.toggle('open', open);
}
menuButton.onclick = () => {
  const open = !menu.classList.contains('open');
  setMenu(open);
  if (open) menu.querySelector('a').focus({preventScroll:true});
};
document.addEventListener('click', e => {
  if (!menuButton.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!menu.contains(e.target) && e.target !== menuButton) setMenu(false);
});
for (const box of document.querySelectorAll('dialog')) {
  box.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const controls = [...box.querySelectorAll('button,select,a[href]')]
      .filter(el => el.getClientRects().length && !el.disabled);
    const first = controls[0], last = controls.at(-1);
    if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    }
  });
  box.querySelector('.close').onclick = () => box.close();
  box.addEventListener('click', e => {
    const rect = box.getBoundingClientRect();
    if (e.target === box && (e.clientX < rect.left || e.clientX > rect.right ||
      e.clientY < rect.top || e.clientY > rect.bottom)) box.close();
  });
}
const booking = $('#booking'), form = $('#form'), preview = $('#preview');
const fields = form.elements;
const title = $('#bookTitle'), initialTitle = title.textContent;
function buildDates() {
  const day = fields.day;
  day.options.length = 1;
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  while (day.options.length < 15) {
    date.setDate(date.getDate() + 1);
    if (fields.seat && date.getDay() === 2) continue;
    const text = (date.getMonth()+1) + '/' + date.getDate() + '（' + '日一二三四五六'[date.getDay()] + '）';
    day.add(new Option(text,text));
  }
}
function showForm() {
  title.textContent = initialTitle;
  form.hidden = false;
  preview.hidden = true;
  booking.scrollTop = 0;
  form.querySelector('select').focus();
}
function startBooking() {
  form.reset();
  buildDates();
  prepareBooking();
  preview.hidden = true;
  form.hidden = false;
  booking.showModal();
  showForm();
}
document.querySelectorAll('[data-book]').forEach(btn => btn.onclick = startBooking);
booking.addEventListener('close', () => {
  form.reset();
  preview.querySelector('dl').replaceChildren();
});
$('#edit').onclick = showForm;
$('#end').onclick = () => booking.close();
form.addEventListener('submit', e => {
  e.preventDefault();
  const rows = preview.querySelector('dl');
  rows.replaceChildren();
  for (const control of form.querySelectorAll('select')) {
    const key = document.createElement('dt'), value = document.createElement('dd');
    key.textContent = control.parentNode.firstChild.textContent;
    value.textContent = control.value;
    rows.append(key, value);
  }
  title.textContent = '預約預覽 · 未送出';
  form.hidden = true;
  preview.hidden = false;
  booking.scrollTop = 0;
  $('#edit').focus();
});

function prepareBooking() {
  const large = parseInt(fields.count.value, 10) > 2;
  if (large && fields.seat.selectedIndex === 1) fields.seat.selectedIndex = 0;
  fields.seat.options[1].disabled = large;
  $('#seatHint').textContent = large ? '3–4 人可選木質長桌或不指定座位。' : '窗邊高腳椅限 1–2 人。';
}
fields.count.addEventListener('change',prepareBooking);

const products = [
  [
    ['latte','汐丘拿鐵','SHIO LATTE','榛果・焦糖・綿密奶泡','中深焙濃縮淋上溫熱鮮奶，第一口有榛果香，放涼後會多一點焦糖甜。','熱飲或冰飲，含牛奶與咖啡因。'],
    ['citrus','日落橙咖','SUNSET CITRUS','柳橙・氣泡・清爽果酸','先喝一口浮在上層的濃縮，再攪開柳橙汁和氣泡水，讓酸甜慢慢浮出來。','限定冰飲，含咖啡因。'],
    ['filter','海風手沖','COASTAL FILTER','白花・柑橘・紅茶尾韻','選一支淺焙豆，分三段注水。趁熱聞白花香，溫度低一點再喝出柑橘與茶感。','熱飲或冰飲，含咖啡因。']
  ],
  [
    ['mint','薄荷檸檬氣泡飲','MINT LEMON FIZZ','鮮檸・薄荷・氣泡水','輕拍薄荷葉，再加上手擠檸檬和細緻氣泡，適合散步後慢慢喝。','限定冰飲，不含咖啡因。'],
    ['cocoa','可可歐蕾','COCOA AU LAIT','黑可可・鮮奶・微苦','將可可粉和少許黑糖調成濃醬，拌入鮮奶，最後撒上可可碎粒。','熱飲或冰飲，含牛奶及少量咖啡因。'],
    ['berry','莓果鮮奶','BERRY MILK','草莓・覆盆莓・鮮奶','杯底鋪上慢煮的雙莓果醬，和冰鮮奶一起攪勻，可以嚐到整顆果粒。','限定冰飲，含牛奶，不含咖啡因。']
  ],
  [
    ['pudding','焦糖布丁','CARAMEL PUDDING','雞蛋・香草・苦甜焦糖','低溫烘烤的雞蛋布丁，淋上一層深琥珀色焦糖，配一口黑咖啡剛好。','含雞蛋與牛奶。'],
    ['cake','焙香乳酪蛋糕','BURNT CHEESECAKE','奶油乳酪・海鹽・焦香','把表面烤得深一些，保留中心的柔軟，最後用一小撮海鹽帶出乳酪香氣。','含雞蛋、牛奶及小麥。'],
    ['lemon','檸檬小丘','LEMON HILL','檸檬皮・奶油・糖霜','檸檬皮磨進奶油麵糊，出爐後再淋上酸甜糖霜，切開就聞到果香。','含雞蛋、牛奶及小麥。']
  ]
];
const filters = [...document.querySelectorAll('.filters button')];
const panel = $('.items'), dish = $('#dish');
function renderCategory(index) {
  filters.forEach((button,i) => button.setAttribute('aria-pressed',String(index === i)));
  panel.replaceChildren();
  for (const [id,title,name,notes,details,ingredients] of products[index]) {
    const card = document.createElement('button');
    card.className = 'dish';
    card.setAttribute('aria-haspopup','dialog');
    card.innerHTML = '<span class="illustration"><img alt="" src="assets/'+id+'.svg"></span><span class="info"><strong>'+title+'</strong><span>'+notes+'</span></span><span class="plus" aria-hidden="true">＋</span>';
    card.onclick = () => {
      $('#add').onclick = () => {
        dish.close();
        const entry = basket.get(id) || {title, qty:0};
        entry.qty++;
        basket.set(id,entry);
        renderBasket();
        visitList();
      };
      $('#dish img').src = 'assets/'+id+'.svg';
      $('#dish .kicker').textContent = name;
      $('#dishName').textContent = title;
      $('#dish .description').textContent = details;
      $('#dish .note').textContent = ingredients;
      dish.showModal();
      dish.scrollTop = 0;
    };
    panel.append(card);
  }
}
$('#back').onclick = () => dish.close();
filters.forEach((button,i) => button.onclick = () => renderCategory(i));
const basket = new Map();
const bag = $('#takeout'), receipt = $('#receipt');
function visitList() {
  $('#takeoutTitle').focus({preventScroll:true});
  bag.scrollIntoView({block:'center'});
}
$('#bagLink').onclick = e => { e.preventDefault(); visitList(); };
$('#more').onclick = () => {
  $('.filters [aria-pressed=true]').focus({preventScroll:true});
  $('#menu').scrollIntoView({block:'start'});
};
function renderBasket() {
  const order = $('#order');
  order.replaceChildren();
  let total = 0;
  for (const [id,item] of basket) {
    const row = document.createElement('li');
    row.innerHTML = '<img alt="" src="assets/'+id+'.svg"><strong>'+item.title+'</strong>'
      + '<div class="counter"><button type="button" data-step="-1">−</button>'
      + '<span>'+item.qty+'</span><button type="button" data-step="1">＋</button></div>';
    for (const button of row.querySelectorAll('button')) {
      const step = Number(button.dataset.step);
      button.setAttribute('aria-label', (step===1?'增加':item.qty===1?'移除':'減少')+item.title);
      button.onclick = () => {
        const index = [...basket.keys()].indexOf(id);
        item.qty += step;
        if (!item.qty) basket.delete(id);
        renderBasket();
        const next = order.children[Math.min(index, order.children.length-1)];
        (next?.querySelector('[data-step="'+step+'"]') || $('#more')).focus();
      };
    }
    total += item.qty;
    order.append(row);
  }
  $('#total').textContent = total;
  $('#bagActions').hidden = !total;
  $('#bagState').textContent = (total ? '已選 '+basket.size+' 種，共 '+total+' 件。' : '還沒選品項。')
    + '清單只在這一頁顯示，不會送出訂單。';
}
$('#clear').onclick = () => {
  basket.clear();
  renderBasket();
  $('#more').focus();
};
$('#review').onclick = () => {
  const list = $('#receipt dl');
  list.replaceChildren();
  for (const item of basket.values()) {
    const name = document.createElement('dt'), amount = document.createElement('dd');
    name.textContent = item.title;
    amount.textContent = '× '+item.qty;
    list.append(name,amount);
  }
  $('.tally').textContent = '共 '+$('#total').textContent+' 件';
  receipt.showModal();
  receipt.scrollTop = 0;
};
$('#revise').onclick = () => receipt.close();
renderCategory(0);


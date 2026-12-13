const $ = id => document.getElementById(id);
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]);

class FishRenderer {
  static colors = ['#ff9b73','#f4c84e','#60c8c0','#ee8eae','#8e9be8','#a6c85a'];

  static fish(index, side) {
    const color = this.colors[(index + (side === 'r' ? 2 : 0)) % this.colors.length];
    return `<svg class="fish" viewBox="0 0 90 55" aria-hidden="true">
      <path d="M15 27Q34 3 62 17Q76 23 73 28Q70 38 62 38Q34 52 15 27Z" fill="${color}" stroke="#24545a" stroke-width="2.5"/>
      <path d="M17 27L2 12 3 42Z" fill="${color}" stroke="#24545a" stroke-width="2.5"/>
      <circle cx="60" cy="24" r="3.5" fill="#173b42"/><circle cx="61" cy="23" r="1" fill="white"/>
    </svg>`;
  }

  static render(container, count, side) {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const wrapper = document.createElement('span');
      wrapper.innerHTML = this.fish(i, side);
      fragment.append(wrapper.firstElementChild);
    }
    container.replaceChildren(fragment);
  }
}

class CrocodileView {
  static images = {
    equal: 'croc-equal.png',
    'open-right': 'croc-right.png',
    'open-left': 'croc-left.png'
  };

  setState(state = 'equal') {
    const image = $('croc');
    image.src = 'crocodile-images/' + CrocodileView.images[state];
    image.alt = state === 'open-right'
      ? 'تمساح دهان باز به سمت راست'
      : state === 'open-left'
        ? 'تمساح دهان باز به سمت چپ'
        : 'تمساح با دهان بسته؛ حالت مساوی';
  }
}

class ComparisonGame {
  constructor() {
    this.shown = false;
    this.crocodile = new CrocodileView();
  }

  readValues() {
    const right = $('rightInput').value.trim();
    const left = $('leftInput').value.trim();

    if (!right || !left) {
      $('msg').textContent = 'لطفاً تعداد هر دو طرف را وارد کن.';
      return null;
    }

    const R = Number(right), L = Number(left);
    if (!Number.isSafeInteger(R) || !Number.isSafeInteger(L) || R < 0 || L < 0) {
      $('msg').textContent = 'فقط عدد صحیحِ صفر یا بزرگ‌تر وارد کن.';
      return null;
    }
    if (R + L > 500) {
      $('msg').textContent = 'برای نمایش روان، مجموع ماهی‌ها حداکثر ۵۰۰ تا باشد.';
      return null;
    }
    return { R, L };
  }

  renderFish(values) {
    FishRenderer.render($('lf'), values.L, 'l');
    FishRenderer.render($('rf'), values.R, 'r');
    $('lc').textContent = fa(values.L) + ' ماهی';
    $('rc').textContent = fa(values.R) + ' ماهی';
    this.shown = true;
  }

  showFish() {
    const values = this.readValues();
    if (!values) return;
    this.renderFish(values);
    this.crocodile.setState('equal');
    $('result').textContent = '';
    $('msg').textContent = 'ماهی‌ها نمایش داده شدند؛ حالا مقایسه کن.';
  }

  compare() {
    const values = this.readValues();
    if (!values) return;
    if (!this.shown) this.renderFish(values);

    const { R, L } = values;
    if (R > L) {
      this.crocodile.setState('open-right');
      $('result').textContent = fa(R) + ' > ' + fa(L) + '  ؛ سمت راست بیشتر است.';
    } else if (L > R) {
      this.crocodile.setState('open-left');
      $('result').textContent = fa(L) + ' > ' + fa(R) + '  ؛ سمت چپ بیشتر است.';
    } else {
      $('result').textContent = fa(L) + ' = ' + fa(R) + '  ؛ دو طرف برابرند.';
    }
    $('msg').textContent = 'مقایسه انجام شد.';
  }

  closeMouth() {
    this.crocodile.setState('equal');
    $('result').textContent = '';
    $('msg').textContent = 'تمساح به حالت مساوی برگشت.';
  }

  reset() {
    $('rightInput').value = '';
    $('leftInput').value = '';
    $('lf').replaceChildren();
    $('rf').replaceChildren();
    $('lc').textContent = '۰ ماهی';
    $('rc').textContent = '۰ ماهی';
    this.shown = false;
    this.crocodile.setState('equal');
    $('result').textContent = '';
    $('msg').textContent = 'همه‌چیز پاک شد.';
  }

  onInputChange() {
    this.shown = false;
    this.crocodile.setState('equal');
    $('result').textContent = '';
    $('msg').textContent = 'تعدادها تغییر کردند؛ دوباره ماهی‌ها را نمایش بده.';
  }
}

class TeacherControls {
  constructor(game) {
    this.game = game;
    $('show').addEventListener('click', () => game.showFish());
    $('open').addEventListener('click', () => game.compare());
    $('crocBtn').addEventListener('click', event => {
      event.preventDefault();
      game.compare();
    });
    $('close').addEventListener('click', () => game.closeMouth());
    $('reset').addEventListener('click', () => game.reset());
    ['rightInput', 'leftInput'].forEach(id =>
      $(id).addEventListener('input', () => game.onInputChange())
    );
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const game = new ComparisonGame();
  new TeacherControls(game);
});
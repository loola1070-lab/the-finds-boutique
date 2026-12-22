(function () {
  'use strict';

  var API_URL = 'https://script.google.com/macros/s/AKfycbx7f7M8Yy8m78rRBWyPS7qmR0n4Hf5LlwXfxj3whJXMa38pzfczNbJ2U1WketWoDF_j/exec?api=products';
  var PAGE_SIZE = 24;
  var memoryLang = 'ar';

  var CFG = {
    brandName: 'The Finds Boutique',
    tagline: 'Curated Finds. Everyday Favorites.',
    taglineAr: 'اختيارات منتقاة بعناية لإطلالتك اليومية',
    contactEmail: '',
    affiliateDisclosure: 'This website contains affiliate links. We may earn a commission when you make a qualifying purchase through these links, at no additional cost to you.',
    affiliateDisclosureAr: 'يحتوي هذا الموقع على روابط تسويق بالعمولة (أفيلييت). قد نحصل على عمولة عند إتمامكِ عملية شراء مؤهلة عبر هذه الروابط، دون أي تكلفة إضافية عليكِ.',
    currency: 'SAR'
  };

  var DEFAULT_CATEGORIES = [
    { name: 'Perfumes', nameAr: 'العطور', slug: 'perfumes' },
    { name: 'Bags', nameAr: 'الحقائب', slug: 'bags' },
    { name: 'Jewelry & Accessories', nameAr: 'المجوهرات والإكسسوارات', slug: 'jewelry-accessories' },
    { name: 'Shoes', nameAr: 'الأحذية', slug: 'shoes' },
    { name: 'Beauty', nameAr: 'الجمال', slug: 'beauty' },
    { name: 'Watches', nameAr: 'الساعات', slug: 'watches' },
    { name: 'Gifts & Favors', nameAr: 'توزيعات وهدايا', slug: 'gifts-favors' },
    { name: 'Curated Randoms', nameAr: 'عشوائيات مختارة', slug: 'curated-randoms' }
  ];

  function readSavedLang() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      var qLang = params.get('lang');
      if (qLang === 'ar' || qLang === 'en') return qLang;
    } catch (e) {}
    try {
      if (window.localStorage) {
        var v = window.localStorage.getItem('tfb_lang');
        if (v === 'ar' || v === 'en') return v;
      }
    } catch (e) {}
    return memoryLang;
  }

  function writeSavedLang(lang) {
    memoryLang = lang;
    try {
      if (window.localStorage) window.localStorage.setItem('tfb_lang', lang);
    } catch (e) {}
  }

  var state = {
    products: [],
    categories: DEFAULT_CATEGORIES.slice(),
    page: 'home',
    query: '',
    sort: 'new',
    limit: PAGE_SIZE,
    lang: readSavedLang(),
    loading: true,
    error: false
  };

  function getEl(id) { return document.getElementById(id); }

  var CAT_AR = {
    'Perfumes': 'العطور',
    'Bags': 'الحقائب',
    'Jewelry & Accessories': 'المجوهرات والإكسسوارات',
    'Shoes': 'الأحذية',
    'Beauty': 'الجمال',
    'Watches': 'الساعات',
    'Gifts & Favors': 'توزيعات وهدايا',
    'Curated Randoms': 'عشوائيات مختارة'
  };

  var I18N = {
    en: {
      toggleBtn: 'عربي',
      skip: 'Skip to products',
      tagline: CFG.tagline,
      searchPh: 'Search perfumes, bags, gifts, brands',
      searchAria: 'Search products',
      home: 'Home',
      about: 'About Us',
      disclosure: 'Affiliate Disclosure',
      contact: 'Contact',
      all: 'All',
      shopNow: 'Shop Now',
      shopOnNoon: 'Shop on Noon',
      shopOnAlibaba: 'Shop on Alibaba',
      shopNowAria: 'Shop Now: {name} (opens in a new tab)',
      shopOnNoonAria: 'Shop on Noon: {name} (opens Noon in a new tab)',
      shopOnAlibabaAria: 'Shop on Alibaba: {name} (opens Alibaba in a new tab)',
      saveBadge: 'Save {n}%',
      heroTitle: 'Curated finds for every day.',
      heroSub: 'Perfumes, bags, jewelry, shoes, beauty, watches, and gifts we have picked out for you, with every purchase completed on Noon Saudi Arabia, Amazon, or Alibaba.',
      shopAllBtn: 'Shop all finds',
      shopByCol: 'Shop by collection',
      oneFind: '1 find',
      manyFinds: '{n} finds',
      comingSoon: 'Coming soon',
      curatedTitle: 'Curated selections',
      curatedSub: 'Our hand-picked favorites.',
      newTitle: 'New arrivals',
      newSub: 'The latest additions.',
      dealsTitle: 'Best finds',
      dealsSub: 'The biggest savings compared with the original price.',
      seeAll: 'See all finds',
      emptyColTitle: 'Our collection is on its way',
      emptyColText: 'New finds will appear here soon.',
      emptyCatText: 'We are still curating {cat}. Browse the other collections in the meantime.',
      sortNew: 'Newest first',
      sortLow: 'Price: low to high',
      sortHigh: 'Price: high to low',
      showMore: 'Show more',
      allFindsTitle: 'All finds',
      allFindsIntro: 'Everything in the collection.',
      searchTitle: 'Search results',
      searchIntro: 'Showing finds for “{q}”.',
      noMatchTitle: 'No finds match your search',
      noMatchText: 'Try a brand, a product type or a category name.',
      priceNote: 'Prices and availability are set by the retailer and may change. ',
      disclosureText: CFG.affiliateDisclosure,
      footerRights: '© ' + new Date().getFullYear() + ' ' + CFG.brandName + '. Products are sold by Noon Saudi Arabia, Amazon, and Alibaba.',
      aboutP1: CFG.brandName + ' is a curated edit of perfumes, bags, jewelry and accessories, shoes, beauty, watches, and gifts & favors. We choose the pieces we think are worth a look, and we link you straight to them.',
      aboutP2: 'We do not sell products, take payments or ship orders. When you press the shop button you go to the retailer, where you complete your purchase. Prices, delivery and returns are handled by the retailer.',
      discP2: 'The prices shown here were entered by us and may change on the retailer site. The price you see at checkout is the price that applies.',
      contactP1: 'Questions about this website or a product listing? Get in touch.',
      contactP2: 'For orders, delivery or returns, please contact the retailer directly, because your purchase is made with them.',
      contactEmailPre: 'Email us at ',
      contactSoon: 'Contact details will be added here soon.',
      loading: 'Loading the collection…',
      errText: 'We could not load the collection. Check your connection and try again.',
      tryAgain: 'Try again',
      currency: CFG.currency
    },
    ar: {
      toggleBtn: 'EN',
      skip: 'تخطي إلى المنتجات',
      tagline: CFG.taglineAr,
      searchPh: 'ابحثي عن عطور، حقائب، توزيعات، أو ماركات...',
      searchAria: 'البحث في المنتجات',
      home: 'الرئيسية',
      about: 'من نحن',
      disclosure: 'الإفصاح عن العمولة',
      contact: 'تواصل معنا',
      all: 'الكل',
      shopNow: 'تسوق الآن',
      shopOnNoon: 'تسوق الآن من نون',
      shopOnAlibaba: 'تسوق الآن من علي بابا',
      shopNowAria: 'تسوق الآن: {name}',
      shopOnNoonAria: 'تسوق الآن من نون: {name}',
      shopOnAlibabaAria: 'تسوق الآن من علي بابا: {name}',
      saveBadge: 'وفر {n}%',
      heroTitle: 'اختيارات منتقاة بعناية لكل يوم.',
      heroSub: 'تشكيلة مختارة بعناية من العطور، والحقائب، والمجوهرات والإكسسوارات، والأحذية، ومنتجات التجميل، والساعات، وتوزيعات وهدايا المناسبات عبر نون وأمازون وعلي بابا.',
      shopAllBtn: 'تصفح جميع المختارات',
      shopByCol: 'تسوق حسب القسم',
      oneFind: 'منتج واحد',
      manyFinds: '{n} منتجات',
      comingSoon: 'قريباً',
      curatedTitle: 'مختاراتنا المميزة',
      curatedSub: 'قطع انتقيناها لكِ بعناية.',
      newTitle: 'وصل حديثاً',
      newSub: 'أحدث الإضافات في المتجر.',
      dealsTitle: 'أقوى العروض',
      dealsSub: 'أعلى نسب التوفير مقارنة بالسعر الأصلي.',
      seeAll: 'عرض الكل',
      emptyColTitle: 'تشكيلتنا قيد التجهيز',
      emptyColText: 'ستظهر المختارات الجديدة هنا قريباً.',
      emptyCatText: 'نعمل حالياً على انتقاء قطع مميزة لقسم {cat}. تصفحي بقية الأقسام في الوقت الحالي.',
      sortNew: 'الأحدث أولاً',
      sortLow: 'السعر: من الأقل إلى الأعلى',
      sortHigh: 'السعر: من الأعلى إلى الأقل',
      showMore: 'عرض المزيد',
      allFindsTitle: 'جميع المختارات',
      allFindsIntro: 'كافة المنتجات المتوفرة في المتجر.',
      searchTitle: 'نتائج البحث',
      searchIntro: 'عرض النتائج المطابقة لـ «{q}».',
      noMatchTitle: 'لا توجد نتائج مطابقة لبحثكِ',
      noMatchText: 'جرّبي البحث باسم ماركة أو نوع منتج أو قسم آخر.',
      priceNote: 'الأسعار والتوفر تحددهما المتاجر المعتمدة وقد يتغيران. ',
      disclosureText: CFG.affiliateDisclosureAr,
      footerRights: '© ' + new Date().getFullYear() + ' ' + CFG.brandName + '. المنتجات مقدمة عبر متاجر معتمدة كنون وأمازون وعلي بابا.',
      aboutP1: CFG.brandName + ' هو مساحة منتقاة بعناية تضم تشكيلة مختارة من العطور، والحقائب، والمجوهرات والإكسسوارات، والأحذية، ومنتجات التجميل، والساعات، وتوزيعات وهدايا المناسبات. نختار لكِ القطع التي تستحق الاقتناء ونربطكِ بها مباشرة.',
      aboutP2: 'نحن لا نبيع المنتجات بشكل مباشر، ولا نستقبل المدفوعات أو نشحن الطلبات. عند الضغط على زر تسوق الآن، تنتقلين مباشرة إلى المتجر لإتمام عملية الشراء، حيث تتولى المنصة المعنية الأسعار والتوصيل والإرجاع.',
      discP2: 'تم إدخال الأسعار المعروضة هنا من قِبلنا وقد تتغير على المتجر. السعر المعتمد هو السعر الظاهر لكِ على المتجر عند إتمام الدفع.',
      contactP1: 'هل لديكِ استفسار حول الموقع أو أحد المنتجات المعروضة؟ يسعدنا تواصلكِ معنا.',
      contactP2: 'للاستفسار عن الطلبات أو التوصيل أو الإرجاع، يُرجى التواصل مع المتجر المعني مباشرة لأن عملية الشراء تتم لديهم.',
      contactEmailPre: 'راسلينا عبر البريد الإلكتروني: ',
      contactSoon: 'سيتم إضافة بيانات التواصل هنا قريباً.',
      loading: 'جاري تحميل المختارات…',
      errText: 'تعذّر تحميل المنتجات. تحققي من اتصالكِ بالإنترنت وحاولي مرة أخرى.',
      tryAgain: 'إعادة المحاولة',
      currency: CFG.currency
    }
  };

  function isAmazonUrl(url) {
    var lower = String(url || '').toLowerCase();
    return lower.indexOf('amazon.') !== -1 || lower.indexOf('amzn.to') !== -1 || lower.indexOf('link.amazon') !== -1;
  }

  function isAlibabaUrl(url) {
    var lower = String(url || '').toLowerCase();
    return lower.indexOf('alibaba.com') !== -1;
  }

  function t(key, vars) {
    var str = (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        str = str.replace('{' + k + '}', vars[k]);
      });
    }
    return str;
  }

  function catLabel(name) {
    if (state.lang === 'ar') {
      if (CAT_AR[name]) return CAT_AR[name];
      var found = state.categories.filter(function (c) { return c.name === name && c.nameAr; })[0];
      if (found) return found.nameAr;
    }
    return name;
  }

  function applyDocLang() {
    var isAr = state.lang === 'ar';
    var dir = isAr ? 'rtl' : 'ltr';
    document.documentElement.lang = isAr ? 'ar' : 'en';
    document.documentElement.dir = dir;
    if (document.body) {
      document.body.setAttribute('dir', dir);
      document.body.classList.toggle('is-rtl', isAr);
      document.body.classList.toggle('is-ltr', !isAr);
    }
    if (getEl('langBtn')) getEl('langBtn').textContent = t('toggleBtn');
    if (getEl('logoTag')) getEl('logoTag').textContent = t('tagline');
    if (getEl('skipLink')) getEl('skipLink').textContent = t('skip');
    if (getEl('q')) {
      getEl('q').placeholder = t('searchPh');
      getEl('q').setAttribute('aria-label', t('searchAria'));
    }
  }

  function toggleLang() {
    state.lang = state.lang === 'en' ? 'ar' : 'en';
    writeSavedLang(state.lang);
    applyDocLang();
    render();
  }

  function h(tag, props, kids) {
    var el = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  }

  function money(n) {
    var num = Number(n) || 0;
    var whole = Math.round(num * 100) % 100 === 0;
    var numStr = whole ? String(Math.round(num)) : num.toFixed(2);
    return state.lang === 'ar' ? (numStr + ' ' + t('currency')) : (t('currency') + ' ' + numStr);
  }

  function countLabel(n) {
    return n === 1 ? t('oneFind') : t('manyFinds', { n: n });
  }

  function go(page, query) {
    state.page = page;
    state.query = query || '';
    state.limit = PAGE_SIZE;
    if (page !== 'search' && getEl('q')) getEl('q').value = '';
    render();
    window.scrollTo(0, 0);
  }

  function catBySlug(slug) {
    return state.categories.filter(function (c) { return c.slug === slug; })[0];
  }
  function inCategory(name) {
    return state.products.filter(function (p) { return p.category === name; });
  }

  function renderNav() {
    var nav = getEl('nav');
    if (!nav) return;
    var items = [['home', t('home')]]
      .concat(state.categories.map(function (c) { return [c.slug, catLabel(c.name)]; }))
      .concat([['about', t('about')], ['disclosure', t('disclosure')], ['contact', t('contact')]]);
    nav.textContent = '';
    items.forEach(function (it) {
      nav.appendChild(h('button', {
        type: 'button', text: it[1],
        'aria-current': state.page === it[0] ? 'page' : null,
        onclick: function () { go(it[0]); }
      }));
    });
  }

  function renderFoot() {
    var foot = getEl('foot');
    if (!foot) return;
    foot.textContent = '';
    foot.appendChild(h('div', { class: 'wrap' }, [
      h('div', {}, [
        h('h2', { text: CFG.brandName }),
        h('p', { text: t('tagline') }),
        h('p', { text: t('disclosureText') })
      ]),
      h('div', { class: 'links' }, state.categories.map(function (c) {
        return h('button', { type: 'button', class: 'linkbtn', text: catLabel(c.name), onclick: function () { go(c.slug); } });
      }).concat([
        h('button', { type: 'button', class: 'linkbtn', text: t('about'), onclick: function () { go('about'); } }),
        h('button', { type: 'button', class: 'linkbtn', text: t('disclosure'), onclick: function () { go('disclosure'); } }),
        h('button', { type: 'button', class: 'linkbtn', text: t('contact'), onclick: function () { go('contact'); } })
      ])),
      h('p', { class: 'fine', text: t('footerRights') })
    ]));
  }

  function placeholder(p) {
    return h('div', { class: 'ph', 'aria-hidden': 'true', text: (p.brand || p.name || '?').charAt(0).toUpperCase() });
  }

  function productImage(p) {
    if (!p.imageUrl) return placeholder(p);
    var img = h('img', {
      src: p.imageUrl, alt: (p.brand ? p.brand + ' ' : '') + p.name,
      loading: 'lazy', referrerpolicy: 'no-referrer'
    });
    img.addEventListener('error', function () {
      if (img.parentNode) img.parentNode.replaceChild(placeholder(p), img);
    });
    return img;
  }

  function savePercent(p) {
    return p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
  }

  function card(p) {
    var save = savePercent(p);
    var isAmz = isAmazonUrl(p.link);
    var isAli = isAlibabaUrl(p.link);
    var btnText = isAli ? t('shopOnAlibaba') : (isAmz ? t('shopNow') : t('shopOnNoon'));
    var btnAria = isAli
      ? t('shopOnAlibabaAria', { name: p.name })
      : (isAmz ? t('shopNowAria', { name: p.name }) : t('shopOnNoonAria', { name: p.name }));

    return h('article', { class: 'card' }, [
      h('div', { class: 'frame' }, [productImage(p), save > 0 ? h('span', { class: 'tag', text: t('saveBadge', { n: save }) }) : null]),
      h('div', { class: 'body' }, [
        h('p', { class: 'brand', text: p.brand }),
        h('h3', { class: 'name', text: p.name }),
        h('p', { class: 'desc', text: p.description }),
        h('p', { class: 'price' }, [
          h('strong', { text: money(p.price) }),
          p.originalPrice ? h('s', { text: money(p.originalPrice) }) : null
        ]),
        h('a', {
          class: 'btn shop', href: p.link, target: '_blank', rel: 'sponsored noopener noreferrer',
          text: btnText,
          'aria-label': btnAria
        })
      ])
    ]);
  }

  function grid(items) {
    return h('div', { class: 'grid' }, items.map(card));
  }

  function section(title, sub, items, moreLabel, morePage) {
    if (!items.length) return null;
    return h('section', { class: 'sec' }, [
      h('div', { class: 'sec-head' }, [
        h('div', {}, [h('h2', { text: title }), sub ? h('p', { text: sub }) : null]),
        moreLabel ? h('button', { type: 'button', class: 'linkbtn', text: moreLabel, onclick: function () { go(morePage); } }) : null
      ]),
      grid(items)
    ]);
  }

  function homeView() {
    var featured = state.products.filter(function (p) { return p.featured; });
    var heroPool = (featured.length >= 3 ? featured : state.products).filter(function (p) { return p.imageUrl; }).slice(0, 3);
    var deals = state.products.filter(function (p) { return savePercent(p) > 0; })
      .sort(function (a, b) { return savePercent(b) - savePercent(a); });

    return h('div', {}, [
      h('section', { class: 'hero' }, [h('div', { class: 'wrap' }, [
        h('div', {}, [
          h('h1', { text: t('heroTitle') }),
          h('p', { text: t('heroSub') }),
          h('button', { type: 'button', class: 'btn', text: t('shopAllBtn'), onclick: function () { go('shop'); } })
        ]),
        heroPool.length ? h('div', { class: 'hero-imgs' }, heroPool.map(function (p) {
          return h('div', { class: 'fr' }, [productImage(p)]);
        })) : null
      ])]),
      h('div', { class: 'wrap' }, [
        h('section', { class: 'sec' }, [
          h('div', { class: 'sec-head' }, [h('h2', { text: t('shopByCol') })]),
          h('div', { class: 'tiles' }, state.categories.map(function (c) {
            var n = inCategory(c.name).length;
            return h('button', { type: 'button', class: 'tile', onclick: function () { go(c.slug); } }, [
              h('strong', { text: catLabel(c.name) }),
              h('span', { text: n ? countLabel(n) : t('comingSoon') })
            ]);
          }))
        ]),
        section(t('curatedTitle'), t('curatedSub'), featured.slice(0, 8), featured.length > 8 ? t('seeAll') : null, 'shop'),
        section(t('newTitle'), t('newSub'), state.products.slice(0, 8), t('seeAll'), 'shop'),
        section(t('dealsTitle'), t('dealsSub'), deals.slice(0, 8), null, null),
        (!state.loading && !state.error && !state.products.length) ? emptyBox(t('emptyColTitle'), t('emptyColText'), null) : null
      ])
    ]);
  }

  function emptyBox(title, text, btn) {
    return h('div', { class: 'empty' }, [
      h('h2', { text: title }), h('p', { text: text }),
      btn ? h('button', { type: 'button', class: 'btn', text: btn.label, onclick: btn.fn }) : null
    ]);
  }

  function chips(activeSlug) {
    var list = [h('button', {
      type: 'button', class: 'chip', text: t('all'), 'aria-pressed': activeSlug === 'shop' ? 'true' : 'false',
      onclick: function () { go('shop'); }
    })];
    state.categories.forEach(function (c) {
      list.push(h('button', {
        type: 'button', class: 'chip', text: catLabel(c.name), 'aria-pressed': activeSlug === c.slug ? 'true' : 'false',
        onclick: function () { go(c.slug); }
      }));
    });
    return h('div', { class: 'chips', role: 'group' }, list);
  }

  function sortItems(items) {
    var a = items.slice();
    if (state.sort === 'low') a.sort(function (x, y) { return x.price - y.price; });
    if (state.sort === 'high') a.sort(function (x, y) { return y.price - x.price; });
    return a;
  }

  function sortSelect() {
    var sel = h('select', { onchange: function () { state.sort = sel.value; render(); } }, [
      h('option', { value: 'new', text: t('sortNew') }),
      h('option', { value: 'low', text: t('sortLow') }),
      h('option', { value: 'high', text: t('sortHigh') })
    ]);
    sel.value = state.sort;
    return sel;
  }

  function listView(title, intro, items, activeSlug, emptyView) {
    var sorted = sortItems(items);
    var shown = sorted.slice(0, state.limit);
    var root = h('div', { class: 'wrap' }, [
      h('h1', { class: 'page-title', text: title }),
      intro ? h('p', { class: 'intro', text: intro }) : null,
      chips(activeSlug)
    ]);
    if (!items.length) {
      root.appendChild(emptyView);
      return root;
    }
    root.appendChild(h('div', { class: 'toolbar' }, [
      h('p', { text: countLabel(items.length) }),
      sortSelect()
    ]));
    root.appendChild(grid(shown));
    if (sorted.length > shown.length) {
      root.appendChild(h('div', { class: 'more' }, [
        h('button', { type: 'button', class: 'btn ghost', text: t('showMore'), onclick: function () { state.limit += PAGE_SIZE; render(); } })
      ]));
    }
    root.appendChild(h('p', { class: 'note', text: t('priceNote') + t('disclosureText') }));
    return root;
  }

  function searchView() {
    var terms = state.query.toLowerCase().split(/\s+/).filter(Boolean);
    var hits = state.products.filter(function (p) {
      var hay = (p.name + ' ' + p.brand + ' ' + p.description + ' ' + p.category + ' ' + (CAT_AR[p.category] || '')).toLowerCase();
      return terms.every(function (tm) { return hay.indexOf(tm) !== -1; });
    });
    return listView(t('searchTitle'), t('searchIntro', { q: state.query }), hits, 'search',
      emptyBox(t('noMatchTitle'), t('noMatchText'), { label: t('shopAllBtn'), fn: function () { go('shop'); } }));
  }

  function textView(title, paragraphs, extra) {
    return h('div', { class: 'wrap' }, [h('div', { class: 'text' },
      [h('h1', { class: 'page-title', text: title })]
        .concat(paragraphs.map(function (tx) { return h('p', { text: tx }); }))
        .concat(extra || []))]);
  }

  function render() {
    var app = getEl('app');
    applyDocLang();
    renderNav();
    var p = state.page, view, cat;

    if (state.error && !state.products.length) {
      view = h('div', { class: 'empty' }, [
        h('h2', { text: t('errText') }),
        h('button', { type: 'button', class: 'btn', text: t('tryAgain'), onclick: fetchProducts })
      ]);
    } else if (p === 'about') view = textView(t('about'), [t('aboutP1'), t('aboutP2')]);
    else if (p === 'disclosure') view = textView(t('disclosure'), [t('disclosureText'), t('discP2')]);
    else if (p === 'contact') {
      view = textView(t('contact'), [t('contactP1'), t('contactP2')], [
        h('p', { text: CFG.contactEmail ? (t('contactEmailPre') + CFG.contactEmail) : t('contactSoon') })
      ]);
    } else if (p === 'search') view = searchView();
    else if (p === 'shop') {
      view = listView(t('allFindsTitle'), t('allFindsIntro'), state.products, 'shop',
        emptyBox(t('emptyColTitle'), t('emptyColText'), null));
    } else if ((cat = catBySlug(p))) {
      view = listView(catLabel(cat.name), null, inCategory(cat.name), cat.slug,
        emptyBox(t('comingSoon'), t('emptyCatText', { cat: catLabel(cat.name) }),
          { label: t('shopAllBtn'), fn: function () { go('shop'); } }));
    } else {
      view = homeView();
    }

    if (app) {
      app.textContent = '';
      app.appendChild(view);
    }
    renderFoot();
  }

  function fetchProducts() {
    state.loading = true;
    state.error = false;
    render();
    fetch(API_URL, { method: 'GET', redirect: 'follow' })
      .then(function (res) {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then(function (data) {
        state.products = Array.isArray(data.products) ? data.products : [];
        if (Array.isArray(data.categories) && data.categories.length) {
          state.categories = data.categories.slice();
          var hasGifts = state.categories.some(function (c) { return c.slug === 'gifts-favors' || c.name === 'Gifts & Favors'; });
          if (!hasGifts) {
            state.categories.push({ name: 'Gifts & Favors', nameAr: 'توزيعات وهدايا', slug: 'gifts-favors' });
          }
        }
        state.loading = false;
        render();
      })
      .catch(function () {
        state.loading = false;
        state.error = true;
        render();
      });
  }

  function bindEvents() {
    var logoEl = getEl('logo');
    var qInput = getEl('q');
    var langBtn = getEl('langBtn');

    if (logoEl) logoEl.addEventListener('click', function (e) { e.preventDefault(); go('home'); });
    if (qInput) {
      qInput.addEventListener('input', function () {
        var v = qInput.value.trim();
        if (v) { state.page = 'search'; state.query = v; state.limit = PAGE_SIZE; render(); }
        else if (state.page === 'search') { go('home'); }
      });
    }
    if (langBtn) langBtn.addEventListener('click', function (e) { e.preventDefault(); toggleLang(); });
  }

  bindEvents();
  fetchProducts();
})();

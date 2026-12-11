'use strict';
// Shopify tags for LiquidJS: schema, style, form, paginate, section, sections, layout, doc.
// Tags that CONVENTIONS forbids (include, javascript, stylesheet) and tags the harness does not
// implement (content_for, LiquidJS's own block) fail at parse time with a clear message.
const { Tag, Hash, evalToken } = require('liquidjs');
const { escapeHtml } = require('./util');

function consumeRaw(tagName, endName, remainTokens, tagToken) {
  const tokens = [];
  while (remainTokens.length) {
    const t = remainTokens.shift();
    if (t.kind === 4 /* Tag */ && t.name === endName) return tokens;
    tokens.push(t);
  }
  throw new Error(`tag {% ${tagName} %} not closed with {% ${endName} %}`);
}

function parseBody(tagName, endName, remainTokens, parser) {
  const templates = [];
  while (remainTokens.length) {
    const token = remainTokens.shift();
    if (token.kind === 4 && token.name === endName) return templates;
    templates.push(parser.parseToken(token, remainTokens));
  }
  throw new Error(`tag {% ${tagName} %} not closed with {% ${endName} %}`);
}

const FORM_TYPES = {
  product: (o) => ({ action: '/cart/add', id: o && o.id ? `product_form_${o.id}` : 'product_form', cls: 'shopify-product-form', enctype: 'multipart/form-data' }),
  cart: () => ({ action: '/cart', id: 'cart_form', cls: 'shopify-cart-form', enctype: 'multipart/form-data' }),
  contact: () => ({ action: '/contact#contact_form', id: 'contact_form', cls: 'contact-form', anchorAction: '/contact' }),
  customer: () => ({ action: '/contact#contact_form', id: 'contact_form', cls: 'contact-form', anchorAction: '/contact' }),
  localization: () => ({ action: '/localization', id: 'localization_form', cls: 'shopify-localization-form', enctype: 'multipart/form-data', extra: (st) => [['_method', 'put'], ['return_to', st.path]] }),
  customer_login: () => ({ action: '/account/login', id: 'customer_login', cls: null }),
  create_customer: () => ({ action: '/account', id: 'create_customer', cls: null }),
  recover_customer_password: () => ({ action: '/account/recover', id: 'recover_customer_password', cls: null }),
  activate_customer_password: () => ({ action: '/account/activate', id: 'activate_customer_password', cls: null }),
  reset_customer_password: () => ({ action: '/account/reset', id: 'reset_customer_password', cls: null }),
  guest_login: () => ({ action: '/account/login', id: 'customer_login_guest', cls: null }),
  customer_address: (o) => ({ action: o && o.id ? `/account/addresses/${o.id}` : '/account/addresses', id: o && o.id ? `address_form_${o.id}` : 'address_form_new', cls: null }),
  storefront_password: () => ({ action: '/password', id: 'login_form', cls: 'storefront-password-form' }),
  new_comment: (o) => ({ action: o && o.url ? `${o.url}/comments` : '/comments', id: 'comment_form', cls: 'comment-form' }),
  currency: () => ({ action: '/cart/update', id: 'currency_form', cls: 'shopify-currency-form', enctype: 'multipart/form-data' }),
};

function registerTags(engine, h) {
  const forbid = (name, why) => {
    engine.registerTag(
      name,
      class extends Tag {
        constructor(token) {
          super(token, [], engine);
          throw new Error(`{% ${name} %} is ${why}`);
        }
      }
    );
  };
  forbid('include', 'forbidden by CONVENTIONS (use {% render %})');
  forbid('javascript', 'forbidden by CONVENTIONS (put JS in assets/*.js and load it with script_tag)');
  forbid('stylesheet', 'forbidden by CONVENTIONS (put CSS in assets/section-*.css and use {% style %} for per-instance values)');
  forbid('block', 'not a Shopify tag');
  forbid('content_for', 'not supported by the harness (theme blocks / content_for are outside CONVENTIONS "Allowed Liquid")');

  engine.registerTag(
    'schema',
    class extends Tag {
      constructor(token, remainTokens, liquid) {
        super(token, remainTokens, liquid);
        consumeRaw('schema', 'endschema', remainTokens, token);
      }
      render() {
        return '';
      }
    }
  );

  engine.registerTag(
    'doc',
    class extends Tag {
      constructor(token, remainTokens, liquid) {
        super(token, remainTokens, liquid);
        consumeRaw('doc', 'enddoc', remainTokens, token);
      }
      render() {
        return '';
      }
    }
  );

  engine.registerTag(
    'style',
    class extends Tag {
      constructor(token, remainTokens, liquid, parser) {
        super(token, remainTokens, liquid);
        this.templates = parseBody('style', 'endstyle', remainTokens, parser);
      }
      *render(ctx, emitter) {
        const html = yield this.liquid.renderer.renderTemplates(this.templates, ctx);
        emitter.write(`<style data-shopify>${html}</style>`);
      }
    }
  );

  engine.registerTag(
    'layout',
    class extends Tag {
      constructor(token, remainTokens, liquid) {
        super(token, remainTokens, liquid);
        // The layout is detected by the harness before rendering (see theme.js detectLayout).
      }
      render() {
        return '';
      }
    }
  );

  engine.registerTag(
    'section',
    class extends Tag {
      constructor(token, remainTokens, liquid) {
        super(token, remainTokens, liquid);
        this.nameToken = this.tokenizer.readValue();
        if (!this.nameToken) throw new Error('{% section %} needs a quoted section name');
      }
      *render(ctx, emitter) {
        const name = yield evalToken(this.nameToken, ctx);
        const html = yield h.renderStaticSection(String(name), ctx.globals.__state);
        emitter.write(html);
      }
    }
  );

  engine.registerTag(
    'sections',
    class extends Tag {
      constructor(token, remainTokens, liquid) {
        super(token, remainTokens, liquid);
        this.nameToken = this.tokenizer.readValue();
        if (!this.nameToken) throw new Error('{% sections %} needs a quoted section group name');
      }
      *render(ctx, emitter) {
        const name = yield evalToken(this.nameToken, ctx);
        const html = yield h.renderSectionGroup(String(name), ctx.globals.__state);
        emitter.write(html);
      }
    }
  );

  engine.registerTag(
    'form',
    class extends Tag {
      constructor(token, remainTokens, liquid, parser) {
        super(token, remainTokens, liquid);
        const tk = this.tokenizer;
        this.typeToken = tk.readValue();
        if (!this.typeToken) throw new Error("{% form %} needs a form type, e.g. {% form 'product', product %}");
        tk.skipBlank();
        if (tk.peek() === ',') tk.advance();
        tk.skipBlank();
        const save = tk.p;
        const v = tk.readValue();
        tk.skipBlank();
        if (v && tk.peek() !== ':') {
          this.objToken = v;
          if (tk.peek() === ',') tk.advance();
        } else {
          tk.p = save;
        }
        this.hash = new Hash(tk, liquid.options.keyValueSeparator);
        this.templates = parseBody('form', 'endform', remainTokens, parser);
      }
      *render(ctx, emitter) {
        const type = String(yield evalToken(this.typeToken, ctx));
        const obj = this.objToken ? yield evalToken(this.objToken, ctx) : null;
        const attrs = yield* this.hash.render(ctx);
        const spec = FORM_TYPES[type];
        if (!spec) throw new Error(`{% form '${type}' %}: unknown form type`);
        const s = spec(obj);
        const st = ctx.globals.__state || { path: '/' };
        const id = attrs.id != null ? attrs.id : s.id;
        let action = s.action;
        if (s.anchorAction) action = `${s.anchorAction}#${id}`;
        const parts = [`method="post"`, `action="${escapeHtml(action)}"`, `id="${escapeHtml(id)}"`, `accept-charset="UTF-8"`];
        const cls = attrs.class != null ? attrs.class : s.cls;
        if (cls) parts.push(`class="${escapeHtml(cls)}"`);
        if (s.enctype) parts.push(`enctype="${s.enctype}"`);
        for (const [k, val] of Object.entries(attrs)) {
          if (['id', 'class', 'return_to'].includes(k) || val == null || val === false) continue;
          parts.push(val === true ? k : `${k}="${escapeHtml(val)}"`);
        }
        const hidden = [['form_type', type], ['utf8', '✓'], ...(s.extra ? s.extra(st) : [])];
        if (attrs.return_to != null) hidden.push(['return_to', attrs.return_to]);
        const form = { id, errors: null, 'posted_successfully?': false, author: '', body: '', email: '', name: '', phone: '', password_needed: false, address1: '', address2: '', city: '', company: '', country: '', first_name: '', last_name: '', province: '', zip: '', set_as_default_checkbox: '', __product: type === 'product' ? obj : null };
        // Shopify redirects a posted contact / customer form to ?contact_posted=true / ?customer_posted=true (serve.js does too).
        const q = st.query || {};
        if ((type === 'contact' && q.contact_posted === 'true') || (type === 'customer' && q.customer_posted === 'true')) form['posted_successfully?'] = true;
        ctx.push({ form });
        const inner = yield this.liquid.renderer.renderTemplates(this.templates, ctx);
        ctx.pop();
        emitter.write(`<form ${parts.join(' ')}>` + hidden.map(([k, val]) => `<input type="hidden" name="${k}" value="${escapeHtml(val)}" />`).join('') + inner + '</form>');
      }
    }
  );

  engine.registerTag(
    'paginate',
    class extends Tag {
      constructor(token, remainTokens, liquid, parser) {
        super(token, remainTokens, liquid);
        const tk = this.tokenizer;
        this.listToken = tk.readValue();
        tk.skipBlank();
        const by = tk.readIdentifier();
        if (!this.listToken || by.content !== 'by') throw new Error('{% paginate %} syntax: {% paginate collection.products by 12 %}');
        this.sizeToken = tk.readValue();
        this.hash = new Hash(tk, liquid.options.keyValueSeparator);
        const props = this.listToken.props || [];
        this.path = props.map((p) => (p && p.content !== undefined ? p.content : null));
        if (!this.path.length || this.path.some((p) => p == null)) throw new Error('{% paginate %}: use a plain path like collection.products, blog.articles, search.results or collections');
        this.templates = parseBody('paginate', 'endpaginate', remainTokens, parser);
      }
      *render(ctx, emitter) {
        const size = Math.max(1, parseInt(yield evalToken(this.sizeToken, ctx), 10) || 50);
        const opts = yield* this.hash.render(ctx);
        const window = parseInt(opts.window_size, 10) || 3;
        const raw = yield evalToken(this.listToken, ctx);
        const list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? Object.values(raw) : [];
        const st = ctx.globals.__state || { path: '/', page: 1 };
        const pages = Math.ceil(list.length / size);
        const page = Math.min(Math.max(1, st.page || 1), Math.max(1, pages));
        const items = list.slice((page - 1) * size, page * size);
        const url = (n) => `${st.path}?page=${n}`;
        const parts = [];
        let last = 0;
        for (let n = 1; n <= pages; n++) {
          if (n === 1 || n === pages || Math.abs(n - page) <= window - 1) {
            if (last && n - last > 1) parts.push({ title: '&hellip;', url: '', is_link: false });
            parts.push(n === page ? { title: n, url: '', is_link: false } : { title: n, url: url(n), is_link: true });
            last = n;
          }
        }
        const paginate = {
          current_offset: (page - 1) * size, current_page: page, items: list.length, page_size: size, pages, parts,
          next: page < pages ? { title: 'Next &raquo;', url: url(page + 1), is_link: true } : null,
          previous: page > 1 ? { title: '&laquo; Previous', url: url(page - 1), is_link: true } : null,
        };
        const scope = { paginate };
        const [root, ...rest] = this.path;
        if (!rest.length) scope[root] = items;
        else {
          const base = yield ctx._get([root]);
          const clone = (o) => (o && typeof o === 'object' ? Object.create(Object.getPrototypeOf(o), Object.getOwnPropertyDescriptors(o)) : {});
          const top = clone(base);
          let cur = top;
          for (let i = 0; i < rest.length - 1; i++) {
            cur[rest[i]] = clone(cur[rest[i]]);
            cur = cur[rest[i]];
          }
          Object.defineProperty(cur, rest[rest.length - 1], { value: items, enumerable: true, configurable: true, writable: true });
          scope[root] = top;
        }
        ctx.push(scope);
        yield this.liquid.renderer.renderTemplates(this.templates, ctx, emitter);
        ctx.pop();
      }
    }
  );
}

module.exports = { registerTags };

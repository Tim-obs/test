'use strict';
// Maps a storefront URL (path + query) to harness render options, like Shopify picks a template:
// resource type from the path, alternate template from the resource's template_suffix or ?view=.
const fs = require('fs');
const path = require('path');

function templateExists(themeDir, name) {
  return ['json', 'liquid'].some((ext) => fs.existsSync(path.join(themeDir, 'templates', `${name}.${ext}`)));
}

// Returns { template, handle?, article?, status, page, q, variant, path } or null for non-page URLs.
function routeFor(h, pathname, query = {}) {
  const st = h.store;
  let p = decodeURIComponent(pathname || '/').replace(/\/+$/, '') || '/';
  const out = { status: 200, path: p, page: query.page, q: query.q, variant: query.variant };
  const withSuffix = (base, suffix) => {
    const view = query.view;
    if (view && templateExists(h.themeDir, `${base}.${view}`)) return `${base}.${view}`;
    if (suffix && templateExists(h.themeDir, `${base}.${suffix}`)) return `${base}.${suffix}`;
    return base;
  };
  const notFound = () => ({ ...out, template: '404', status: 404 });
  let m;
  if (p === '/') return { ...out, template: withSuffix('index') };
  if ((m = p.match(/^\/(?:collections\/[^/]+\/)?products\/([^/]+)$/))) {
    const prod = st.productsByHandle.get(m[1]);
    return prod ? { ...out, template: withSuffix('product', prod.template_suffix), handle: m[1] } : notFound();
  }
  if (p === '/collections') return { ...out, template: withSuffix('list-collections') };
  if ((m = p.match(/^\/collections\/([^/]+)$/))) {
    const col = st.collections.find((c) => c.handle === m[1]);
    return col ? { ...out, template: withSuffix('collection', col.template_suffix), handle: m[1] } : notFound();
  }
  if (p === '/cart') return { ...out, template: withSuffix('cart') };
  if ((m = p.match(/^\/pages\/([^/]+)$/))) {
    const pg = st.pages.find((x) => x.handle === m[1]);
    return pg ? { ...out, template: withSuffix('page', pg.template_suffix), handle: m[1] } : notFound();
  }
  if ((m = p.match(/^\/blogs\/([^/]+)$/))) {
    const blog = st.blogs.find((b) => b.handle === m[1]);
    return blog ? { ...out, template: withSuffix('blog', blog.template_suffix), handle: m[1] } : notFound();
  }
  if ((m = p.match(/^\/blogs\/([^/]+)\/([^/]+)$/))) {
    const blog = st.blogs.find((b) => b.handle === m[1]);
    const art = blog && blog.articles.find((a) => a.handle === m[2]);
    return art ? { ...out, template: withSuffix('article', art.template_suffix), article: `${m[1]}/${m[2]}` } : notFound();
  }
  if (p === '/search') return { ...out, template: withSuffix('search'), q: query.q != null ? String(query.q) : '' };
  if (p === '/password') return { ...out, template: 'password' };
  if (p === '/account/login') return { ...out, template: 'customers/login' };
  if (p === '/account/register') return { ...out, template: 'customers/register' };
  if (p === '/account') return { ...out, template: 'customers/account' };
  if (p === '/account/addresses') return { ...out, template: 'customers/addresses' };
  if (/^\/gift_cards\//.test(p)) return { ...out, template: 'gift_card' };
  return notFound();
}

module.exports = { routeFor, templateExists };

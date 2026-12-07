import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

export const name='Faizan Ahmed';
export const title='Faizan Ahmed | Web Developer & Motion Designer';
export const description='Faizan Ahmed builds responsive websites, landing pages, AI enquiry flows and short motion promos. Based in Pakistan and available for remote freelance work.';
const profile='https://github.com/ahmedfaizan931star-dev';
const fiverr='https://www.fiverr.com/s/qbbxeDg';
const services=['Websites & landing pages','AI & enquiry flows','Short motion promos'];
const attr=(str)=>str.replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
export function publishedUrl(env={}) {
  const raw=env.SITE_URL?.trim() || env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (!raw) return null;
  const u=new URL(raw.startsWith('https://') ? raw : 'https://'+raw);
  if (u.protocol!=='https:'||u.username||u.password||u.port||u.search||u.hash||!u.hostname.includes('.')||u.hostname.endsWith('.example')||u.hostname.endsWith('.local')||!/^\/(?:[a-zA-Z0-9_][a-zA-Z0-9_.-]*\/)*$/.test(u.pathname.endsWith('/')?u.pathname:u.pathname+'/')) {
    throw new Error('SITE_URL must be a real HTTPS site URL with an optional static subdirectory');
  }
  if(!u.pathname.endsWith('/'))u.pathname+='/';
  return u;
}

export function metadata(env={}){
  const url=publishedUrl(env)?.href || '';
  const index=Boolean(url)&&(!env.VERCEL_ENV||env.VERCEL_ENV==='production');
  const person=url?url+'#faizan':profile;
  const json=JSON.stringify({
    '@context':'https://schema.org','@graph':[
      {'@type':'Person','@id':person,name,description,jobTitle:'Independent web developer and motion designer',...(url&&{url,image:url+'assets/faizan-portrait.webp'}),homeLocation:{'@type':'Country',name:'Pakistan'},sameAs:[profile]},
      ...(url?[{'@type':'ProfilePage','@id':url+'#profile',url,name:title,description,mainEntity:{'@id':person}}]:[]),
      ...services.map(service=>({'@type':'Service',name:service,provider:{'@id':person},areaServed:[{'@type':'Country',name:'Pakistan'},'Remote worldwide']}))
    ]
  }).replace(/</g,'\\u003c');
  const social=url?url+'assets/social.png':'/assets/social.png';
  const meta=[
    `<meta name="robots" content="${index?'index, follow, max-image-preview:large':'noindex, nofollow'}">`,
    ...(url?[`<link rel="canonical" href="${attr(url)}">`,`<meta property="og:url" content="${attr(url)}">`]:[]),
    '<meta property="og:type" content="profile">','<meta property="og:locale" content="en_PK">',
    `<meta property="og:title" content="${attr(title)}">`,`<meta property="og:description" content="${attr(description)}">`,
    `<meta property="og:image" content="${attr(social)}">`,'<meta property="og:image:width" content="1200">','<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="Faizan Ahmed, independent web developer and motion designer">',
    '<meta name="twitter:card" content="summary_large_image">',`<meta name="twitter:title" content="${attr(title)}">`,`<meta name="twitter:description" content="${attr(description)}">`,`<meta name="twitter:image" content="${attr(social)}">`,
    `<script type="application/ld+json">${json}</script>`
  ].join('\n  ');
  const robots=index?`User-agent: *\nAllow: /\n\nSitemap: ${url}sitemap.xml\n`:'User-agent: *\nAllow: /\n';
  const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+(index?`<url><loc>${attr(url)}</loc></url>`:'')+'</urlset>\n';
  return {meta,robots,sitemap,index,url};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const output=fileURLToPath(new URL('../dist/',import.meta.url));
  const {meta,robots,sitemap,index,url}=metadata(process.env);
  const html=await readFile(output+'index.html','utf8');
  const tag='<!--PORTFOLIO_META-->';
  if(!html.includes(tag))throw new Error('SEO metadata slot not found after build');
  await Promise.all([writeFile(output+'index.html',html.replace(tag,meta)),writeFile(output+'robots.txt',robots),writeFile(output+'sitemap.xml',sitemap)]);
  console.log(index?'Search indexing enabled for '+url:'Search indexing disabled for this preview.');
}

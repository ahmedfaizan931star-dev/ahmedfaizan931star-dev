import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {metadata} from './metadata.mjs';
import {mesh} from '../mesh.js';
test('preview is not indexed and has no example canonical',()=>{const m=metadata({});assert.match(m.meta,/noindex, nofollow/);assert.doesNotMatch(m.meta,/canonical/);assert.doesNotMatch(m.sitemap,/<loc>/)});
test('production publishes a consistent canonical and sitemap',()=>{const m=metadata({VERCEL_ENV:'production',VERCEL_PROJECT_PRODUCTION_URL:'faizan-portfolio.vercel.app'});assert.match(m.meta,/canonical" href="https:\/\/faizan-portfolio\.vercel\.app\//);assert.match(m.robots,/Sitemap: https:\/\/faizan-portfolio\.vercel\.app\/sitemap.xml/);assert.match(m.sitemap,/<loc>https:\/\/faizan-portfolio\.vercel\.app\//)});
test('Vercel preview uses canonical without inviting crawlers',()=>{const m=metadata({VERCEL_ENV:'preview',VERCEL_PROJECT_PRODUCTION_URL:'faizan-portfolio.vercel.app'});assert.equal(m.index,false);assert.match(m.meta,/canonical/);assert.match(m.meta,/noindex/);assert.doesNotMatch(m.sitemap,/<loc>/)});
test('placeholder URLs are rejected',()=>{assert.throws(()=>metadata({SITE_URL:'https://not-real.example'}))});
test('3D faces have finite coordinates, colors, depth order and change with viewpoint',()=>{const a=mesh(500,420),b=mesh(500,420,.4);assert.ok(a.length>600);assert.ok(a.every((p,i)=>p.xy.length===8&&p.xy.every(Number.isFinite)&&/^rgb\(/.test(p.color)&&(!i||p.depth>=a[i-1].depth)));assert.notDeepEqual(a[12].xy,b[12].xy)});
test('pre-rendered document contains all key visitor content without JS',async()=>{const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');for(const needle of ['<title>Faizan Ahmed','<h1','id="work"','id="contact"','application/ld+json','artifactloop.vercel.app','/Coding-agent/dental/','www.fiverr.com/s/qbbxeDg'])assert.ok(html.includes(needle),needle);assert.doesNotMatch(html,/gmail\.com/);assert.ok(!html.includes('PORTFOLIO_META'))});

test('optimized 4:3 portrait is shipped and described',async()=>{const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');const file=await readFile(new URL('../dist/assets/faizan-portrait.webp',import.meta.url));assert.match(html,/alt="Portrait of Faizan Ahmed"/);assert.match(html,/width="960" height="720" loading="lazy"/);assert.equal(file.subarray(8,12).toString(),'WEBP');assert.ok(file.length<180000)});

test('GitHub project Pages URLs retain the exact repository base',()=>{
  const url='https://ahmedfaizan931star-dev.github.io/ahmedfaizan931star-dev/';
  const m=metadata({SITE_URL:url.slice(0,-1)});
  assert.equal(m.url,url);
  assert.ok(m.meta.includes('href="'+url+'"'));
  assert.ok(m.meta.includes('content="'+url+'assets/social.png"'));
  assert.ok(m.meta.includes(url+'assets/faizan-portrait.webp'));
  assert.ok(m.sitemap.includes('<loc>'+url+'</loc>'));
});
test('built local resources use the configured Pages path',async()=>{
  const path=process.env.SITE_URL ? new URL(metadata(process.env).url).pathname : '/';
  const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
  for(const file of ['icon.svg','mesh.svg','faizan-portrait.webp','afterlight-poster.webp','afterlight.mp4']) assert.ok(html.includes('"'+path+'assets/'+file+'"'),file);
  assert.ok(html.includes('"'+path+'assets/index-'));
});

test('motion preview only loads on demand and remains small',async()=>{const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');const media=await readFile(new URL('../dist/assets/afterlight.mp4',import.meta.url));const path=process.env.SITE_URL ? new URL(metadata(process.env).url).pathname : '/';assert.match(html,/<video[^>]*preload="none"/);assert.ok(!/\sautoplay[\s>]/.test(html));assert.ok(html.includes('href="'+path+'assets/afterlight.mp4" download'));assert.equal(media.subarray(4,8).toString(),'ftyp');assert.ok(media.length<325000)});

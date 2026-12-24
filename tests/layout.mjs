// Optional browser checks. These use the in-memory preview, never production.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {chromium, firefox, webkit} from 'playwright-core';

const sheets=JSON.parse(readFileSync(new URL('../public/catalog.json',import.meta.url)));
const screens=[[320,568],[375,812],[390,844],[600,960],[740,412],[741,1024],
  [768,1024],[844,390],[860,1180],[861,412],[1024,768],[1280,800],[1920,1080]];

async function checkWidths(page,label){
  for(const [width,height] of screens){
    await page.setViewportSize({width,height});
    const errors=await page.evaluate(()=>{
      const root=document.querySelector('#panel[open],#study[open]')||document.documentElement;
      const selectors='.row,.row .btn,.sectionhead,.filters,.cards,.mast,.readbar,.walk,.scene,.transport,.wrapped pre,.inner';
      return [root,...root.querySelectorAll(selectors)]
        .filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2)
        .map(el=>el.id||el.className||el.tagName);
    });
    assert.deepEqual(errors,[],label+' at '+width+'x'+height);
  }
}

async function check(browser,url){
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  page.setDefaultTimeout(10000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.waitForSelector('.row');
  for(const sheet of sheets){
    await page.evaluate(id=>{location.hash=id},sheet.id);
    await page.waitForSelector('[data-done^="'+sheet.id+'-"]');
    assert.equal(await page.locator('.row').count(),sheet.rows.length);
    await checkWidths(page,sheet.id);
  }
  await page.setViewportSize({width:320,height:640});
  await page.locator('.cards .tabset button').first().tap();
  await page.waitForSelector('[data-done^=neetcode250]');
  await page.selectOption('#sheetChoice','blind75');
  await page.waitForSelector('[data-done^=blind75]');
  await page.tap('#filterToggle');
  await page.selectOption('#status','unsolved');
  assert.equal(await page.textContent('#filterToggle span'),'1');
  await page.fill('#query','two sum');
  await page.tap('.qtitle [data-read=blind75-2]');
  await page.waitForSelector('.walk');
  await page.selectOption('#methodChoice','3');
  await page.tap('.nextstep');
  assert.match(await page.textContent('.runid'),/^Step 2 /);
  await page.tap('#seekcode');
  await page.tap('#wrapCode');
  for(const language of ['java','cpp','python']){
    await page.tap('[data-lang='+language+']');
    await checkWidths(page,language);
  }
  await page.evaluate(()=>{location.hash='neetcode250/simplify-path?method=1'});
  await page.waitForSelector('#studytitle:text("Simplify Path")');
  await page.setViewportSize({width:320,height:640});
  await page.waitForSelector('.vbody[tabindex]');
  await page.setViewportSize({width:1024,height:768});
  await page.waitForSelector('.vbody[tabindex]',{state:'detached'});
  await page.tap('#exit');
  await page.waitForSelector('#study[open]',{state:'detached'});
  await page.tap('[data-account]');
  await checkWidths(page,'account');
  await page.keyboard.press('Escape');
  await page.tap('[data-subject="interview"]');
  await page.waitForSelector('.ig-grid');
  assert.equal(await page.locator('.ig-subject').count(),11);
  await checkWidths(page,'interview prep');
  await page.fill('#ig-find','hallucinations');
  await page.tap('.ig-hit[href="#ai/6"]');
  await page.tap('.ig-recap > summary');
  assert.equal(await page.locator('.ig-recap dt').count(),6);
  await checkWidths(page,'interview recap');
  await page.tap('#ig-recall');
  await page.tap('#ig-show');
  await page.tap('#ig-again');
  await page.tap('a.eyebrow');
  await page.tap('#ig-review');
  assert.equal(await page.locator('.ig-hit').count(),1);
  await page.tap('[data-subject="sql"]');
  await page.waitForSelector('.sq-row');
  assert.equal(await page.locator('.sq-row').count(),50);
  await checkWidths(page,'SQL 50');
  await page.setViewportSize({width:375,height:812});
  await page.tap('.sq-start a');
  await page.tap('.sq-next');
  assert.match(await page.textContent('.sq-scene'),/AND requires/);
  await page.tap('.sq-next');
  assert.deepEqual(await page.locator('.sq-scene td').allTextContents(),['8','10']);
  await page.tap('#ig-run');
  await page.waitForSelector('#ig-result .ig-warn');
  await page.fill('#ig-editor',await page.textContent('.sq-answer code'));
  await page.tap('#ig-run');
  await page.waitForSelector('#ig-result .ig-good');
  await page.tap('#sq-save');
  await checkWidths(page,'SQL walkthrough');
  await page.tap('.sq-top a');
  await page.selectOption('#sq-status','Review');
  assert.equal(await page.locator('.sq-row').count(),1);
  assert.ok(await page.isChecked('[data-sq-done="0"]'));
  for(const [slug,size] of [['datalemur',30],['advanced',5],['concepts',9],['lab',24]]){
    await page.tap('.sq-phases a[href="#sql/'+slug+'"]');
    await page.waitForSelector('.sq-phases a[href="#sql/'+slug+'"][aria-current]');
    assert.equal(await page.locator('.sq-row').count(),size);
    await checkWidths(page,slug);
    if(slug==='concepts'){
      await page.tap('.sq-start a');
      await page.waitForSelector('.ig-actions a[href="#dbms/3/sql"]');
      await page.tap('a[href="#sql/concepts"]');
      await page.waitForSelector('.sq-row');
    }
    if(slug==='datalemur'){
      await page.fill('#sq-search','Snapchat');
      assert.equal(await page.locator('.sq-row').count(),1);
      await page.tap('.sq-title');
      await page.tap('.sq-answer summary');
      await checkWidths(page,'SQL long query');
      await page.tap('.sq-top a');
    }
  }
  await page.tap('.sq-title[href="#sql/1"]');
  await page.fill('#ig-editor', 'SELECT id, amount FROM orders');
  await page.tap('#ig-run');
  await page.waitForSelector('#ig-result .ig-warn');
  await page.fill('#ig-editor', await page.textContent('#ig-lab pre'));
  await page.tap('#ig-run');
  await page.waitForSelector('#ig-result .ig-good');
  await checkWidths(page,'SQL lab');
  await page.reload();
  await page.waitForSelector('#ig-known[aria-pressed="true"]');
  assert.equal(await page.inputValue('#ig-editor'),await page.textContent('#ig-lab pre'));
  await page.tap('[data-subject="DSA"]');
  await page.waitForSelector('#list');
  assert.deepEqual(errors,[]);
}

const server=spawn(process.execPath,['tests/local.mjs'],{
  env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit'],windowsHide:true
});
try{
  const url=String((await once(server.stdout,'data'))[0]).trim();
  assert.match(url,/^http:\/\/127\.0\.0\.1:\d+$/);
  const engines=[chromium,firefox,webkit].filter(engine=>!process.argv[2]||process.argv[2]===engine.name());
  assert.ok(engines.length,'Choose chromium, firefox or webkit');
  for(const engine of engines){
    const executablePath=process.env[engine.name().toUpperCase()+'_EXECUTABLE_PATH'];
    const browser=await engine.launch({executablePath});
    try{
      await check(browser,url);
      console.log(engine.name(),screens.length,'screen sizes passed');
    }finally{await browser.close()}
  }
}finally{server.kill()}

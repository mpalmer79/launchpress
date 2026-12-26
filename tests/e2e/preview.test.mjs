// The one-file preview: the whole app opened straight from disk.
import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
import {visit,make} from './helpers.mjs';import {previewFile} from '../../scripts/preview-file.mjs';

test('the preview file runs from disk, asks nothing of the network and keeps work',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'launchpress-preview-')),file=join(dir,'launchpress-preview.html');t.after(()=>rmSync(dir,{recursive:true,force:true}));writeFileSync(file,previewFile());
 const page=await visit(t),asked=[];await page.goto('about:blank');page.on('request',r=>{if(/^https?:/.test(r.url()))asked.push(r.url())});
 await page.goto(pathToFileURL(file).href);const shop=await make(page,'Handmade mugs for £24 called Slow Kiln');await shop.getByText('Slow Kiln').first().waitFor();
 await page.waitForFunction(()=>localStorage.getItem('press2')?.includes('Slow Kiln'));await page.reload();await page.waitForFunction(()=>$('brand').value==='Slow Kiln');assert.deepEqual(asked,[])
});

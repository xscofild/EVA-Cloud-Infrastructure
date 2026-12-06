import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch();
const html=`<!doctype html><meta charset="utf-8"><label for="age">Age</label>
<input id="age"><button type="button">Check</button><output role="status">Waiting</output>
<script>document.querySelector('button').onclick=()=>{
 const v=document.querySelector('input').value.trim();
 document.querySelector('output').textContent=!/^\\d+$/.test(v)?'Review':(Number(v)>=18&&Number(v)<=130?'Eligible':'Not eligible');
}</script>`;
try {
 for(const [name,value,wanted] of [['minimum','18','Eligible'],['under','17','Not eligible'],['missing','','Review']]){
  const context=await browser.newContext();
  try{
   await context.tracing.start({screenshots:true,snapshots:true,sources:false});
   const page=await context.newPage();
   await page.setContent(html);
   await page.getByLabel('Age').fill(value);
   await page.getByRole('button',{name:'Check'}).click();
   assert.equal(await page.getByRole('status').textContent(),wanted);
   console.log(JSON.stringify({name,wanted,actual:await page.getByRole('status').textContent()}));
  } finally {try {await context.tracing.stop({path:'trace-'+name+'.zip'});}finally{await context.close();}}
 }
}finally{await browser.close();}

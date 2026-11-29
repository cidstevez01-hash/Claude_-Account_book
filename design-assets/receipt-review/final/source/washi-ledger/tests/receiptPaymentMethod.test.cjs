const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test'),ts=require('typescript');
const exportsForTest={};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'../src/lib/receiptPaymentMethod.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:exportsForTest});
const match=exportsForTest.matchReceiptPaymentMethod;
const methods=[['cash','现金','現金'],['credit','信用卡','クレジットカード'],['merpay','メルペイ','メルペイ'],['rakuten','楽天ペイ','楽天ペイ'],['paypay','PayPay','ペイペイ'],['suica','Suica','Suica'],['amazon','Amazon','Amazon'],['bank','银行转账','銀行振込'],['paidy','Paidy','ペイディ']].map(([code,zh,ja])=>({code,zh,ja,pointRate:null}));
test('printed aliases match existing payment methods after case/width/space normalization',()=>{
 for(const[raw,code]of[['現金','cash'],['現計','cash'],['クレジット','credit'],['ＶＩＳＡ','credit'],['Master Card','credit'],['メルペイ','merpay'],['MERPAY','merpay'],['Rakuten Pay','rakuten'],['ＰａｙＰａｙ','paypay'],['スイカ','suica'],['Amazon Pay','amazon'],['bank transfer','bank'],['ペイディー','paidy']]) assert.equal(match(raw,methods),code,raw);
});
test('unknown, missing, promotional, reward-only and compound tenders do not guess',()=>{
 for(const raw of[null,undefined,'','コード決済','電子マネー','交通系IC','楽天ポイント','PayPayポイント','Suicaキャンペーン','メルペイ残高','現金 + メルペイ','PayPay/Suica','PayPayカード','VISAデビット','口座振替']) assert.equal(match(raw,methods),null,String(raw));
 assert.equal(match('メルペイ',methods.filter(m=>m.code!=='merpay')),null);
});
test('duplicate names and aliases stay ambiguous; exact custom name takes precedence',()=>{
 assert.equal(match('Merpay',[...methods,{code:'custom',zh:'メルペイ',ja:'Merpay'}]),null);
 assert.equal(match('メルベイ',[...methods,{code:'custom',zh:'メルペイ',ja:'Merpay'}]),null);
 assert.equal(match('現金',[...methods,{code:'other',zh:'現金',ja:'現金'}]),null);
 assert.equal(match('VISA',[...methods,{code:'visa-specific',zh:'VISA',ja:'Visa'}]),'visa-specific');
 assert.equal(match('公司卡',[{code:'company',zh:'公司卡',ja:'法人カード'}]),'company');
});

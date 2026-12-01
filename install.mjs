import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createInterface} from 'node:readline/promises';
import {pipeline} from 'node:stream/promises';
import {Readable} from 'node:stream';
const rl=createInterface({input:process.stdin,output:process.stdout});
const ask=async(q,d='')=>(await rl.question(q+(d?' ['+d+']':'')+': ')).trim()||d;
const run=(cmd,args,cwd)=>{const r=spawnSync(cmd,args,{cwd,stdio:'inherit',shell:false});if(r.error||r.status!==0)throw Error(cmd+' failed');};
let temp,root,created=false;
try {
 console.log('PorchNode installer — development preview');
 const major=Number(process.versions.node.split('.')[0]);
 const x86=process.platform==='win32'&&process.arch==='ia32';
 const mode=await ask('Component: 1 Full BBS (preview), 2 Remote Door Agent',x86?'2':'1');
 if(!['1','2'].includes(mode))throw Error('Invalid component');
 if(mode==='1'&&(major!==24||x86))throw Error('Full BBS requires Node 24 and a supported 64-bit OS');
 if(mode==='2'&&major!==(x86?22:24))throw Error('Unsupported Node major for this agent');
 const npm=process.platform==='win32'?'npm.cmd':'npm';
 const npmRun=(args,cwd)=>process.platform==='win32'?run(process.env.ComSpec||'cmd.exe',['/d','/c','npm.cmd',...args],cwd):run(npm,args,cwd);
 npmRun(['--version'],process.cwd());
 const tag=await ask('Approved release tag (see GitHub Releases)');
 if(!/^v[0-9]+\.[0-9]+\.[0-9]+(?:-[A-Za-z0-9.-]+)?$/.test(tag))throw Error('Invalid release tag');
 const base='https://github.com/javadude334/PorchNode-Releases/releases/download/'+tag+'/';
 const checks=await fetch(base+'SHA256SUMS');
 if(!checks.ok)throw Error('Approved release checksum unavailable: HTTP '+checks.status);
 const match=(await checks.text()).split(/\r?\n/).map(s=>/^([a-f0-9]{64})\s+\*?porchnode-app\.tar\.gz$/i.exec(s)).find(Boolean);
 if(!match)throw Error('Archive checksum missing');
 root=path.resolve(await ask('New installation directory',path.join(os.homedir(),mode==='2'?'PorchNodeAgent':'PorchNode')));
 if(fs.existsSync(root))throw Error('Installation directory already exists; refusing overwrite');
 temp=fs.mkdtempSync(path.join(os.tmpdir(),'porchnode-'));
 const archive=path.join(temp,'porchnode-app.tar.gz');
 const response=await fetch(base+'porchnode-app.tar.gz');
 if(!response.ok||!response.body)throw Error('Release archive unavailable');
 await pipeline(Readable.fromWeb(response.body),fs.createWriteStream(archive));
 const hash=createHash('sha256');
 for await(const chunk of fs.createReadStream(archive))hash.update(chunk);
 if(hash.digest('hex')!==match[1].toLowerCase())throw Error('Checksum mismatch');
 fs.mkdirSync(root,{recursive:true});created=true;
 const app=path.join(root,'app');fs.mkdirSync(app);
 run('tar',['-xzf',archive,'-C',app],root);
 const entry=path.join(app,'apps',mode==='2'?'door-engine/src/agent.js':'porchnode/src/main.js');
 if(!fs.existsSync(entry))throw Error('Release does not contain compiled entry point');
 npmRun(['ci','--omit=dev','--no-audit','--no-fund'],app);
 const dataDir=path.join(root,'data');fs.mkdirSync(dataDir);
 const config=path.join(root,'config.json');
 if(mode==='2'){
   const url=new URL(await ask('Coordinator WSS origin (e.g. wss://bbs.example.org:9443)'));
   if(url.protocol!=='wss:'||url.pathname!=='/'||url.username||url.password||url.search||url.hash)throw Error('Expected WSS origin');
   const id=await ask('Agent ID assigned by coordinator');
   if(!/^[A-Za-z0-9_-]+$/.test(id))throw Error('Invalid agent ID');
   console.log('Registration token is visible while typing. Use a private terminal.');
   const token=await ask('Pre-issued agent token');
   if(!token)throw Error('Token required');
   fs.writeFileSync(config,JSON.stringify({url:url.origin,id,token,maxSessions:4,dataDir,programs:[{id:'tic-tac-toe',executable:process.execPath,args:[path.join(app,'apps/door-engine/src/tic-tac-toe.js')],maxSessions:4}]},null,2),{mode:0o600});
 }else{
   fs.writeFileSync(config,JSON.stringify({dataDir,features:{web:true,telnet:true,scheduler:true},web:{host:'127.0.0.1',httpPort:8081},telnet:{host:'127.0.0.1',port:2324}},null,2),{mode:0o600});
 }
 const launcher=path.join(root,'start.mjs');
 fs.writeFileSync(launcher,'import {spawn} from "node:child_process";\nconst child=spawn(process.execPath,'+JSON.stringify(mode==='2'?[entry,config]:[entry])+',{cwd:'+JSON.stringify(app)+',stdio:"inherit",env:{...process.env,PORCHNODE_CONFIG:'+JSON.stringify(config)+'}});\nchild.on("exit",code=>process.exitCode=code??1);\n');
 console.log('Installed preview at '+root+'\nStart manually: node "'+launcher+'"\nAutomatic startup and registration are not implemented.');
}catch(e){console.error(e.message);if(created)console.error('Partial installation retained at '+root+'; inspect before removing.');process.exitCode=1;}
finally{rl.close();if(temp)fs.rmSync(temp,{recursive:true,force:true});}

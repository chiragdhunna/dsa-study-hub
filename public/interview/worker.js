importScripts('./sql-asm.js');
const ready=Promise.all([initSqlJs(),import('./check.js'),import('./sql.js')]);
self.onmessage=async ({data:{index,source}})=>{
  try{
    const [SQL,{check},{fixture,drills}]=await ready;
    self.postMessage(check(SQL,fixture,drills[index],source));
  }catch(error){
    self.postMessage({error:error.message});
  }
};

// Preload for isolated regression runs. Unexpected network traffic fails the test.
const deny=()=>{throw new Error('Isolated test blocked an unexpected network operation.');};
for(const name of ['node:http','node:https']) {
  const transport=require(name); transport.request=deny; transport.get=deny;
}
const net=require('node:net'); net.connect=deny; net.createConnection=deny; net.Socket.prototype.connect=deny;
require('node:tls').connect=deny; require('node:http2').connect=deny;
global.fetch=async()=>deny();

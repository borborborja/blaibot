// A single stream of ASCII fragments. Both transports use the same commands,
// confirmations and watchdogs. No connection or command is retried here.
export class Channel{
  constructor(kind,name,write,close,connected){
    this.kind=kind
    this.name=name
    this.send=write
    this.cleanup=close
    this.isOpen=connected
    this.listeners=new Set()
    this.closed=false
  }
  get connected(){return !this.closed&&this.isOpen()}
  async write(line){
    if(!this.connected)throw Error('S’ha desconnectat la placa.')
    return this.send(line+'\n')
  }
  listen(data,lost){
    const entry={data,lost}
    this.listeners.add(entry)
    return ()=>this.listeners.delete(entry)
  }
  receive(fragment){
    if(!this.closed)for(const {data} of this.listeners)data?.(fragment)
  }
  close(){
    if(this.closed)return this.closing
    this.closed=true
    const entries=[...this.listeners]
    this.listeners.clear()
    try{this.closing=Promise.resolve(this.cleanup()).catch(()=>{})}catch{}
    for(const {lost} of entries)lost?.()
    return this.closing
  }
}

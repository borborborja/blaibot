import * as S from 'scratch-blocks'
import {readRoutine,rowsXml} from './transfer.mjs'
import {program} from './lessons.mjs'

// A temporary, non-visual workspace gives named stacks exactly the same
// fields, validators and sensor semantics as dragging the pieces by hand.
// It lives only for the synchronous compilation or preview.
export function withPieces(rows,read){
  const xml=program(rowsXml(rows))
  S.Events.disable()
  const temp=new S.Workspace()
  try{
    S.Xml.domToWorkspace(S.utils.xml.textToDom(xml),temp)
    return read(temp.getTopBlocks(false)[0].getNextBlock(),temp)
  }finally{
    try{temp.dispose()}finally{S.Events.enable()}
  }
}

export function registerCustomBlock(){
  S.Blocks.routine_start={init(){
    this.jsonInit({message0:'defineix %1',args0:[{type:'field_label',name:'NAME',text:'el meu bloc'}],
      extensions:['colours_more','shape_hat']})
    this.setDeletable(false)
    this.setTooltip('Toca aquí per canviar el nom. Encaixa les peces a sota.')
  }}
  S.Blocks.routine={init(){
    this.jsonInit({message0:'%1',args0:[{type:'field_label',name:'NAME',text:'El meu bloc'}],
      extensions:['colours_more','shape_statement']})
    let token
    const load=data=>{
      this.recipe=readRoutine(data)
      token=data
      this.getField('NAME').setValue(this.recipe.name)
      this.setTooltip(this.recipe.name+' · Toca el bloc per editar-lo al taller.')
    }
    // Blockly uses both XML (workspace and flyout) and JSON (copy and undo).
    this.mutationToDom=()=>{
      const el=S.utils.xml.createElement('mutation')
      el.setAttribute('recipe',token)
      return el
    }
    this.domToMutation=el=>load(el.getAttribute('recipe'))
    this.saveExtraState=()=>({recipe:token})
    this.loadExtraState=state=>load(state.recipe)
    this.withBody=read=>withPieces(this.recipe.rows,read)
  }}
}

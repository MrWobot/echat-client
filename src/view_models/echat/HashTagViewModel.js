import isNullOrUndefined from '../../core/isNullOrUndefined';
import exposeBinding from '../../mvvm/exposeBinding';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
let instance;
export default class HashTagViewModel{
	constructor({tag, callbackClicked}){
		if(!tag)
			throw new Error('tag');
		this._tag = tag;
		this.dispose = this.dispose.bind(this);
		this.clicked = ({position})=>{
			if(callbackClicked)callbackClicked({model:this, position});
		};
		exposeBinding(this, 'selected', ()=>this.selected, (value)=>this.selected = value);
	}
	get selected(){
		return this._selected;
	}
	set selected(value){
		if(this._selected===value)return;
		this._selected = value;
		this.bindingsHandler.changed('selected', value);
	}
	get tag(){
		return this._tag;
	}
	dispose(){
		this.bindingsHandler?.dispose();
	}
}
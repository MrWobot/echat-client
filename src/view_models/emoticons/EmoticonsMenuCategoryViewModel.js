import eventEnable from '../../core/eventEnable';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import exposeBinding from '../../mvvm/exposeBinding';
import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../../core/isNullOrUndefined';
let params, instance;
export default class EmoticonMenuCategoryViewModel{
	constructor({category, api, pickedEmoticon}){
		this._category = category;
		this.pickedEmoticon= pickedEmoticon;
		this.toggleExpanded = this.toggleExpanded.bind(this);
		exposeBinding(this, 'expanded', ()=>this.expanded, (value)=>this.expanded = value);
		this._expanded = true;
	}
	get title(){
		return this._category;
	}
	get category(){
		return this._category;
	}
	get expanded(){
		return this._expanded;
	}
	set expanded(value){
		if(this._expanded ===value)return;
		this._expanded = value;
		this.bindingsHandler.changed('expanded', value);
	}
	toggleExpanded(){
		this.expanded = !this.expanded;
	}
	dispose(){
		this._busyHandles?.dispose();
		this.myBindings?.dispose();
	}
}
import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
let params, instance;
export default class EventEditorViewModel{
	static initialize(paramsIn){
		if(!isNullOrUndefined(params)){
			throw new Error('Already initialized');
		}
		params = paramsIn;
	}
	static get instance(){
		if(isNullOrUndefined(params)){
			throw new Error('Not initialized');
		}
		if(isNullOrUndefined(instance)){
			instance = new EventEditorViewModel(params);
			this.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	constructor(){
		
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
}
exposeBinding(EventEditorViewModel, 'instance', ()=>instance);
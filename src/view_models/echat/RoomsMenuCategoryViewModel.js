import exposeBinding from '../../mvvm/exposeBinding';
import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
export default class RoomsMenuCategoryViewModel{
	constructor({hide, title, operation, api}){
		this._title = title;
		this._operation = operation;
		this._api = api;
		this._hide = hide;
		this._busyHandles = new Handles({
			onChange:(value)=>this.bindingsHandler.changed('busy', value)
		});
		exposeBinding(this, 'busy', ()=>this.busy);
	}
	get title(){
		return this._title;
	}
	get busy(){
		return this._busyHandles.taken;
	}
}
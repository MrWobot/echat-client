import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
export default class HashTagSearchMenuScopeTypeEntryBase{
	constructor({model})
	{
		this.dispose = this.dispose.bind(this);
		this._disposes = [];
		this._element = E.div('entry');
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
	}
}
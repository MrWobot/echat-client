import i from '../../ui_core/i';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import Button from '../../tippler_ui/Button';
import './LiveMapMenu.css';
export default class LiveMapMenu{
	constructor({model}){
		const disposes = [];
		this._disposes = disposes;
		this._model = model;
		this.dispose= this.dispose.bind(this);
		this._element = E.div('live-map-menu');
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
	}
}
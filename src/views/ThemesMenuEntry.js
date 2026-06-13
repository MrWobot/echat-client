import E from '../ui_core/E';
import _addElseRemoveClass from '../ui_core/_addElseRemoveClass';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import './ThemesMenuEntry.css';
export default class ThemesMenuEntry{
	constructor({model}){
		this._activeChanged = this._activeChanged.bind(this);
		this.dispose = this.dispose.bind(this);
		this._element = E.div('entry');
		const nameElement = E.div('name');
		nameElement.textContent = model.name;
		[nameElement]
			.forEach(e=>this._element.appendChild(e));
		this._element.addEventListener('click', model.activate);
		PropertyBindingFactory.standard(this, model, 'active', this._activeChanged);
	}
	get element(){
		return this._element;
	}
	dispose(){
		this.myBindings.dispose();
	}
	_activeChanged(value){
		_addElseRemoveClass(value, 'active', this._element);
	}
}
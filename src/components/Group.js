import E from '../ui_core/E';
import isNullOrUndefined from '../core/isNullOrUndefined';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import './Group.css';
export default class Group{
	constructor(children){
		this._children = children;
		this._element = E.div('group');
		this._children.forEach(child=>{
			this._element.appendChild(child.element);
		});
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._children.forEach(child=>child.dispose());
	}
}
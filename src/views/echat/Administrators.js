import i from '../../ui_core/i';
import E from '../../ui_core/E';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import OrderedItems from '../../tippler_ui/OrderedItems';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import Administrator from './Administrator';
import './Administrators.scss';
export default class Administrators{
	constructor({model}){
		const disposes = (this._disposes = []);
		this.dispose = this.dispose.bind(this);
		this._element = E.div('administrators');
		const controlsElement = E.div('controls');
		const img = E.img('icon');
		const icon = i('Administrator');
		img.src = icon.src;
		disposes.push(icon.addEventListener('changed', ({src})=>img.src = src));
		const titleElement = E.div('title');
		titleElement.textContent = 'Administrators';
		const entriesElement = E.div('entries');
		const buttonAdd = _createImageHoverButton(
				i('Add'), i('AddHover'), 'add-button', 
				model.addAdministrator, disposes, true
		);
		[img, titleElement, buttonAdd].forEach(e=>controlsElement.appendChild(e));
		[controlsElement, entriesElement].forEach(e=>this._element.appendChild(e));
		this._orderedItems = new OrderedItems({
			element:entriesElement, 
			model,
			propertyNameItems:'administrators', 
			createView:(model)=>new Administrator({model})
		});
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this._orderedItems.dispose();
	}
}